import { useEffect, useMemo, useState } from 'react';
import { BellOff, CalendarDays, LogIn, Plus, Search, UserCheck } from 'lucide-react';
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

    // Allow searching within user's own bookings OR exact booking code / 8-digit phone lookup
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

        // Exact code or exact 8-digit phone lookup for guest customer self-check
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
  }, [appointments, myOwnBookings, lookupQuery, currentUser, highlightedBookingCode]);

  return (
    <section className="py-4 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4 sm:space-y-8">
        <GlideIn
          trigger="mount"
          duration={1.1}
          yOffset={32}
          scaleFrom={0.97}
          className="bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4"
        >
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-400 mb-1 sm:mb-1.5">
              Таны хувийн захиалгын түүх
            </p>
            <h1
              className="font-display font-bold text-[#1E293B] dark:text-white tracking-tight text-xl sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Миний захиалга
            </h1>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={onOpenSchedule}
              className="min-h-[42px] sm:min-h-[48px] px-3 sm:px-4 py-2 sm:py-2.5 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-100 bg-white dark:bg-[#182722] shadow-md shadow-slate-900/8 dark:shadow-black/35 hover:shadow-lg ring-1 ring-slate-900/6 dark:ring-white/10 rounded-xl transition-all whitespace-nowrap cursor-pointer"
            >
              <CalendarDays
                className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span className="sm:hidden">Хуваарь</span>
              <span className="hidden sm:inline">Цагийн хуваарь харах</span>
            </button>
            <button
              type="button"
              onClick={onOpenBooking}
              className="min-h-[42px] sm:min-h-[48px] px-3 sm:px-4 py-2 sm:py-2.5 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Шинэ цаг</span>
              <span className="hidden sm:inline">Шинэ захиалга хийх</span>
            </button>
          </div>
        </GlideIn>

        <GlideIn
          trigger="mount"
          delay={0.18}
          duration={1.15}
          yOffset={32}
          scaleFrom={0.97}
          className="bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div>
              <h2 className="font-display font-bold text-base sm:text-xl text-[#1E293B] dark:text-white">
                Захиалгын бүртгэл ба шалгалт
              </h2>
              <p className="hidden sm:block text-sm text-slate-600 dark:text-slate-300 mt-1">
                {currentUser
                  ? 'Таны бүртгэлтэй цаг захиалгууд болон кодоор (ж.нь: TK-2026-101) шүүж харах хэсэг.'
                  : 'Өөрийн захиалгыг харахын тулд нэвтрэх эсвэл яг захиалгын код / 8 оронтой утасны дугаараа оруулж шалгана уу.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
              {currentUser ? (
                <div className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 bg-[#E6F7F1] dark:bg-emerald-950/60 border border-[#0F9D76]/35 text-[#0B7D5D] dark:text-emerald-300 shrink-0">
                  <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{currentUser.name}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="min-h-[42px] sm:min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 bg-[#E6F7F1] dark:bg-emerald-950/50 text-[#0B7D5D] dark:text-emerald-300 hover:bg-[#D2F2E5] transition-colors cursor-pointer shrink-0"
                >
                  <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Нэвтэрч харах</span>
                </button>
              )}

              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Код (TK-...) эсвэл утас"
                  aria-label="Өөрийн захиалга шалгах"
                  className="w-full min-h-[42px] sm:min-h-[48px] pl-10 pr-4 py-2 text-sm bg-white dark:bg-[#0E1714] shadow-sm shadow-slate-900/6 ring-1 ring-slate-900/8 dark:ring-white/10 rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0F9D76]"
                />
              </div>
            </div>
          </div>

          {permissionState === 'denied' && (
            <div className="mb-4 sm:mb-5 px-3.5 py-2.5 rounded-xl bg-amber-50/85 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-700/40 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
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

          {filteredBookings.length === 0 ? (
            <div className="py-8 sm:py-12 text-center border-t border-slate-100 dark:border-[#22342E]">
              <p className="text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-200">
                {!currentUser && !lookupQuery.trim()
                  ? 'Таны хувийн захиалгыг энд харуулна'
                  : 'Тохирох захиалга олдсонгүй.'}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                {!currentUser && !lookupQuery.trim()
                  ? 'Утас, Gmail-ээр нэвтэрч эсвэл кодоор шалгана уу.'
                  : 'Шинээр цаг захиалах бол доорх товчийг дарна уу.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                {lookupQuery && (
                  <button
                    type="button"
                    onClick={() => setLookupQuery('')}
                    className="min-h-[42px] sm:min-h-[48px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F9D76] dark:text-emerald-400 bg-[#E6F7F1] dark:bg-emerald-950/50 shadow-sm rounded-xl cursor-pointer"
                  >
                    Хайлтыг цэвэрлэх
                  </button>
                )}
                {!currentUser && (
                  <button
                    type="button"
                    onClick={onOpenAuthModal}
                    className="min-h-[42px] sm:min-h-[48px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/50 rounded-xl cursor-pointer"
                  >
                    Нэвтрэх / Бүртгүүлэх
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="min-h-[42px] sm:min-h-[48px] px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] rounded-xl transition-all cursor-pointer"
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
                staggerMs={150}
                delayChildren={0.12}
                className="md:hidden space-y-2.5"
              >
                {filteredBookings.map((apt) => {
                  const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                  const srv = services.find(
                    (s) => s.id === apt.serviceId
                  );
                  const isHighlighted = highlightedBookingCode === apt.code;
                  return (
                    <StaggerWaveItem
                      key={apt.id}
                      duration={1.0}
                      yOffset={28}
                      scaleFrom={0.96}
                    >
                      <div
                        className={`p-3.5 rounded-2xl ring-1 space-y-2.5 ${
                          isHighlighted
                            ? 'bg-[#E6F7F1]/65 dark:bg-emerald-950/40 ring-[#0F9D76]/50'
                            : 'bg-[#F8FAFC] dark:bg-[#0E1714] ring-slate-900/6 dark:ring-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                              {apt.code}
                            </span>
                            <p className="font-display font-bold text-sm text-[#1E293B] dark:text-white tabular-nums mt-0.5">
                              {apt.date} · {apt.time}
                            </p>
                          </div>
                          <StatusLabel status={apt.status} compact />
                        </div>

                        <div className="space-y-0.5 text-xs">
                          <p className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                            {srv?.name}
                            {srv && (
                              <span className="font-bold text-[#0B7D5D] dark:text-emerald-400 ml-1.5 tabular-nums">
                                ({formatMnt(srv.priceMnt)})
                              </span>
                            )}
                          </p>
                          <p className="text-slate-600 dark:text-slate-300">
                            {doc?.name} ·{' '}
                            <span className="tabular-nums">
                              {apt.patientName} ({formatPhoneDisplay(apt.patientPhone)})
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onInspectAppointment(apt)}
                          className="w-full min-h-[40px] px-4 py-2 text-xs font-bold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white rounded-xl transition-all cursor-pointer"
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
                    <tr className="border-b border-slate-200 dark:border-[#243630] text-xs font-bold text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 pr-4">Код</th>
                      <th className="py-3.5 px-4">Огноо, цаг</th>
                      <th className="py-3.5 px-4">Үйлчлүүлэгч</th>
                      <th className="py-3.5 px-4">Үйлчилгээ</th>
                      <th className="py-3.5 px-4">Эмч</th>
                      <th className="py-3.5 px-4">Төлөв</th>
                      <th className="py-3.5 pl-4 text-right">Үйлдэл</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#22342E] text-sm">
                    {filteredBookings.map((apt) => {
                      const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                      const srv = services.find(
                        (s) => s.id === apt.serviceId
                      );
                      const isHighlighted = highlightedBookingCode === apt.code;
                      return (
                        <tr
                          key={apt.id}
                          className={
                            isHighlighted
                              ? 'bg-[#E6F7F1]/50 dark:bg-emerald-950/35'
                              : 'hover:bg-slate-50/70 dark:hover:bg-[#192823]'
                          }
                        >
                          <td className="py-4 pr-4 font-mono text-sm font-bold text-[#0B7D5D] dark:text-emerald-400 whitespace-nowrap">
                            {apt.code}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap tabular-nums font-semibold text-[#1E293B] dark:text-slate-100">
                            {apt.date} · {apt.time}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <span className="font-semibold text-[#1E293B] dark:text-slate-100">
                              {apt.patientName}
                            </span>
                            <span className="text-slate-400 dark:text-slate-500 mx-1.5">
                              ·
                            </span>
                            <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                              {formatPhoneDisplay(apt.patientPhone)}
                            </span>
                          </td>
                          <td className="py-4 px-4 max-w-[230px] truncate text-slate-700 dark:text-slate-200">
                            {srv?.name}
                            {srv && (
                              <span className="font-bold text-[#1E293B] dark:text-white ml-1.5 tabular-nums">
                                ({formatMnt(srv.priceMnt)})
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap font-medium text-slate-700 dark:text-slate-200">
                            {doc?.name}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <StatusLabel status={apt.status} compact />
                          </td>
                          <td className="py-4 pl-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onInspectAppointment(apt)}
                              className="px-3 py-1.5 text-xs font-bold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/50 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white shadow-sm rounded-lg transition-all cursor-pointer"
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
