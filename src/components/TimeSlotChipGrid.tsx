import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { TIME_SLOTS } from '../data/clinicData';

export type TimeOfDayFilter = 'all' | 'morning' | 'afternoon' | 'evening';

interface TimeSlotChipGridProps {
  selectedTimes: string[];
  onToggleTime: (slot: string) => void;
  isSlotBooked: (slot: string) => boolean;
  timeSlots?: string[];
  isDayClosed?: boolean;
}

const PERIOD_TABS: Array<{ id: TimeOfDayFilter; label: string }> = [
  { id: 'all', label: 'Бүгд' },
  { id: 'morning', label: 'Өглөө' },
  { id: 'afternoon', label: 'Өдөр' },
  { id: 'evening', label: 'Орой' },
];

function getSlotHour(slot: string): number {
  const [h] = slot.split(':').map(Number);
  return Number.isNaN(h) ? 0 : h;
}

export function TimeSlotChipGrid({
  selectedTimes,
  onToggleTime,
  isSlotBooked,
  timeSlots = TIME_SLOTS,
  isDayClosed = false,
}: TimeSlotChipGridProps) {
  const [periodFilter, setPeriodFilter] = useState<TimeOfDayFilter>('all');

  const visibleSlots = useMemo(() => {
    if (periodFilter === 'all') return timeSlots;
    return timeSlots.filter((slot) => {
      const hour = getSlotHour(slot);
      if (periodFilter === 'morning') return hour < 12;
      if (periodFilter === 'afternoon') return hour >= 12 && hour < 16;
      return hour >= 16;
    });
  }, [periodFilter, timeSlots]);

  if (isDayClosed) {
    return (
      <div className="rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/75 dark:bg-rose-950/30 p-5 text-center">
        <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
          Энэ өдөр эмнэлэг амарна
        </p>
        <p className="text-xs text-rose-600/80 dark:text-rose-300/80 mt-1">
          Өөр ажлын өдөр сонгож цаг захиална уу.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Subtle Time-of-Day Filter Tabs */}
      <div
        role="tablist"
        aria-label="Өдрийн цагаар шүүх"
        className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F4F7F5] dark:bg-[#0E1714] ring-1 ring-slate-900/5 dark:ring-white/10"
      >
        {PERIOD_TABS.map((tab) => {
          const active = periodFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setPeriodFilter(tab.id)}
              className={`h-9 px-1.5 sm:px-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-white dark:bg-[#1B2C26] text-[#0B7D5D] dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* High-Density 3-col / 4-col Time Chip Grid (Multi-Select) */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {visibleSlots.map((slot) => {
          const booked = isSlotBooked(slot);
          const selected = !booked && selectedTimes.includes(slot);

          return (
            <button
              key={slot}
              type="button"
              disabled={booked}
              aria-pressed={selected}
              onClick={() => onToggleTime(slot)}
              className={`h-11 px-2 rounded-xl font-mono text-sm font-semibold tabular-nums inline-flex items-center justify-center gap-1 transition-all ${
                booked
                  ? 'bg-slate-100 dark:bg-[#15201C] text-slate-400 dark:text-slate-500 border border-slate-200/70 dark:border-white/5 line-through cursor-not-allowed opacity-50'
                  : selected
                    ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] border border-[#14B88A]/80 text-white font-bold shadow-[0_2px_10px_rgba(15,157,118,0.36)] cursor-pointer'
                    : 'bg-white dark:bg-[#172520] border border-slate-200 dark:border-[#2A3F38] text-[#1E293B] dark:text-slate-100 hover:border-[#0F9D76] hover:bg-[#E6F7F1]/50 dark:hover:bg-emerald-950/40 cursor-pointer'
              }`}
            >
              {selected && (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{slot}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
