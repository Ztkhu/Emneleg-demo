import { BellRing, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DOCTORS, MEDICAL_SERVICES } from '../data/clinicData';
import { Appointment, AppointmentStatus, MedicalService } from '../types';
import {
  formatMnt,
  formatMongolianDate,
  formatPhoneDisplay,
} from '../utils/dateUtils';
import { GRACEFUL_EASE } from './MotionPrimitives';
import { StatusLabel } from './StatusLabel';

interface BookingDetailModalProps {
  appointment: Appointment | null;
  services?: MedicalService[];
  onClose: () => void;
  onUpdateStatus?: (appointmentId: string, status: AppointmentStatus) => void;
  onConfirmAndNotify?: (appointment: Appointment) => Promise<void> | void;
  allowAdminActions?: boolean;
}

export function BookingDetailModal({
  appointment,
  services = MEDICAL_SERVICES,
  onClose,
  onUpdateStatus,
  onConfirmAndNotify,
  allowAdminActions = false,
}: BookingDetailModalProps) {
  const doctor = appointment
    ? DOCTORS.find((d) => d.id === appointment.doctorId)
    : undefined;
  const service = appointment
    ? services.find((s) => s.id === appointment.serviceId)
    : undefined;

  return (
    <AnimatePresence>
      {appointment && (
        <motion.div
          key="booking-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: GRACEFUL_EASE }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-detail-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 38, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 1.15, ease: GRACEFUL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#131F1B] w-full max-w-lg max-h-[92dvh] rounded-t-3xl sm:rounded-2xl shadow-2xl shadow-slate-950/25 dark:shadow-black/60 ring-1 ring-slate-900/10 dark:ring-white/10 flex flex-col overflow-hidden"
          >
        <div className="shrink-0 px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200/80 dark:border-[#22342E] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400">
              {appointment.code}
            </p>
            <h2
              id="booking-detail-title"
              className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100 leading-snug break-words"
            >
              Захиалгын дэлгэрэнгүй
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

        <div className="p-3.5 sm:p-6 space-y-3.5 sm:space-y-5 overflow-y-auto flex-1 overscroll-contain">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Одоогийн төлөв
            </span>
            <StatusLabel status={appointment.status} />
          </div>

          <dl className="bg-[#F4F7F5] dark:bg-[#0E1714] rounded-2xl border border-slate-200/70 dark:border-[#243630] p-3.5 sm:p-4 space-y-2.5 sm:space-y-3 text-xs sm:text-sm">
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
            {appointment.promoCode && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">
                  Урамшууллын код
                </dt>
                <dd className="font-mono font-bold text-[#0B7D5D] dark:text-emerald-400 text-right min-w-0 break-words">
                  {appointment.promoCode}
                </dd>
              </div>
            )}
            <div className="pt-2 border-t border-slate-200/80 dark:border-[#22342E]">
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                Шинж тэмдэг / Тэмдэглэл
              </dt>
              {appointment.notes?.trim() ? (
                <dd className="text-[#1E293B] dark:text-slate-100 bg-white/80 dark:bg-[#14221D] border border-slate-200/80 dark:border-[#243630] rounded-xl p-2.5 sm:p-3 leading-relaxed break-words">
                  {appointment.notes}
                </dd>
              ) : (
                <dd className="text-slate-400 dark:text-slate-500 italic">
                  Тэмдэглэл оруулаагүй байна
                </dd>
              )}
            </div>
          </dl>
        </div>

        <div className="shrink-0 px-4 sm:px-6 py-3 sm:py-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-slate-200/80 dark:border-[#22342E] bg-white dark:bg-[#131F1B] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
          {allowAdminActions && onUpdateStatus ? (
            appointment.status !== 'Цуцлагдсан' ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                {onConfirmAndNotify &&
                  (appointment.status === 'Хүлээгдэж буй' ||
                    appointment.status === 'Баталгаажсан') && (
                    <button
                      type="button"
                      onClick={() => {
                        void onConfirmAndNotify(appointment);
                        onClose();
                      }}
                      className="w-full sm:w-auto min-h-[42px] sm:min-h-[48px] px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Баталгаажуулах</span>
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(appointment.id, 'Цуцлагдсан');
                    onClose();
                  }}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-[48px] px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/70 rounded-xl transition-colors cursor-pointer"
                >
                  <span className="sm:hidden">Захиалга цуцлах</span>
                  <span className="hidden sm:inline">
                    Захиалга цуцлах (Цаг чөлөөлөх)
                  </span>
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Энэ захиалга цуцлагдсан байна.
              </span>
            )
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Цаг өөрчлөх утас: 7700-2026
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[42px] sm:min-h-[48px] px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-100 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-xl transition-colors cursor-pointer"
          >
            Хаах
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
