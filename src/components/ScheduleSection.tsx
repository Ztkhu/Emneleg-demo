import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck2, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { DOCTORS, TIME_SLOTS } from '../data/clinicData';
import { Appointment, BookingPrefill, ClinicBusinessSettings } from '../types';
import {
  DEFAULT_BUSINESS_SETTINGS,
  formatHoursRange,
  isWeekdayClosed,
} from '../utils/clinicSettingsUtils';
import {
  DayOption,
  formatCompactSelectedDate,
  formatMongolianDate,
} from '../utils/dateUtils';
import { CompactCalendarDatePicker } from './CompactCalendarDatePicker';
import {
  AnimatedNumber,
  GlideIn,
  GRACEFUL_EASE,
} from './MotionPrimitives';
import { TimeSlotChipGrid } from './TimeSlotChipGrid';

interface ScheduleSectionProps {
  days: DayOption[];
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  selectedDoctorFilter: string;
  onSelectDoctorFilter: (doctorId: string) => void;
  appointments: Appointment[];
  timeSlots?: string[];
  businessSettings?: ClinicBusinessSettings;
  highlightedBookingCode: string | null;
  onBookSlot: (prefill: BookingPrefill) => void;
  onInspectAppointment: (appointment: Appointment) => void;
}

export function ScheduleSection({
  selectedDate,
  onSelectDate,
  selectedDoctorFilter,
  onSelectDoctorFilter,
  appointments,
  timeSlots = TIME_SLOTS,
  businessSettings = DEFAULT_BUSINESS_SETTINGS,
  highlightedBookingCode,
  onBookSlot,
  onInspectAppointment,
}: ScheduleSectionProps) {
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);
  const [selectionHint, setSelectionHint] = useState<string>('');

  const visibleDoctors = useMemo(() => {
    if (selectedDoctorFilter === 'all') return DOCTORS;
    return DOCTORS.filter((d) => d.id === selectedDoctorFilter);
  }, [selectedDoctorFilter]);

  const activeDoctor = useMemo(() => {
    if (selectedDoctorFilter === 'all') return null;
    return DOCTORS.find((d) => d.id === selectedDoctorFilter) ?? null;
  }, [selectedDoctorFilter]);

  const activeAppointmentsBySlot = useMemo(() => {
    const map = new Map<string, Appointment>();
    for (const apt of appointments) {
      if (apt.date === selectedDate && apt.status !== 'Цуцлагдсан') {
        map.set(`${apt.doctorId}_${apt.time}`, apt);
      }
    }
    return map;
  }, [appointments, selectedDate]);

  const selectedDayClosed = isWeekdayClosed(selectedDate, businessSettings);

  const isSlotBooked = (slot: string): boolean => {
    if (selectedDayClosed) return true;
    return visibleDoctors.every((doc) =>
      activeAppointmentsBySlot.has(`${doc.id}_${slot}`)
    );
  };

  useEffect(() => {
    setSelectedTimes((prev) => prev.filter((t) => !isSlotBooked(t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, selectedDoctorFilter, appointments, selectedDayClosed, timeSlots]);

  const { openSlotCount, bookedSlotCount } = useMemo(() => {
    if (selectedDayClosed) {
      return { openSlotCount: 0, bookedSlotCount: 0 };
    }
    const total = visibleDoctors.length * timeSlots.length;
    let booked = 0;
    for (const doc of visibleDoctors) {
      for (const slot of timeSlots) {
        if (activeAppointmentsBySlot.has(`${doc.id}_${slot}`)) {
          booked += 1;
        }
      }
    }
    return {
      openSlotCount: Math.max(0, total - booked),
      bookedSlotCount: booked,
    };
  }, [visibleDoctors, activeAppointmentsBySlot, selectedDayClosed, timeSlots]);

  const getOpenCountForDay = (dateStr: string): number => {
    if (isWeekdayClosed(dateStr, businessSettings)) return 0;
    const totalSlots = visibleDoctors.length * timeSlots.length;
    const doctorIds = new Set(visibleDoctors.map((d) => d.id));
    const bookedCount = appointments.filter(
      (a) =>
        a.date === dateStr &&
        doctorIds.has(a.doctorId) &&
        a.status !== 'Цуцлагдсан'
    ).length;
    return Math.max(0, totalSlots - bookedCount);
  };

  const highlightedAppointment = useMemo(() => {
    if (!highlightedBookingCode) return null;
    return (
      appointments.find((a) => a.code === highlightedBookingCode) ?? null
    );
  }, [appointments, highlightedBookingCode]);

  const handleToggleTime = (slot: string) => {
    setSelectionHint('');
    setSelectedTimes((prev) => {
      if (prev.includes(slot)) {
        return prev.filter((t) => t !== slot);
      }
      return [...prev, slot].sort(
        (a, b) => timeSlots.indexOf(a) - timeSlots.indexOf(b)
      );
    });
  };

  const handleConfirmSlot = () => {
    const validTimes = selectedTimes.filter((t) => !isSlotBooked(t));
    if (validTimes.length === 0) {
      setSelectionHint('Эхлээд дээрх сул цагуудаас сонгоно уу.');
      return;
    }
    setSelectionHint('');

    let resolvedDoctor = activeDoctor;
    if (!resolvedDoctor) {
      resolvedDoctor =
        DOCTORS.find((doc) =>
          validTimes.every(
            (t) => !activeAppointmentsBySlot.has(`${doc.id}_${t}`)
          )
        ) ??
        DOCTORS.slice().sort((a, b) => {
          const aFree = validTimes.filter(
            (t) => !activeAppointmentsBySlot.has(`${a.id}_${t}`)
          ).length;
          const bFree = validTimes.filter(
            (t) => !activeAppointmentsBySlot.has(`${b.id}_${t}`)
          ).length;
          return bFree - aFree;
        })[0] ??
        DOCTORS[0];
    }

    const doctorAvailableTimes = validTimes.filter(
      (t) => !activeAppointmentsBySlot.has(`${resolvedDoctor.id}_${t}`)
    );

    onBookSlot({
      doctorId: resolvedDoctor.id,
      date: selectedDate,
      time: doctorAvailableTimes[0] ?? validTimes[0],
      times: doctorAvailableTimes.length > 0 ? doctorAvailableTimes : validTimes,
      source: 'Онлайн',
    });
  };

  return (
    <section id="schedule" className="py-5 sm:py-10">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-4 sm:space-y-5">
        {/* Airy Page Heading */}
        <GlideIn
          trigger="mount"
          duration={0.95}
          yOffset={20}
          scaleFrom={0.98}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4"
        >
          <div>
            <p className="text-xs font-medium text-[#0B7D5D] dark:text-emerald-400 mb-1">
              Бодит цагийн хуваарь
            </p>
            <h1 className="font-display font-semibold text-[22px] sm:text-[26px] text-[#1E293B] dark:text-white tracking-tight leading-snug">
              Цагийн хуваарь
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-medium tabular-nums">
            <span className="text-[#0B7D5D] dark:text-emerald-400">
              Сул <AnimatedNumber value={openSlotCount} durationMs={1200} />
            </span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Захиалагдсан{' '}
              <AnimatedNumber value={bookedSlotCount} durationMs={1200} />
            </span>
          </div>
        </GlideIn>

        {/* Pill Doctor Filter Rail */}
        <GlideIn trigger="mount" delay={0.08} duration={0.9} yOffset={14}>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5">
            <button
              type="button"
              onClick={() => onSelectDoctorFilter('all')}
              className={`min-h-[38px] px-4 py-1.5 text-xs sm:text-[13px] font-medium rounded-full inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                selectedDoctorFilter === 'all'
                  ? 'bg-white dark:bg-[#1A2B25] text-[#1E293B] dark:text-white font-semibold shadow-[0_4px_14px_rgba(15,23,42,0.08)] dark:shadow-black/40 ring-1 ring-[#0F9D76]/30'
                  : 'bg-white/55 dark:bg-[#131F1B]/60 text-slate-600 dark:text-slate-300 ring-1 ring-slate-900/10 dark:ring-white/10 hover:bg-white dark:hover:bg-[#172520]'
              }`}
            >
              <span>Бүх эмч</span>
              {selectedDoctorFilter === 'all' && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
                  {DOCTORS.length}
                </span>
              )}
            </button>
            {DOCTORS.map((doc) => {
              const active = selectedDoctorFilter === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onSelectDoctorFilter(doc.id)}
                  className={`min-h-[38px] px-4 py-1.5 text-xs sm:text-[13px] font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white font-semibold shadow-[0_3px_12px_rgba(15,157,118,0.3)]'
                      : 'bg-white/55 dark:bg-[#131F1B]/60 text-slate-600 dark:text-slate-300 ring-1 ring-slate-900/10 dark:ring-white/10 hover:bg-white dark:hover:bg-[#172520]'
                  }`}
                >
                  {doc.name}
                </button>
              );
            })}
          </div>
        </GlideIn>

        {highlightedAppointment && (
          <div className="px-4 py-2.5 rounded-2xl bg-[#E6F7F1]/85 dark:bg-emerald-950/45 ring-1 ring-[#0F9D76]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#0B7D5D] dark:text-emerald-300 tabular-nums">
              Захиалга {highlightedAppointment.code} ·{' '}
              {highlightedAppointment.date} · {highlightedAppointment.time}
            </span>
            <button
              type="button"
              onClick={() => onInspectAppointment(highlightedAppointment)}
              className="font-semibold text-[#0F9D76] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Дэлгэрэнгүй
            </button>
          </div>
        )}

        {/* Unified Airy Calendar & Time Slot Card */}
        <GlideIn
          trigger="mount"
          delay={0.14}
          duration={1.0}
          yOffset={22}
          scaleFrom={0.98}
          className="bg-white/95 dark:bg-[#131F1B]/95 backdrop-blur-md rounded-3xl shadow-[0_8px_28px_rgba(15,23,42,0.06)] dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 overflow-hidden"
        >
          {/* Split Body: Calendar (Left) + Time Slot Grid (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/70 dark:divide-[#22342E]">
            {/* Left Side: Date Picker */}
            <div className="lg:col-span-5 p-4 sm:p-6 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#1E293B] dark:text-slate-200">
                  {activeDoctor
                    ? `${activeDoctor.name} · ${activeDoctor.room}`
                    : 'Өдөр сонгох'}
                </span>
                <span>
                  {activeDoctor
                    ? activeDoctor.specialty
                    : formatHoursRange(businessSettings)}
                </span>
              </div>

              <CompactCalendarDatePicker
                selectedDate={selectedDate}
                onSelectDate={(nextDate) => {
                  onSelectDate(nextDate);
                  setSelectionHint('');
                }}
                getOpenCountForDay={getOpenCountForDay}
              />
            </div>

            {/* Right Side: Time Slots */}
            <div className="lg:col-span-7 p-4 sm:p-6 space-y-3.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-[13px] font-semibold text-[#1E293B] dark:text-slate-100">
                  {formatMongolianDate(selectedDate)}
                </span>
                <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#172520]"
                      aria-hidden="true"
                    />
                    Сул
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-xs bg-gradient-to-br from-[#14B88A] to-[#0B7D5D]"
                      aria-hidden="true"
                    />
                    Сонгосон
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-xs bg-slate-200 dark:bg-slate-700"
                      aria-hidden="true"
                    />
                    Дүүрэн
                  </span>
                </div>
              </div>

              <TimeSlotChipGrid
                selectedTimes={selectedTimes}
                onToggleTime={handleToggleTime}
                isSlotBooked={isSlotBooked}
                timeSlots={timeSlots}
                isDayClosed={selectedDayClosed}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {selectedTimes.length > 0 ? (
                    `Сонгосон (${selectedTimes.length}): ${selectedTimes.join(', ')}`
                  ) : (
                    <span className="hidden sm:inline">
                      Олон сул цагийг зэрэг сонгох боломжтой
                    </span>
                  )}
                </span>
                {selectedTimes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTimes([])}
                    className="font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                  >
                    Цэвэрлэх
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-200/70 dark:border-[#22342E] bg-[#F8FAFC]/85 dark:bg-[#0E1714]/85 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0F9D76] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-[13px] font-semibold text-[#1E293B] dark:text-white break-words tabular-nums">
                  {formatCompactSelectedDate(selectedDate)}
                  {selectedTimes.length > 0
                    ? ` · ${selectedTimes.join(', ')}`
                    : ''}
                </p>
                {selectionHint ? (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {selectionHint}
                  </p>
                ) : (
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug break-words">
                    {selectedTimes.length > 0
                      ? activeDoctor
                        ? `${activeDoctor.name} (${activeDoctor.room}) · ${selectedTimes.length} цаг`
                        : `Сул эмч рүү шууд бүртгэнэ (${selectedTimes.length} цаг)`
                      : 'Боломжит сул цагаас сонгоно уу'}
                  </p>
                )}
              </div>
            </div>

            <motion.button
              type="button"
              onClick={handleConfirmSlot}
              whileHover={{
                y: -2,
                transition: { duration: 0.3, ease: GRACEFUL_EASE },
              }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto min-h-[42px] sm:min-h-[44px] px-5 py-2 inline-flex items-center justify-center gap-2 text-xs sm:text-[13px] font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_4px_14px_rgba(15,157,118,0.34)] rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {selectedTimes.length > 1
                  ? `Баталгаажуулах (${selectedTimes.length} цаг)`
                  : 'Захиалга баталгаажуулах'}
              </span>
            </motion.button>
          </div>
        </GlideIn>
      </div>
    </section>
  );
}
