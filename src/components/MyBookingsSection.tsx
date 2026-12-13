import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, LogIn, Plus, Search, UserCheck } from 'lucide-react';
import { DOCTORS, MEDICAL_SERVICES } from '../data/clinicData';
import { Appointment, AuthUser } from '../types';
import { formatMnt, formatPhoneDisplay } from '../utils/dateUtils';
import { StatusLabel } from './StatusLabel';

interface MyBookingsSectionProps {
  appointments: Appointment[];
  highlightedBookingCode: string | null;
  currentUser: AuthUser | null;
  onInspectAppointment: (appointment: Appointment) => void;
  onOpenBooking: () => void;
  onOpenSchedule: () => void;
  onOpenAuthModal: () => void;
}

export function MyBookingsSection({
  appointments,
  highlightedBookingCode,
  currentUser,
  onInspectAppointment,
  onOpenBooking,
  onOpenSchedule,
  onOpenAuthModal,
}: MyBookingsSectionProps) {
  const [lookupQuery, setLookupQuery] = useState('');
  const [includeCancelled, setIncludeCancelled] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);

  useEffect(() => {
    if (!currentUser) setOnlyMine(false);
  }, [currentUser]);

  const filteredBookings = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    const list = appointments
      .filter((a) => (includeCancelled ? true : a.status !== 'Цуцлагдсан'))
      .filter((a) => {
        if (!onlyMine || !currentUser) return true;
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

    if (!q) return list;
    return list.filter((a) => {
      const doc = DOCTORS.find((d) => d.id === a.doctorId);
      const srv = MEDICAL_SERVICES.find((s) => s.id === a.serviceId);
      return (
        a.code.toLowerCase().includes(q) ||
        a.patientName.toLowerCase().includes(q) ||
        a.patientPhone.includes(q) ||
        (doc?.name.toLowerCase().includes(q) ?? false) ||
        (srv?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [appointments, lookupQuery, includeCancelled, onlyMine, currentUser]);

  return (
    <section className="py-6 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
        <div className="bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-400 mb-1.5">
              Захиалга шалгах ба удирдах
            </p>
            <h1
              className="font-display font-bold text-[#1E293B] dark:text-white tracking-tight text-2xl sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Миний захиалга
            </h1>
          </div>
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={onOpenSchedule}
              className="min-h-[48px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#1E293B] dark:text-slate-100 bg-white dark:bg-[#182722] shadow-md shadow-slate-900/8 dark:shadow-black/35 hover:shadow-lg ring-1 ring-slate-900/6 dark:ring-white/10 rounded-xl transition-all cursor-pointer"
            >
              <CalendarDays
                className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>Цагийн хуваарь харах</span>
            </button>
            <button
              type="button"
              onClick={onOpenBooking}
              className="min-h-[48px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#0F9D76] hover:bg-[#0B7D5D] dark:hover:bg-[#12B387] shadow-md shadow-[#0F9D76]/30 hover:shadow-lg rounded-xl transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Шинэ захиалга хийх</span>
            </button>
          </div>
        </div>

        <div className="bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 sm:mb-6">
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#1E293B] dark:text-white">
                Бүртгэлтэй захиалгын жагсаалт
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Захиалгын код (жишээ нь TK-2026-101), нэр эсвэл утасны дугаараар
                хайж дэлгэрэнгүй мэдээлэл болон цуцлах үйлдлийг шалгана уу.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => setOnlyMine((prev) => !prev)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                    onlyMine
                      ? 'bg-[#E6F7F1] dark:bg-emerald-950/60 border-[#0F9D76] text-[#0B7D5D] dark:text-emerald-300'
                      : 'bg-white dark:bg-[#0E1714] border-slate-200 dark:border-[#263B34] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Зөвхөн минийх</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 bg-[#E6F7F1] dark:bg-emerald-950/50 text-[#0B7D5D] dark:text-emerald-300 hover:bg-[#D2F2E5] transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Нэвтэрч харах</span>
                </button>
              )}

              <label className="min-h-[40px] inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeCancelled}
                  onChange={(e) => setIncludeCancelled(e.target.checked)}
                  className="w-4 h-4 accent-[#0F9D76] rounded cursor-pointer"
                />
                <span>Цуцлагдсаныг харуулах</span>
              </label>

              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Код, нэр, утас хайх..."
                  aria-label="Захиалга хайх"
                  className="w-full min-h-[48px] pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-[#0E1714] shadow-sm shadow-slate-900/6 ring-1 ring-slate-900/8 dark:ring-white/10 rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0F9D76]"
                />
              </div>
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="py-10 sm:py-12 text-center border-t border-slate-100 dark:border-[#22342E]">
              <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
                Хайлтад тохирох захиалга олдсонгүй.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                {lookupQuery && (
                  <button
                    type="button"
                    onClick={() => setLookupQuery('')}
                    className="min-h-[48px] px-4 py-2.5 text-sm font-semibold text-[#0F9D76] dark:text-emerald-400 bg-[#E6F7F1] dark:bg-emerald-950/50 shadow-sm rounded-xl cursor-pointer"
                  >
                    Хайлтыг цэвэрлэх
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="min-h-[48px] px-5 py-2.5 text-sm font-bold text-white bg-[#0F9D76] hover:bg-[#0B7D5D] shadow-md shadow-[#0F9D76]/30 rounded-xl cursor-pointer"
                >
                  Цаг захиалах
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile Card List */}
              <div className="md:hidden space-y-3">
                {filteredBookings.map((apt) => {
                  const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                  const srv = MEDICAL_SERVICES.find(
                    (s) => s.id === apt.serviceId
                  );
                  const isHighlighted = highlightedBookingCode === apt.code;
                  return (
                    <div
                      key={apt.id}
                      className={`p-4 rounded-2xl ring-1 space-y-3 ${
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
                          <p className="font-display font-bold text-base text-[#1E293B] dark:text-white tabular-nums mt-0.5">
                            {apt.date} · {apt.time}
                          </p>
                        </div>
                        <StatusLabel status={apt.status} compact />
                      </div>

                      <div className="space-y-1 text-sm">
                        <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                          {srv?.name}
                          {srv && (
                            <span className="font-bold text-[#0B7D5D] dark:text-emerald-400 ml-1.5 tabular-nums">
                              ({formatMnt(srv.priceMnt)})
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          Эмч: <span className="font-semibold">{doc?.name}</span>
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                          {apt.patientName} · {formatPhoneDisplay(apt.patientPhone)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspectAppointment(apt)}
                        className="w-full min-h-[48px] px-4 py-2.5 text-sm font-bold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-[#0F9D76] hover:text-white rounded-xl transition-all cursor-pointer"
                      >
                        Дэлгэрэнгүй харах
                      </button>
                    </div>
                  );
                })}
              </div>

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
                      const srv = MEDICAL_SERVICES.find(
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
                              className="px-3 py-1.5 text-xs font-bold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/50 hover:bg-[#0F9D76] hover:text-white shadow-sm rounded-lg transition-all cursor-pointer"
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
        </div>
      </div>
    </section>
  );
}
