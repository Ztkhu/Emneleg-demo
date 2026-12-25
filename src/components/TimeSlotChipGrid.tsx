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
      <div className="rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/75 dark:bg-rose-950/30 p-4 text-center">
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
            className={`h-9 px-2 rounded-lg font-sans text-xs sm:text-[13px] font-medium tracking-tight tabular-nums inline-flex items-center justify-center gap-1 transition-all ${
              booked
                ? 'bg-slate-100 dark:bg-[#15201C] text-slate-400 dark:text-slate-500 border border-slate-200/70 dark:border-white/5 line-through cursor-not-allowed opacity-50'
                : selected
                  ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] border border-[#14B88A]/80 text-white font-semibold shadow-[0_2px_8px_rgba(15,157,118,0.34)] cursor-pointer'
                  : 'bg-white dark:bg-[#172520] border border-slate-200 dark:border-[#2A3F38] text-[#1E293B] dark:text-slate-100 hover:border-[#0F9D76] hover:bg-[#E6F7F1]/50 dark:hover:bg-emerald-950/40 cursor-pointer'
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
