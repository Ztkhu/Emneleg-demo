import { DOCTORS, MEDICAL_SERVICES } from '../data/clinicData';
import {
  Appointment,
  AppointmentStatus,
  Promotion,
  PromotionType,
} from '../types';
import { supabase } from './supabase';

export interface AnnouncementRow {
  id: string | number;
  title: string;
  tag?: string | null;
  message: string;
  promo_code?: string | null;
  expiry_date?: string | null;
  is_active?: boolean | null;
  created_at?: string | null;
}

export interface BookingRow {
  id: string | number;
  booking_code: string;
  customer_name: string;
  customer_phone: string;
  service_name: string;
  doctor_name: string;
  booking_date: string;
  booking_time: string;
  status: string;
  notes?: string | null;
  source?: string | null;
  promo_code?: string | null;
  user_id?: string | null;
  customer_email?: string | null;
  created_at?: string | null;
}

const VALID_TAGS: PromotionType[] = [
  'Хөнгөлөлт',
  'Шинэ үйлчилгээ',
  'Чухал мэдээлэл',
];

const VALID_STATUSES: AppointmentStatus[] = [
  'Баталгаажсан',
  'Хүлээгдэж буй',
  'Ирсэн',
  'Цуцлагдсан',
];

let extendedBookingColsSupported = true;

function isSchemaColumnError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  if (err.code === 'PGRST204' || err.code === '42703') return true;
  const msg = (err.message ?? '').toLowerCase();
  return msg.includes('column') || msg.includes('schema cache');
}

