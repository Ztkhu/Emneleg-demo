import {
  Appointment,
  ClinicBusinessSettings,
  Doctor,
  MedicalService,
} from '../types';
import { parseLocalDate, toLocalDateString } from './dateUtils';

export const DEFAULT_BUSINESS_SETTINGS: ClinicBusinessSettings = {
  id: 'default',
  openingTime: '09:00',
  closingTime: '17:00',
  lunchStart: '12:00',
  lunchEnd: '13:30',
  closedWeekdays: [],
  slotIntervalMin: 30,
};

export const WEEKDAYS_MN_OPTIONS: Array<{
  index: number;
  short: string;
  full: string;
}> = [
  { index: 1, short: 'Да', full: 'Даваа' },
  { index: 2, short: 'Мя', full: 'Мягмар' },
  { index: 3, short: 'Лх', full: 'Лхагва' },
  { index: 4, short: 'Пү', full: 'Пүрэв' },
  { index: 5, short: 'Ба', full: 'Баасан' },
  { index: 6, short: 'Бя', full: 'Бямба' },
  { index: 0, short: 'Ня', full: 'Ням' },
];

export const SLOT_INTERVAL_OPTIONS = [15, 20, 30, 45, 60] as const;

export function parseTimeToMinutes(hhmm?: string | null): number | null {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm.trim())) return null;
  const [h, m] = hhmm.trim().split(':').map(Number);
  if (
    !Number.isFinite(h) ||
    !Number.isFinite(m) ||
    h < 0 ||
    h > 23 ||
    m < 0 ||
    m > 59
  ) {
    return null;
  }
  return h * 60 + m;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function generateTimeSlotsFromSettings(
  settings: ClinicBusinessSettings
): string[] {
  const openMin =
    parseTimeToMinutes(settings.openingTime) ??
    parseTimeToMinutes(DEFAULT_BUSINESS_SETTINGS.openingTime)!;
  const closeMin =
    parseTimeToMinutes(settings.closingTime) ??
    parseTimeToMinutes(DEFAULT_BUSINESS_SETTINGS.closingTime)!;
  const step = Math.max(10, Math.min(120, Number(settings.slotIntervalMin) || 30));

  if (closeMin <= openMin) {
    return ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
  }

  const lunchStartMin = parseTimeToMinutes(settings.lunchStart);
  const lunchEndMin = parseTimeToMinutes(settings.lunchEnd);
  const hasLunchBreak =
    lunchStartMin !== null &&
    lunchEndMin !== null &&
    lunchEndMin > lunchStartMin &&
    lunchStartMin > openMin &&
    lunchEndMin < closeMin;

  const slots: string[] = [];
  for (let current = openMin; current < closeMin; current += step) {
    if (hasLunchBreak && current >= lunchStartMin! && current < lunchEndMin!) {
      continue;
    }
    slots.push(formatMinutesToTime(current));
    if (slots.length >= 64) break;
  }

  return slots.length > 0 ? slots : ['09:00'];
}

export function isWeekdayClosed(
  dateStr: string,
  settings: ClinicBusinessSettings
): boolean {
  if (!settings.closedWeekdays || settings.closedWeekdays.length === 0) {
    return false;
  }
  const dt = parseLocalDate(dateStr);
  return settings.closedWeekdays.includes(dt.getDay());
}

export function formatHoursRange(settings: ClinicBusinessSettings): string {
  return `${settings.openingTime}–${settings.closingTime}`;
}

export function normalizePhoneKey(raw?: string | null): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('976') && digits.length >= 11) {
    return digits.slice(3, 11);
  }
  return digits.length > 8 ? digits.slice(-8) : digits;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportBookingsToCsv(
  appointments: Appointment[],
  services: MedicalService[],
  doctors: Doctor[],
  filenamePrefix = 'emneleg-tailan'
): void {
  const headers = [
    'Огноо',
    'Цаг',
    'Өвчтөний нэр',
    'Утас',
    'Үйлчилгээ / Эмч',
    'Үнэ (₮)',
    'Төлөв',
    'Тэмдэглэл',
  ];

  const serviceMap = new Map(services.map((s) => [s.id, s]));
  const doctorMap = new Map(doctors.map((d) => [d.id, d]));

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...appointments.map((apt) => {
      const srv = serviceMap.get(apt.serviceId);
      const doc = doctorMap.get(apt.doctorId);
      const serviceDoctorLabel = `${srv?.name ?? apt.serviceId} / ${doc?.name ?? apt.doctorId}`;
      const priceValue = srv ? srv.priceMnt : 0;
      const statusLabel = apt.status === 'Ирсэн' ? 'Дууссан (Ирсэн)' : apt.status;
      return [
        apt.date,
        apt.time,
        apt.patientName,
        apt.patientPhone,
        serviceDoctorLabel,
        priceValue,
        statusLabel,
        apt.notes || '',
      ]
        .map(escapeCsvCell)
        .join(',');
    }),
  ];

  // UTF-8 BOM ensures Mongolian Cyrillic characters open properly in Microsoft Excel
  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}-${toLocalDateString(new Date())}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
