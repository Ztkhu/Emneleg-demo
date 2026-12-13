import { X } from 'lucide-react';
import { DOCTORS, MEDICAL_SERVICES } from '../data/clinicData';
import { Appointment, AppointmentStatus } from '../types';
import {
  formatMnt,
  formatMongolianDate,
  formatPhoneDisplay,
} from '../utils/dateUtils';
import { StatusLabel } from './StatusLabel';

interface BookingDetailModalProps {
  appointment: Appointment | null;
  onClose: () => void;
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus) => void;
}

export function BookingDetailModal({
  appointment,
  onClose,
  onUpdateStatus,
}: BookingDetailModalProps) {
  if (!appointment) return null;

  const doctor = DOCTORS.find((d) => d.id === appointment.doctorId);
  const service = MEDICAL_SERVICES.find((s) => s.id === appointment.serviceId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-detail-title"
    >
      <div className="bg-white dark:bg-[#131F1B] w-full max-w-lg max-h-[92dvh] rounded-t-3xl sm:rounded-2xl shadow-2xl shadow-slate-950/25 dark:shadow-black/60 ring-1 ring-slate-900/10 dark:ring-white/10 flex flex-col overflow-hidden">
        <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-[#22342E] flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400">
              {appointment.code}
            </p>
            <h2
              id="booking-detail-title"
              className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100"
            >
              Захиалгын дэлгэрэнгүй мэдээлэл
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-[#283B35] text-slate-500 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#1A2A24] inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 overscroll-contain">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Одоогийн төлөв
            </span>
            <StatusLabel status={appointment.status} />
          </div>

          <dl className="bg-[#F4F7F5] dark:bg-[#0E1714] rounded-2xl border border-slate-200/70 dark:border-[#243630] p-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Үйлчилгээ</dt>
              <dd className="font-semibold text-[#1E293B] dark:text-slate-100 text-right min-w-0 break-words">
                {service?.name}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">
                Эмч ба Өрөө
              </dt>
              <dd className="font-medium text-[#1E293B] dark:text-slate-100 text-right min-w-0 break-words">
                {doctor?.name} · {doctor?.room}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Огноо, цаг</dt>
              <dd className="font-medium text-[#1E293B] dark:text-slate-100 text-right tabular-nums min-w-0 break-words">
                {formatMongolianDate(appointment.date)} · {appointment.time}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">
                Хугацаа ба Жишиг үнэ
              </dt>
              <dd className="font-medium text-[#1E293B] dark:text-slate-100 text-right tabular-nums min-w-0 break-words">
                {service?.durationMin} мин ·{' '}
                {service ? formatMnt(service.priceMnt) : ''}
              </dd>
            </div>
            <div className="pt-2 border-t border-slate-200/80 dark:border-[#22342E] flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Үйлчлүүлэгч</dt>
              <dd className="font-semibold text-[#1E293B] dark:text-slate-100 text-right min-w-0 break-words">
                {appointment.patientName}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">
                Утасны дугаар
              </dt>
              <dd className="font-medium text-[#1E293B] dark:text-slate-100 text-right tabular-nums min-w-0 break-words">
                {formatPhoneDisplay(appointment.patientPhone)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">
                Бүртгэсэн суваг
              </dt>
              <dd className="text-slate-700 dark:text-slate-300 text-right min-w-0 break-words">
                {appointment.source}
              </dd>
            </div>
            {appointment.notes && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-[#22342E]">
                <dt className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Шинж тэмдэг / Тэмдэглэл
                </dt>
                <dd className="text-slate-700 dark:text-slate-300">
                  {appointment.notes}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-slate-200/80 dark:border-[#22342E] bg-white dark:bg-[#131F1B] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          {appointment.status !== 'Цуцлагдсан' ? (
            <button
              type="button"
              onClick={() => {
                onUpdateStatus(appointment.id, 'Цуцлагдсан');
                onClose();
              }}
              className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 text-sm font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/70 rounded-xl transition-colors cursor-pointer"
            >
              Захиалга цуцлах (Цаг чөлөөлөх)
            </button>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Энэ захиалга цуцлагдсан байна.
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 text-sm font-semibold text-[#1E293B] dark:text-slate-100 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-xl transition-colors cursor-pointer"
          >
            Хаах
          </button>
        </div>
      </div>
    </div>
  );
}