export function mapAnnouncementRowToPromotion(row: AnnouncementRow): Promotion {
  const tag = VALID_TAGS.includes(row.tag as PromotionType)
    ? (row.tag as PromotionType)
    : 'Чухал мэдээлэл';

  return {
    id: String(row.id),
    title: row.title || 'Мэдэгдэл',
    type: tag,
    message: row.message || '',
    promoCode: row.promo_code ? String(row.promo_code) : undefined,
    expiresAt: row.expiry_date ? String(row.expiry_date) : undefined,
    isActive: row.is_active !== false,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export function mapBookingRowToAppointment(row: BookingRow): Appointment {
  const matchedService =
    MEDICAL_SERVICES.find(
      (s) => s.name.toLowerCase() === (row.service_name || '').toLowerCase()
    ) ??
    MEDICAL_SERVICES.find((s) =>
      (row.service_name || '').toLowerCase().includes(s.category.toLowerCase())
    ) ??
    MEDICAL_SERVICES[0];

  const matchedDoctor =
    DOCTORS.find(
      (d) => d.name.toLowerCase() === (row.doctor_name || '').toLowerCase()
    ) ??
    DOCTORS.find((d) =>
      (row.doctor_name || '')
        .toLowerCase()
        .includes(d.name.replace('Др. ', '').toLowerCase())
    ) ??
    DOCTORS[0];

  const status = VALID_STATUSES.includes(row.status as AppointmentStatus)
    ? (row.status as AppointmentStatus)
    : 'Баталгаажсан';

  const source: 'Онлайн' | 'Утас / Хүлээн авах' =
    row.source === 'Утас / Хүлээн авах' ? 'Утас / Хүлээн авах' : 'Онлайн';

  return {
    id: String(row.id),
    code: row.booking_code,
    serviceId: matchedService.id,
    doctorId: matchedDoctor.id,
    date: row.booking_date,
    time: row.booking_time,
    patientName: row.customer_name,
    patientPhone: row.customer_phone,
    notes: row.notes || '',
    status,
    source,
    createdAt: row.created_at || new Date().toISOString(),
    userId: row.user_id || undefined,
    patientEmail: row.customer_email || undefined,
    promoCode: row.promo_code || undefined,
  };
}

export async function fetchAnnouncementsFromSupabase(options?: {
  activeOnly?: boolean;
}): Promise<{
  data: Promotion[] | null;
  error: string | null;
}> {
  try {
    let query = supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (options?.activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: error.message };
    }
    return {
      data: (data as AnnouncementRow[]).map(mapAnnouncementRowToPromotion),
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function insertAnnouncementToSupabase(input: {
  title: string;
  type: PromotionType;
  message: string;
  promoCode?: string;
  expiresAt?: string;
}): Promise<{ data: Promotion | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .insert([
        {
          title: input.title,
          tag: input.type,
          message: input.message,
          promo_code: input.promoCode || null,
          expiry_date: input.expiresAt || null,
          is_active: true,
        },
      ])
      .select();

    if (error) {
      return { data: null, error: error.message };
    }

    const insertedRow = Array.isArray(data)
      ? (data[0] as AnnouncementRow | undefined)
      : undefined;

    if (!insertedRow) {
      return {
        data: {
          id: `promo-${Date.now()}`,
          title: input.title,
          type: input.type,
          message: input.message,
          promoCode: input.promoCode,
          expiresAt: input.expiresAt,
          isActive: true,
          createdAt: new Date().toISOString(),
        },
        error: null,
      };
    }

    return {
      data: mapAnnouncementRowToPromotion(insertedRow),
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function toggleAnnouncementInSupabase(
  id: string,
  nextIsActive: boolean
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('announcements')
      .update({ is_active: nextIsActive })
      .eq('id', id);

    return { error: error ? error.message : null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function deleteAnnouncementInSupabase(
  id: string
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id);

    return { error: error ? error.message : null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function fetchBookingsFromSupabase(): Promise<{
  data: Appointment[] | null;
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }
    return {
      data: (data as BookingRow[]).map(mapBookingRowToAppointment),
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function insertBookingsToSupabase(
  items: Appointment[]
): Promise<{ data: Appointment[] | null; error: string | null }> {
  if (items.length === 0) return { data: [], error: null };

  const buildCoreRow = (apt: Appointment) => {
    const service = MEDICAL_SERVICES.find((s) => s.id === apt.serviceId);
    const doctor = DOCTORS.find((d) => d.id === apt.doctorId);
    return {
      booking_code: apt.code,
      customer_name: apt.patientName,
      customer_phone: apt.patientPhone,
      service_name: service?.name ?? apt.serviceId,
      doctor_name: doctor?.name ?? apt.doctorId,
      booking_date: apt.date,
      booking_time: apt.time,
      status: apt.status,
    };
  };

  const buildExtendedRow = (apt: Appointment) => ({
    ...buildCoreRow(apt),
    notes: apt.notes || null,
    source: apt.source,
    promo_code: apt.promoCode || null,
    user_id: apt.userId || null,
    customer_email: apt.patientEmail || null,
  });

  try {
    if (extendedBookingColsSupported) {
      const { data, error } = await supabase
        .from('bookings')
        .insert(items.map(buildExtendedRow))
        .select();

      if (!error && data) {
        return {
          data: (data as BookingRow[]).map(mapBookingRowToAppointment),
          error: null,
        };
      }

      if (isSchemaColumnError(error)) {
        extendedBookingColsSupported = false;
      } else if (error) {
        return { data: null, error: error.message };
      }
    }

    const { data, error } = await supabase
      .from('bookings')
      .insert(items.map(buildCoreRow))
      .select();

    if (error) {
      return { data: null, error: error.message };
    }

    return {
      data: (data as BookingRow[]).map(mapBookingRowToAppointment),
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function updateBookingStatusInSupabase(
  appointment: Pick<Appointment, 'id' | 'code'>,
  status: AppointmentStatus
): Promise<{ error: string | null }> {
  try {
    if (!appointment.id.startsWith('apt-')) {
      const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', appointment.id);
      if (!error) return { error: null };
    }

    const { error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('booking_code', appointment.code);

    return { error: error ? error.message : null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Network error' };
  }
}
