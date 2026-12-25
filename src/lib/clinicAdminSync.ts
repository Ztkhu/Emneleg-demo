import {
  ClinicBusinessSettings,
  CustomerNoteRecord,
  MedicalService,
  ServiceCategory,
} from '../types';
import { DEFAULT_BUSINESS_SETTINGS } from '../utils/clinicSettingsUtils';
import { supabase } from './supabase';

export const EMNELEG_CUSTOMER_NOTES_TABLE = 'emneleg_customer_notes';
export const EMNELEG_SERVICES_TABLE = 'emneleg_services';
export const EMNELEG_SETTINGS_TABLE = 'emneleg_business_settings';

interface SupabaseErrLike {
  code?: string;
  message?: string;
}

const VALID_CATEGORIES: ServiceCategory[] = [
  'Ерөнхий үзлэг',
  'Шүдний эмчилгээ',
  'Дотрын эмч',
  'ЭХО / Оношилгоо',
  'Уламжлалт ба сэргээн засах',
];

function isMissingTableError(err: SupabaseErrLike | null | undefined): boolean {
  if (!err) return false;
  if (err.code === '42P01' || err.code === 'PGRST205') return true;
  const msg = (err.message ?? '').toLowerCase();
  return (
    msg.includes('does not exist') ||
    msg.includes('could not find the table') ||
    msg.includes('relation') ||
    msg.includes('schema cache')
  );
}

export interface TableSyncResult<T> {
  data: T | null;
  error: string | null;
  tableMissing?: boolean;
}

// ---------------------------------------------------------------------------
// 1. Customer Notes (emneleg_customer_notes)
// ---------------------------------------------------------------------------
interface CustomerNoteRow {
  phone_key: string;
  note: string | null;
  updated_at?: string | null;
}

export async function fetchCustomerNotesFromSupabase(): Promise<
  TableSyncResult<Record<string, CustomerNoteRecord>>
