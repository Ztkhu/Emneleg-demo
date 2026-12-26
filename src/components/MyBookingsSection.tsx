import { useMemo, useState } from 'react';
import { BellOff, CalendarDays, LogIn, Plus, Search, UserCheck, X } from 'lucide-react';
import { DOCTORS, MEDICAL_SERVICES } from '../data/clinicData';
import { Appointment, AuthUser, MedicalService } from '../types';
import { formatMnt, formatPhoneDisplay } from '../utils/dateUtils';
import { BrowserNotificationState } from '../utils/notifications';
import { GlideIn, StaggerWave, StaggerWaveItem } from './MotionPrimitives';
import { StatusLabel } from './StatusLabel';

interface MyBookingsSectionProps {
  appointments: Appointment[];
  services?: MedicalService[];
  highlightedBookingCode: string | null;
  currentUser: AuthUser | null;
  permissionState: BrowserNotificationState;
  onInspectAppointment: (appointment: Appointment) => void;
  onOpenBooking: () => void;
  onOpenSchedule: () => void;
  onOpenAuthModal: () => void;
}

export function MyBookingsSection({
  appointments,
  services = MEDICAL_SERVICES,
  highlightedBookingCode,
  currentUser,
  permissionState,
  onInspectAppointment,
  onOpenBooking,
  onOpenSchedule,
  onOpenAuthModal,
}: MyBookingsSectionProps) {
  const [lookupQuery, setLookupQuery] = useState('');

  const myOwnBookings = useMemo(() => {
    return appointments
      .filter((a) => {
        if (highlightedBookingCode && a.code === highlightedBookingCode) {
          return true;
        }
        if (!currentUser) return false;
        return (
          a.userId === currentUser.id ||
          (currentUser.phone ? a.patientPhone === currentUser.phone : false) ||
          (currentUser.email
            ? a.patientEmail?.toLowerCase() === currentUser.email.toLowerCase()
            : false)
        );
      })
      .slice()
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      });
  }, [appointments, currentUser, highlightedBookingCode]);

  const filteredBookings = useMemo(() => {
    const rawQ = lookupQuery.trim();
    const q = rawQ.toLowerCase();
    const digitsOnly = rawQ.replace(/\D/g, '');

    if (!q) {
      return myOwnBookings;
    }

    return appointments
      .filter((a) => {
        const isOwn =
          (currentUser &&
            (a.userId === currentUser.id ||
              (currentUser.phone
                ? a.patientPhone === currentUser.phone
                : false) ||
              (currentUser.email
                ? a.patientEmail?.toLowerCase() ===
                  currentUser.email.toLowerCase()
                : false))) ||
          (highlightedBookingCode ? a.code === highlightedBookingCode : false);

        if (isOwn) {
          const doc = DOCTORS.find((d) => d.id === a.doctorId);
          const srv = services.find((s) => s.id === a.serviceId);
          return (
            a.code.toLowerCase().includes(q) ||
            a.patientPhone.includes(digitsOnly || q) ||
            (doc?.name.toLowerCase().includes(q) ?? false) ||
            (srv?.name.toLowerCase().includes(q) ?? false)
          );
        }

        const exactCodeMatch = a.code.toLowerCase() === q;
        const exactPhoneMatch =
          digitsOnly.length === 8 && a.patientPhone === digitsOnly;
        return exactCodeMatch || exactPhoneMatch;
      })
      .slice()
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      });
  }, [appointments, myOwnBookings, lookupQuery, currentUser, highlightedBookingCode, services]);

  return (
    <section className="py-5 sm:py-10">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-4 sm:space-y-6">
        {/* Airy Header */}
        <GlideIn
          trigger="mount"
          duration={0.95}
          yOffset={20}
          scaleFrom={0.98}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4"
        >
          <div>
            <p className="text-xs font-medium text-[#0B7D5D] dark:text-emerald-400 mb-1">
              Таны хувийн захиалгын түүх
            </p>
            <h1
              className="font-display font-semibold text-[#1E293B] dark:text-white tracking-tight text-[22px] sm:text-[26px] leading-snug"
              style={{ textWrap: 'balance' }}
            >
              Миний захиалга
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onOpenSchedule}
              className="flex-1 sm:flex-initial min-h-[40px] sm:min-h-[42px] px-4 py-2 inline-flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-medium text-[#1E293B] dark:text-slate-100 bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] rounded-full transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <CalendarDays
                className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>Хуваарь</span>
            </button>
            <button
              type="button"
              onClick={onOpenBooking}
              className="flex-1 sm:flex-initial min-h-[40px] sm:min-h-[42px] px-4 sm:px-5 py-2 inline-flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-full transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Шинэ захиалга</span>
            </button>
          </div>
        </GlideIn>

        {/* Pill Search + Account Row */}
        <GlideIn
          trigger="mount"
          delay={0.08}
          duration={0.95}
          yOffset={16}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
        >
          <div className="relative flex-1 max-w-xl">
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="Код (TK-...) эсвэл утас"
              aria-label="Өөрийн захиалга шалгах"
              className="w-full h-11 sm:h-12 pl-5 pr-12 rounded-full bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md text-sm sm:text-[15px] text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 transition-shadow"
            />
            {lookupQuery ? (
              <button
                type="button"
                onClick={() => setLookupQuery('')}
                aria-label="Хайлт цэвэрлэх"
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <Search
                className="w-[18px] h-[18px] text-slate-400 dark:text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            )}
          </div>

          {currentUser ? (
            <div className="min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-medium inline-flex items-center justify-center gap-1.5 bg-[#E6F7F1] dark:bg-emerald-950/60 shadow-[0_2px_12px_rgba(5,150,105,0.1)] text-[#0B7D5D] dark:text-emerald-300 shrink-0">
              <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{currentUser.name}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="min-h-[40px] sm:min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium inline-flex items-center justify-center gap-1.5 bg-[#E6F7F1] dark:bg-emerald-950/50 text-[#0B7D5D] dark:text-emerald-300 hover:bg-[#D2F2E5] transition-colors cursor-pointer shrink-0"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Нэвтэрч харах</span>
            </button>
          )}
        </GlideIn>

        {permissionState === 'denied' && (
          <div className="px-4 py-2.5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 shadow-[0_2px_12px_rgba(217,119,6,0.08)] flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <BellOff
              className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              Мэдэгдэл хаалттай байна. Утасны Settings → Таны эмнэлэг →
              Notifications хэсгээс асаана уу.
            </p>
          </div>
        )}

        {/* Bookings Container */}
        <GlideIn
          trigger="mount"
          delay={0.14}
          duration={1.0}
          yOffset={20}
          scaleFrom={0.98}
          className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-3xl p-4 sm:p-6 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)]"
        >
          {filteredBookings.length === 0 ? (
            <div className="py-10 sm:py-14 text-center">
              <p className="text-[15px] font-semibold text-[#1E293B] dark:text-slate-100">
                {!currentUser && !lookupQuery.trim()
                  ? 'Таны хувийн захиалгыг энд харуулна'
                  : 'Тохирох захиалга олдсонгүй'}
              </p>
              <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto leading-relaxed">
                {!currentUser && !lookupQuery.trim()
                  ? 'Утас, Gmail-ээр нэвтэрч эсвэл захиалгын кодоор шалгана уу.'
                  : 'Шинээр цаг захиалах бол доорх товчийг дарна уу.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {lookupQuery && (
                  <button
                    type="button"
                    onClick={() => setLookupQuery('')}
                    className="min-h-[40px] px-4 py-2 text-xs sm:text-[13px] font-medium text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/50 rounded-full cursor-pointer"
                  >
                    Хайлт цэвэрлэх
                  </button>
                )}
                {!currentUser && (
                  <button
                    type="button"
                    onClick={onOpenAuthModal}
                    className="min-h-[40px] px-4 py-2 text-xs sm:text-[13px] font-medium text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/50 rounded-full cursor-pointer"
                  >
                    Нэвтрэх / Бүртгүүлэх
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="min-h-[40px] px-5 py-2 text-xs sm:text-[13px] font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-full transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                >
                  Цаг захиалах
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile Card List */}
              <StaggerWave
                trigger="mount"
                staggerMs={100}
                delayChildren={0.08}
                className="md:hidden space-y-3"
              >
                {filteredBookings.map((apt) => {
                  const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                  const srv = services.find((s) => s.id === apt.serviceId);
                  const isHighlighted = highlightedBookingCode === apt.code;
                  return (
                    <StaggerWaveItem
                      key={apt.id}
                      duration={0.9}
                      yOffset={18}
                      scaleFrom={0.97}
                    >
                      <div
                        className={`p-4 rounded-2xl space-y-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.05)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)] ${
                          isHighlighted
                            ? 'bg-[#E6F7F1]/80 dark:bg-emerald-950/50'
                            : 'bg-[#F4F7F6] dark:bg-[#171F23]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[11px] font-semibold text-[#0B7D5D] dark:text-emerald-400">
                              {apt.code}
                            </span>
                            <p className="font-display font-semibold text-sm text-[#1E293B] dark:text-white tabular-nums mt-0.5">
                              {apt.date} · {apt.time}
                            </p>
                          </div>
                          <StatusLabel status={apt.status} compact />
                        </div>

                        <div className="space-y-0.5 text-xs">
                          <p className="text-[13px] font-medium text-[#1E293B] dark:text-slate-100">
                            {srv?.name}
                            {srv && (
                              <span className="font-semibold text-[#0B7D5D] dark:text-emerald-400 ml-1.5 tabular-nums">
                                ({formatMnt(srv.priceMnt)})
                              </span>
                            )}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400">
                            {doc?.name} ·{' '}
                            <span className="tabular-nums">
                              {apt.patientName} ({formatPhoneDisplay(apt.patientPhone)})
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onInspectAppointment(apt)}
                          className="w-full min-h-[38px] px-4 py-1.5 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white rounded-full transition-all cursor-pointer"
                        >
                          Дэлгэрэнгүй харах
                        </button>
                      </div>
                    </StaggerWaveItem>
                  );
                })}
              </StaggerWave>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      <th className="py-3 pr-4">Код</th>
                      <th className="py-3 px-4">Огноо, цаг</th>
                      <th className="py-3 px-4">Үйлчлүүлэгч</th>
                      <th className="py-3 px-4">Үйлчилгээ</th>
                      <th className="py-3 px-4">Эмч</th>
                      <th className="py-3 px-4">Төлөв</th>
                      <th className="py-3 pl-4 text-right">Үйлдэл</th>
                    </tr>
                  </thead>
                  <tbody className="text-[13px]">
                    {filteredBookings.map((apt) => {
                      const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                      const srv = services.find((s) => s.id === apt.serviceId);
                      const isHighlighted = highlightedBookingCode === apt.code;
                      return (
                        <tr
                          key={apt.id}
                          className={
                            isHighlighted
                              ? 'bg-[#E6F7F1]/65 dark:bg-emerald-950/40'
                              : 'hover:bg-[#F4F7F6] dark:hover:bg-[#1A2226] transition-colors'
                          }
                        >
                          <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400 whitespace-nowrap">
                            {apt.code}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap tabular-nums font-medium text-[#1E293B] dark:text-slate-100">
                            {apt.date} · {apt.time}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-medium text-[#1E293B] dark:text-slate-100">
                              {apt.patientName}
                            </span>
                            <span className="text-slate-300 dark:text-slate-600 mx-1.5">
                              ·
                            </span>
                            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                              {formatPhoneDisplay(apt.patientPhone)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 max-w-[240px] truncate text-slate-600 dark:text-slate-300">
                            {srv?.name}
                            {srv && (
                              <span className="font-medium text-[#1E293B] dark:text-white ml-1.5 tabular-nums">
                                ({formatMnt(srv.priceMnt)})
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                            {doc?.name}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <StatusLabel status={apt.status} compact />
                          </td>
                          <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onInspectAppointment(apt)}
                              className="px-3.5 py-1.5 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/50 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white rounded-full transition-all cursor-pointer"
                            >
                              Дэлгэрэнгүй
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </GlideIn>
      </div>
    </section>
  );
}
