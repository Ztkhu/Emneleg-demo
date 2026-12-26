import { Check } from 'lucide-react';
import { TIME_SLOTS } from '../data/clinicData';

interface TimeSlotChipGridProps {
  selectedTimes: string[];
  onToggleTime: (slot: string) => void;
  isSlotBooked: (slot: string) => boolean;
  timeSlots?: string[];
  isDayClosed?: boolean;
}

export function TimeSlotChipGrid({
  selectedTimes,
  onToggleTime,
  isSlotBooked,
  timeSlots = TIME_SLOTS,
  isDayClosed = false,
}: TimeSlotChipGridProps) {
  if (isDayClosed) {
    return (
      <div className="rounded-xl bg-rose-50/90 dark:bg-rose-950/35 shadow-[0_2px_10px_rgba(225,29,72,0.08)] p-4 text-center">
        <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
          Энэ өдөр эмнэлэг амарна
        </p>
        <p className="text-xs text-rose-600/80 dark:text-rose-300/80 mt-1">
          Өөр ажлын өдөр сонгож цаг захиална уу.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 sm:gap-2">
      {timeSlots.map((slot) => {
        const booked = isSlotBooked(slot);
        const selected = !booked && selectedTimes.includes(slot);

        return (
          <button
            key={slot}
            type="button"
            disabled={booked}
            aria-pressed={selected}
            onClick={() => onToggleTime(slot)}
            className={`h-9 px-2 rounded-lg font-sans text-xs sm:text-[13px] font-medium tracking-tight tabular-nums inline-flex items-center justify-center gap-1 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
              booked
                ? 'bg-slate-100/80 dark:bg-[#151C20]/80 text-slate-400 dark:text-slate-500 line-through cursor-not-allowed opacity-55'
                : selected
                  ? 'bg-emerald-600 text-white font-semibold shadow-[0_4px_16px_rgba(5,150,105,0.3)] cursor-pointer'
                  : 'bg-[#F4F7F6] dark:bg-[#1A2226] text-[#1E293B] dark:text-slate-100 shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] hover:bg-[#E6F7F1] dark:hover:bg-[#222C31] hover:shadow-[0_3px_10px_rgba(15,23,42,0.08)] cursor-pointer'
            }`}
          >
            {selected && (
              <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
            )}
            <span>{slot}</span>
          </button>
        );
      })}
    </div>
  );
}