> {
  try {
    const { data, error } = await supabase
      .from(EMNELEG_CUSTOMER_NOTES_TABLE)
      .select('phone_key, note, updated_at');

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }

    const map: Record<string, CustomerNoteRecord> = {};
    for (const row of (data as CustomerNoteRow[]) || []) {
      if (!row.phone_key) continue;
      map[row.phone_key] = {
        phoneKey: row.phone_key,
        note: row.note || '',
        updatedAt: row.updated_at || new Date().toISOString(),
      };
    }
    return { data: map, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function upsertCustomerNoteToSupabase(
  phoneKey: string,
  note: string
): Promise<TableSyncResult<CustomerNoteRecord>> {
  const nowIso = new Date().toISOString();
  try {
    const { data, error } = await supabase
      .from(EMNELEG_CUSTOMER_NOTES_TABLE)
      .upsert(
        {
          phone_key: phoneKey,
          note: note.trim(),
          updated_at: nowIso,
        },
        { onConflict: 'phone_key' }
      )
      .select('phone_key, note, updated_at')
      .single();

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }

    const row = data as CustomerNoteRow | null;
    return {
      data: {
        phoneKey: row?.phone_key || phoneKey,
        note: row?.note ?? note.trim(),
        updatedAt: row?.updated_at || nowIso,
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

// ---------------------------------------------------------------------------
// 2. Services Catalog (emneleg_services)
// ---------------------------------------------------------------------------
interface ServiceRow {
  id: string;
  category: string;
  name: string;
  description?: string | null;
  duration_min: number;
  price_mnt: number;
  doctor_ids?: string[] | null;
  is_active?: boolean | null;
  sort_order?: number | null;
}

function mapServiceRow(row: ServiceRow): MedicalService {
  const category = VALID_CATEGORIES.includes(row.category as ServiceCategory)
    ? (row.category as ServiceCategory)
    : 'Ерөнхий үзлэг';
  return {
    id: row.id,
    category,
    name: row.name,
    description: row.description || '',
    durationMin: Math.max(5, Number(row.duration_min) || 30),
    priceMnt: Math.max(0, Number(row.price_mnt) || 0),
    doctorIds:
      Array.isArray(row.doctor_ids) && row.doctor_ids.length > 0
        ? row.doctor_ids
        : ['doc-temuulen'],
    isActive: row.is_active !== false,
  };
}

export async function fetchServicesFromSupabase(): Promise<
  TableSyncResult<MedicalService[]>
> {
  try {
    const { data, error } = await supabase
      .from(EMNELEG_SERVICES_TABLE)
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }

    const mapped = ((data as ServiceRow[]) || []).map(mapServiceRow);
    return { data: mapped, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function upsertServiceToSupabase(
  service: MedicalService,
  sortOrder = 0
): Promise<TableSyncResult<MedicalService>> {
  try {
    const { data, error } = await supabase
      .from(EMNELEG_SERVICES_TABLE)
      .upsert(
        {
          id: service.id,
          category: service.category,
          name: service.name,
          description: service.description || '',
          duration_min: service.durationMin,
          price_mnt: service.priceMnt,
          doctor_ids: service.doctorIds,
          is_active: service.isActive !== false,
          sort_order: sortOrder,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }

    return {
      data: data ? mapServiceRow(data as ServiceRow) : service,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function upsertManyServicesToSupabase(
  services: MedicalService[]
): Promise<TableSyncResult<MedicalService[]>> {
  if (services.length === 0) return { data: [], error: null };
  try {
    const rows = services.map((s, idx) => ({
      id: s.id,
      category: s.category,
      name: s.name,
      description: s.description || '',
      duration_min: s.durationMin,
      price_mnt: s.priceMnt,
      doctor_ids: s.doctorIds,
      is_active: s.isActive !== false,
      sort_order: idx,
      updated_at: new Date().toISOString(),
    }));
    const { data, error } = await supabase
      .from(EMNELEG_SERVICES_TABLE)
      .upsert(rows, { onConflict: 'id' })
      .select('*');

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }

    return {
      data: ((data as ServiceRow[]) || []).map(mapServiceRow),
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function toggleServiceActiveInSupabase(
  id: string,
  isActive: boolean
): Promise<TableSyncResult<boolean>> {
  try {
    const { error } = await supabase
      .from(EMNELEG_SERVICES_TABLE)
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }
    return { data: true, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function deleteServiceFromSupabase(
  id: string
): Promise<TableSyncResult<boolean>> {
  try {
    const { error } = await supabase
      .from(EMNELEG_SERVICES_TABLE)
      .delete()
      .eq('id', id);

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }
    return { data: true, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

// ---------------------------------------------------------------------------
// 3. Business Settings (emneleg_business_settings)
// ---------------------------------------------------------------------------
interface BusinessSettingsRow {
  id: string;
  opening_time?: string | null;
  closing_time?: string | null;
  lunch_start?: string | null;
  lunch_end?: string | null;
  closed_weekdays?: number[] | null;
  slot_interval_min?: number | null;
  updated_at?: string | null;
}

function mapSettingsRow(row: BusinessSettingsRow): ClinicBusinessSettings {
  return {
    id: row.id || 'default',
    openingTime: row.opening_time || DEFAULT_BUSINESS_SETTINGS.openingTime,
    closingTime: row.closing_time || DEFAULT_BUSINESS_SETTINGS.closingTime,
    lunchStart: row.lunch_start ?? DEFAULT_BUSINESS_SETTINGS.lunchStart,
    lunchEnd:
      row.lunch_start === '12:00' && row.lunch_end === '13:30'
        ? '14:00'
        : (row.lunch_end ?? DEFAULT_BUSINESS_SETTINGS.lunchEnd),
    closedWeekdays: Array.isArray(row.closed_weekdays)
      ? row.closed_weekdays.filter((n) => Number.isInteger(n) && n >= 0 && n <= 6)
      : [],
    slotIntervalMin: Math.max(
      10,
      Math.min(120, Number(row.slot_interval_min) || DEFAULT_BUSINESS_SETTINGS.slotIntervalMin)
    ),
    updatedAt: row.updated_at || undefined,
  };
}

export async function fetchBusinessSettingsFromSupabase(): Promise<
  TableSyncResult<ClinicBusinessSettings>
> {
  try {
    const { data, error } = await supabase
      .from(EMNELEG_SETTINGS_TABLE)
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }

    if (!data) {
      return { data: null, error: null };
    }

    return {
      data: mapSettingsRow(data as BusinessSettingsRow),
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function upsertBusinessSettingsToSupabase(
  settings: ClinicBusinessSettings
): Promise<TableSyncResult<ClinicBusinessSettings>> {
  const nowIso = new Date().toISOString();
  try {
    const { data, error } = await supabase
      .from(EMNELEG_SETTINGS_TABLE)
      .upsert(
        {
          id: 'default',
          opening_time: settings.openingTime,
          closing_time: settings.closingTime,
          lunch_start: settings.lunchStart || null,
          lunch_end: settings.lunchEnd || null,
          closed_weekdays: settings.closedWeekdays,
          slot_interval_min: settings.slotIntervalMin,
          updated_at: nowIso,
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (error) {
      if (isMissingTableError(error)) {
        return { data: null, error: error.message, tableMissing: true };
      }
      return { data: null, error: error.message };
    }

    return {
      data: data ? mapSettingsRow(data as BusinessSettingsRow) : { ...settings, updatedAt: nowIso },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}
