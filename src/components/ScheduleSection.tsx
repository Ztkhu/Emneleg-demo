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
  StaggerWave,
  StaggerWaveItem,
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
    <section id="schedule" className="py-4 sm:py-10">
      <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6">
        {/* Unified Single-Window Calendar & Time Slot Card */}
        <GlideIn
          trigger="mount"
          duration={1.15}
          yOffset={34}
          scaleFrom={0.96}
          className="max-w-md mx-auto lg:max-w-5xl bg-white/95 dark:bg-[#131F1B]/95 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-900/8 dark:shadow-black/45 ring-1 ring-slate-900/6 dark:ring-white/10 overflow-hidden"
        >
          {/* Card Header + Doctor Selector */}
          <div className="p-3.5 sm:px-6 sm:py-5 border-b border-slate-200/80 dark:border-[#22342E] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
              <div>
                <p className="hidden sm:block text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                  Бодит цагийн хуваарь
                </p>
                <h1 className="font-display font-bold text-lg sm:text-2xl text-[#1E293B] dark:text-white tracking-tight">
                  Эмнэлгийн цагийн хуваарь
                </h1>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-semibold tabular-nums">
                <span className="text-[#0B7D5D] dark:text-emerald-400">
                  Сул <AnimatedNumber value={openSlotCount} durationMs={1450} />
                </span>
                <span
                  className="text-slate-300 dark:text-slate-600"
                  aria-hidden="true"
                >
                  ·
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  Захиалагдсан{' '}
                  <AnimatedNumber value={bookedSlotCount} durationMs={1450} />
                </span>
              </div>
            </div>

            {/* Horizontal Scrollable Doctor Filter Rail on Mobile */}
            <StaggerWave
              trigger="mount"
              staggerMs={145}
              delayChildren={0.14}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5 sm:pb-0"
            >
              <StaggerWaveItem duration={0.95} yOffset={16} scaleFrom={0.96} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectDoctorFilter('all')}
                  className={`min-h-[40px] sm:h-9 px-3 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedDoctorFilter === 'all'
                      ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.35)]'
                      : 'bg-[#F4F7F5] dark:bg-[#182621] text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                  }`}
                >
                  Бүх эмч
                </button>
              </StaggerWaveItem>
              {DOCTORS.map((doc) => {
                const active = selectedDoctorFilter === doc.id;
                return (
                  <StaggerWaveItem
                    key={doc.id}
                    duration={0.95}
                    yOffset={16}
                    scaleFrom={0.96}
                    className="shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDoctorFilter(doc.id)}
                      className={`min-h-[40px] sm:h-9 px-3 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.35)]'
                          : 'bg-[#F4F7F5] dark:bg-[#182621] text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                      }`}
                    >
                      {doc.name}
                    </button>
                  </StaggerWaveItem>
                );
              })}
            </StaggerWave>

            {highlightedAppointment && (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#E6F7F1]/80 dark:bg-emerald-950/45 ring-1 ring-[#0F9D76]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#0B7D5D] dark:text-emerald-300 tabular-nums">
                  Захиалга {highlightedAppointment.code} ·{' '}
                  {highlightedAppointment.date} · {highlightedAppointment.time}
                </span>
                <button
                  type="button"
                  onClick={() => onInspectAppointment(highlightedAppointment)}
                  className="font-bold text-[#0F9D76] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Дэлгэрэнгүй
                </button>
              </div>
            )}
          </div>

          {/* Unified Split Body: Compact Calendar (Left) + Time Slot Grid (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-[#22342E]">
            {/* Left Side: Date Picker */}
            <div className="lg:col-span-5 p-3.5 sm:p-6 space-y-3 min-w-0">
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

            {/* Right Side: Compact Time Slots */}
            <div className="lg:col-span-7 p-3.5 sm:p-6 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-slate-100">
                  {formatMongolianDate(selectedDate)}
                </span>
                <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#172520]"
                      aria-hidden="true"
                    />
                    Сул
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-xs bg-gradient-to-br from-[#14B88A] to-[#0B7D5D]"
                      aria-hidden="true"
                    />
                    Сонгосон
                  </span>
                  <span className="inline-flex items-center gap-1">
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
                      1 болон түүнээс дээш сул цагийг зэрэг сонгох боломжтой
                    </span>
                  )}
                </span>
                {selectedTimes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTimes([])}
                    className="font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                  >
                    Цэвэрлэх
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Instant Action Footer Inside the Same Window */}
          <div className="px-3.5 sm:px-6 py-3 sm:py-4 border-t border-slate-200/80 dark:border-[#22342E] bg-[#F8FAFC]/90 dark:bg-[#0E1714]/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0F9D76] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white break-words tabular-nums">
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
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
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
                transition: { duration: 0.35, ease: GRACEFUL_EASE },
              }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto min-h-[42px] sm:min-h-[48px] px-4 sm:px-5 py-2 sm:py-2.5 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_4px_14px_rgba(15,157,118,0.38)] hover:shadow-[0_6px_18px_rgba(15,157,118,0.48)] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {selectedTimes.length > 1
                  ? `Захиалга баталгаажуулах (${selectedTimes.length} цаг)`
                  : 'Захиалга баталгаажуулах'}
              </span>
            </motion.button>
          </div>
        </GlideIn>
      </div>
    </section>
  );
}
