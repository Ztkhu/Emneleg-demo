import { DOCTORS, MEDICAL_SERVICES } from '../data/clinicData';
import {
  Appointment,
  AppointmentStatus,
  CustomerBookingNotification,
  MedicalService,
  Promotion,
  PromotionType,
} from '../types';
import { supabase } from './supabase';

export const BOOKING_CONFIRMED_TAG = 'Захиалга баталгаажлаа';
export const BOOKING_CANCELLED_TAG = 'Захиалга цуцлагдлаа';
export const BOOKING_NOTES_TAG = 'Захиалгын тэмдэглэл';

const INTERNAL_ANNOUNCEMENT_TAGS = new Set([
  BOOKING_CONFIRMED_TAG,
  BOOKING_CANCELLED_TAG,
  BOOKING_NOTES_TAG,
]);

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

export function mapBookingRowToAppointment(
  row: BookingRow,
  serviceLookup: MedicalService[] = MEDICAL_SERVICES
): Appointment {
  const catalog = serviceLookup.length > 0 ? serviceLookup : MEDICAL_SERVICES;
  const matchedService =
    catalog.find(
      (s) => s.name.toLowerCase() === (row.service_name || '').toLowerCase()
    ) ??
    MEDICAL_SERVICES.find(
      (s) => s.name.toLowerCase() === (row.service_name || '').toLowerCase()
    ) ??
    catalog.find((s) =>
      (row.service_name || '').toLowerCase().includes(s.category.toLowerCase())
    ) ??
    catalog[0];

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
    : 'Хүлээгдэж буй';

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
    const promoRows = (data as AnnouncementRow[]).filter(
      (row) => !row.tag || !INTERNAL_ANNOUNCEMENT_TAGS.has(row.tag)
    );
    return {
      data: promoRows.map(mapAnnouncementRowToPromotion),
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

export async function fetchBookingsFromSupabase(
  serviceLookup?: MedicalService[]
): Promise<{
  data: Appointment[] | null;
  error: string | null;
}> {
  try {
    const [bookingsRes, notesRes] = await Promise.all([
      supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('announcements')
        .select('promo_code,message')
        .eq('tag', BOOKING_NOTES_TAG)
        .order('created_at', { ascending: false })
        .limit(120),
    ]);

    if (bookingsRes.error) {
      return { data: null, error: bookingsRes.error.message };
    }

    const notesByCode = new Map<string, string>();
    if (!notesRes.error && Array.isArray(notesRes.data)) {
      for (const row of notesRes.data as Array<{
        promo_code?: string | null;
        message?: string | null;
      }>) {
        if (row.promo_code && row.message && !notesByCode.has(row.promo_code)) {
          notesByCode.set(row.promo_code, row.message);
        }
      }
    }

    return {
      data: (bookingsRes.data as BookingRow[]).map((row) => {
        const mapped = mapBookingRowToAppointment(row, serviceLookup);
        if (!mapped.notes && notesByCode.has(mapped.code)) {
          return { ...mapped, notes: notesByCode.get(mapped.code) ?? '' };
        }
        return mapped;
      }),
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

let coreWithNotesSupported = true;

async function persistFallbackBookingNotes(items: Appointment[]): Promise<void> {
  const rows = items
    .filter((apt) => apt.notes.trim().length > 0)
    .map((apt) => ({
      title: `Тэмдэглэл · ${apt.patientName}`,
      tag: BOOKING_NOTES_TAG,
      message: apt.notes.trim(),
      promo_code: apt.code,
      expiry_date: apt.date,
      is_active: false,
    }));
  if (rows.length === 0) return;
  try {
    await supabase.from('announcements').insert(rows);
  } catch {
    // Ignore non-fatal fallback note persistence error
  }
}

export async function insertBookingsToSupabase(
  items: Appointment[],
  serviceLookup: MedicalService[] = MEDICAL_SERVICES
): Promise<{ data: Appointment[] | null; error: string | null }> {
  if (items.length === 0) return { data: [], error: null };

  const buildCoreRow = (apt: Appointment) => {
    const service =
      serviceLookup.find((s) => s.id === apt.serviceId) ??
      MEDICAL_SERVICES.find((s) => s.id === apt.serviceId);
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

  const buildCoreWithNotesRow = (apt: Appointment) => ({
    ...buildCoreRow(apt),
    notes: apt.notes || null,
  });

  const buildExtendedRow = (apt: Appointment) => ({
    ...buildCoreWithNotesRow(apt),
    source: apt.source,
    promo_code: apt.promoCode || null,
    user_id: apt.userId || null,
    customer_email: apt.patientEmail || null,
  });

  const mergeOriginalNotes = (rows: BookingRow[]): Appointment[] => {
    const byCode = new Map(items.map((item) => [item.code, item]));
    return rows.map((row) => {
      const mapped = mapBookingRowToAppointment(row, serviceLookup);
      const orig = byCode.get(mapped.code);
      if (!orig) return mapped;
      return {
        ...mapped,
        serviceId: orig.serviceId || mapped.serviceId,
        notes: mapped.notes || orig.notes,
        source: orig.source,
        promoCode: mapped.promoCode ?? orig.promoCode,
        userId: mapped.userId ?? orig.userId,
        patientEmail: mapped.patientEmail ?? orig.patientEmail,
      };
    });
  };

  try {
    if (extendedBookingColsSupported) {
      const { data, error } = await supabase
        .from('bookings')
        .insert(items.map(buildExtendedRow))
        .select();

      if (!error && data) {
        return {
          data: mergeOriginalNotes(data as BookingRow[]),
          error: null,
        };
      }

      if (isSchemaColumnError(error)) {
        extendedBookingColsSupported = false;
      } else if (error) {
        return { data: null, error: error.message };
      }
    }

    if (coreWithNotesSupported) {
      const { data, error } = await supabase
        .from('bookings')
        .insert(items.map(buildCoreWithNotesRow))
        .select();

      if (!error && data) {
        return {
          data: mergeOriginalNotes(data as BookingRow[]),
          error: null,
        };
      }

      if (isSchemaColumnError(error)) {
        coreWithNotesSupported = false;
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

    await persistFallbackBookingNotes(items);

    return {
      data: mergeOriginalNotes(data as BookingRow[]),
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

export async function deleteBookingInSupabase(
  appointment: Pick<Appointment, 'id' | 'code'>
): Promise<{ error: string | null }> {
  try {
    if (!appointment.id.startsWith('apt-')) {
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', appointment.id);
      if (!error) return { error: null };
    }

    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('booking_code', appointment.code);

    return { error: error ? error.message : null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Network error' };
  }
}

export function buildBookingConfirmationPromoMeta(
  apt: Pick<Appointment, 'code' | 'patientPhone' | 'date' | 'time'>
): string {
  const digitsPhone = apt.patientPhone.replace(/\D/g, '');
  return `CONFIRM|${apt.code}|${digitsPhone}|${apt.date}|${apt.time}`;
}

export function parseBookingConfirmationAnnouncementRow(
  row: AnnouncementRow
): CustomerBookingNotification | null {
  if (row.tag !== BOOKING_CONFIRMED_TAG && row.tag !== BOOKING_CANCELLED_TAG) {
    return null;
  }
  const kind: 'confirmed' | 'cancelled' =
    row.tag === BOOKING_CANCELLED_TAG ? 'cancelled' : 'confirmed';
  const meta = (row.promo_code || '').split('|');
  const bookingCode = meta[1] || '';
  const patientPhone = meta[2] || '';
  const date = meta[3] || '';
  const time = meta[4] || '';

  const titleParts = (row.title || '').split(' · ');
  const patientName = titleParts[1] || 'Үйлчлүүлэгч';
  const doctorName = titleParts[2] || 'Эмнэлгийн эмч';

  return {
    id: String(row.id),
    kind,
    bookingCode,
    patientName,
    patientPhone,
    serviceName: '',
    doctorName,
    date,
    time,
    message: row.message || '',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export async function insertBookingConfirmationNotificationToSupabase(
  apt: Appointment,
  kind: 'confirmed' | 'cancelled' = 'confirmed',
  serviceLookup: MedicalService[] = MEDICAL_SERVICES
): Promise<{ data: CustomerBookingNotification | null; error: string | null }> {
  const doctor = DOCTORS.find((d) => d.id === apt.doctorId);
  const service =
    serviceLookup.find((s) => s.id === apt.serviceId) ??
    MEDICAL_SERVICES.find((s) => s.id === apt.serviceId);
  const doctorName = doctor?.name ?? 'Эмч';
  const serviceName = service?.name ?? 'Үзлэг';
  const isCancelled = kind === 'cancelled';
  const tag = isCancelled ? BOOKING_CANCELLED_TAG : BOOKING_CONFIRMED_TAG;
  const title = `${tag} · ${apt.patientName} · ${doctorName}`;
  const message = isCancelled
    ? `Таны ${apt.code} дугаартай ${apt.date} ${apt.time} цагийн "${serviceName}" (${doctorName}) захиалга цуцлагдлаа.`
    : `Таны ${apt.code} дугаартай ${apt.date} ${apt.time} цагийн "${serviceName}" (${doctorName}) захиалга баталгаажлаа.`;

  try {
    const { data, error } = await supabase
      .from('announcements')
      .insert([
        {
          title,
          tag,
          message,
          promo_code: buildBookingConfirmationPromoMeta(apt),
          expiry_date: apt.date,
          is_active: false,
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
          id: `${kind}-${Date.now()}`,
          kind,
          bookingCode: apt.code,
          patientName: apt.patientName,
          patientPhone: apt.patientPhone.replace(/\D/g, ''),
          patientEmail: apt.patientEmail,
          userId: apt.userId,
          serviceName,
          doctorName,
          date: apt.date,
          time: apt.time,
          message,
          createdAt: new Date().toISOString(),
        },
        error: null,
      };
    }

    const parsed = parseBookingConfirmationAnnouncementRow(insertedRow);
    return {
      data: parsed
        ? {
            ...parsed,
            serviceName,
            patientEmail: apt.patientEmail,
            userId: apt.userId,
          }
        : null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function fetchBookingConfirmationsFromSupabase(): Promise<{
  data: CustomerBookingNotification[] | null;
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .in('tag', [BOOKING_CONFIRMED_TAG, BOOKING_CANCELLED_TAG])
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return { data: null, error: error.message };
    }

    const parsed = (data as AnnouncementRow[])
      .map(parseBookingConfirmationAnnouncementRow)
      .filter((item): item is CustomerBookingNotification => item !== null);

    return { data: parsed, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

