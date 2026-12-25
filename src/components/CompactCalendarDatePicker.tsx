import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import {
  addDaysToDateStr,
  getMonthCalendarCells,
  getMonthTitleMn,
  getWeekDaysMondayFirst,
  parseLocalDate,
  toLocalDateString,
  WEEKDAYS_MONDAY_FIRST,
} from '../utils/dateUtils';

interface CompactCalendarDatePickerProps {
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  getOpenCountForDay: (dateStr: string) => number;
  defaultExpanded?: boolean;
}

export function CompactCalendarDatePicker({
  selectedDate,
  onSelectDate,
  getOpenCountForDay,
  defaultExpanded = false,
}: CompactCalendarDatePickerProps) {
  const todayStr = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return toLocalDateString(t);
  }, []);

  const todayDate = useMemo(() => parseLocalDate(todayStr), [todayStr]);

  const [isMonthExpanded, setIsMonthExpanded] = useState(defaultExpanded);
  const [anchorDateStr, setAnchorDateStr] = useState<string>(
    selectedDate || todayStr
  );

  useEffect(() => {
    if (selectedDate) {
      setAnchorDateStr(selectedDate);
    }
  }, [selectedDate]);

  const anchorDate = useMemo(
    () => parseLocalDate(anchorDateStr),
    [anchorDateStr]
  );

  const viewYear = anchorDate.getFullYear();
  const viewMonth = anchorDate.getMonth();

  const weekCells = useMemo(
    () => getWeekDaysMondayFirst(anchorDateStr),
    [anchorDateStr]
  );

  const monthCells = useMemo(
    () => getMonthCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const canGoPrev = useMemo(() => {
    if (isMonthExpanded) {
      return (
        viewYear > todayDate.getFullYear() ||
        (viewYear === todayDate.getFullYear() &&
          viewMonth > todayDate.getMonth())
      );
    }
    const lastDayOfPrevWeek = addDaysToDateStr(weekCells[0].dateStr, -1);
    return lastDayOfPrevWeek >= todayStr;
  }, [isMonthExpanded, viewYear, viewMonth, todayDate, weekCells, todayStr]);

  const handlePrev = () => {
    if (!canGoPrev) return;
    if (isMonthExpanded) {
      const prevMonth = new Date(viewYear, viewMonth - 1, 1);
      if (
        prevMonth.getFullYear() === todayDate.getFullYear() &&
        prevMonth.getMonth() === todayDate.getMonth()
      ) {
        setAnchorDateStr(todayStr);
      } else {
        setAnchorDateStr(toLocalDateString(prevMonth));
      }
      return;
    }
    const prevAnchor = addDaysToDateStr(anchorDateStr, -7);
    setAnchorDateStr(prevAnchor < todayStr ? todayStr : prevAnchor);
  };

  const handleNext = () => {
    if (isMonthExpanded) {
      const nextMonth = new Date(viewYear, viewMonth + 1, 1);
      setAnchorDateStr(toLocalDateString(nextMonth));
      return;
    }
    setAnchorDateStr(addDaysToDateStr(anchorDateStr, 7));
  };

  const handleJumpToday = () => {
    setAnchorDateStr(todayStr);
    onSelectDate(todayStr);
  };

  const showTodayJump =
    selectedDate !== todayStr ||
    (isMonthExpanded &&
      (viewYear !== todayDate.getFullYear() ||
        viewMonth !== todayDate.getMonth())) ||
    (!isMonthExpanded && !weekCells.some((c) => c.dateStr === todayStr));

  return (
    <div className="space-y-3">
      {/* Month Bar + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-2 w-full min-w-0">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canGoPrev}
            aria-label="Өмнөх хугацаа"
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg inline-flex items-center justify-center border border-slate-200/90 dark:border-[#2A3F38] shrink-0 transition-colors ${
              canGoPrev
                ? 'bg-white dark:bg-[#172520] text-[#1E293B] dark:text-slate-100 hover:border-[#0F9D76] cursor-pointer'
                : 'bg-slate-50 dark:bg-[#111A17] text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-60'
            }`}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <span className="px-1 sm:px-2 font-display font-bold text-xs sm:text-sm text-[#1E293B] dark:text-white whitespace-nowrap tabular-nums">
            {getMonthTitleMn(viewYear, viewMonth)}
          </span>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Дараах хугацаа"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg inline-flex items-center justify-center border border-slate-200/90 dark:border-[#2A3F38] bg-white dark:bg-[#172520] text-[#1E293B] dark:text-slate-100 hover:border-[#0F9D76] shrink-0 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {showTodayJump && (
            <button
              type="button"
              onClick={handleJumpToday}
              className="h-8 sm:h-9 px-2 text-[11px] sm:text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400 hover:bg-[#E6F7F1] dark:hover:bg-emerald-950/50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Өнөөдөр
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsMonthExpanded((prev) => !prev)}
            aria-expanded={isMonthExpanded}
            className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-lg border border-slate-200/90 dark:border-[#2A3F38] bg-white dark:bg-[#172520] hover:border-[#0F9D76] text-[11px] sm:text-xs font-semibold text-[#1E293B] dark:text-slate-200 inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
          >
            <CalendarDays
              className="w-3.5 h-3.5 text-[#0F9D76] dark:text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span>{isMonthExpanded ? '7 хоног' : 'Сар'}</span>
            {isMonthExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsed Mode: Horizontal 7-Day Week Strip */}
      {!isMonthExpanded ? (
        <div
          role="listbox"
          aria-label="Долоо хоногийн өдөр сонгох"
          className="grid grid-cols-7 gap-1 sm:gap-1.5"
        >
          {weekCells.map((cell) => {
            const isPast = cell.dateStr < todayStr;
            const isSelected = cell.dateStr === selectedDate;
            const isToday = cell.dateStr === todayStr;
            const openCount = isPast ? 0 : getOpenCountForDay(cell.dateStr);
            const hasSlots = !isPast && openCount > 0;

            return (
              <button
                key={cell.dateStr}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={isPast}
                onClick={() => onSelectDate(cell.dateStr)}
                className={`h-[52px] sm:h-12 px-1 rounded-xl flex flex-col items-center justify-center transition-all tabular-nums ${
                  isPast
                    ? 'bg-slate-50/70 dark:bg-[#111B17] text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-45'
                    : isSelected
                      ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.38)] cursor-pointer'
                      : isToday
                        ? 'bg-[#E6F7F1]/75 dark:bg-emerald-950/40 text-[#0B7D5D] dark:text-emerald-300 ring-1 ring-[#0F9D76]/45 hover:bg-[#E6F7F1] dark:hover:bg-emerald-950/60 cursor-pointer'
                        : 'bg-white dark:bg-[#172520] text-[#1E293B] dark:text-slate-100 ring-1 ring-slate-200/80 dark:ring-[#283C35] hover:ring-[#0F9D76]/60 cursor-pointer'
                }`}
              >
                <span
                  className={`text-[10px] font-semibold leading-none ${
                    isSelected
                      ? 'text-emerald-50'
                      : isPast
                        ? 'text-slate-400 dark:text-slate-600'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {cell.weekdayShort}
                </span>
                <span className="mt-1 text-sm font-display font-bold leading-none">
                  {cell.dayNum}
                </span>
                <span
                  className={`mt-1 w-1.5 h-1.5 rounded-full ${
                    hasSlots
                      ? isSelected
                        ? 'bg-white/95'
                        : 'bg-[#0F9D76] dark:bg-emerald-400'
                      : 'bg-transparent'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      ) : (
        /* Expanded Mode: Compact Monthly Calendar Grid */
        <div className="space-y-1.5">
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS_MONDAY_FIRST.map((dayLabel) => (
              <div
                key={dayLabel}
                className="py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400"
              >
                {dayLabel}
              </div>
            ))}
          </div>

          <div
            role="grid"
            aria-label="Сарын хуанли"
            className="grid grid-cols-7 gap-1"
          >
            {monthCells.map((cell) => {
              const isPast = cell.dateStr < todayStr;
              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === todayStr;
              const isDisabled = isPast || !cell.isCurrentMonth;
              const openCount = isDisabled
                ? 0
                : getOpenCountForDay(cell.dateStr);

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  disabled={isDisabled}
                  aria-selected={isSelected}
                  onClick={() => onSelectDate(cell.dateStr)}
                  className={`h-10 sm:h-11 rounded-xl flex flex-col items-center justify-center transition-all tabular-nums ${
                    !cell.isCurrentMonth
                      ? 'text-slate-300 dark:text-slate-700 opacity-30 cursor-not-allowed'
                      : isPast
                        ? 'text-slate-400 dark:text-slate-600 opacity-40 cursor-not-allowed'
                        : isSelected
                          ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.38)] font-bold cursor-pointer'
                          : isToday
                            ? 'bg-[#E6F7F1]/80 dark:bg-emerald-950/45 text-[#0B7D5D] dark:text-emerald-300 ring-1 ring-[#0F9D76]/45 font-bold hover:bg-[#E6F7F1] cursor-pointer'
                            : 'bg-white dark:bg-[#172520] text-[#1E293B] dark:text-slate-100 ring-1 ring-slate-200/75 dark:ring-[#263A33] hover:ring-[#0F9D76]/60 cursor-pointer'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold leading-none">
                    {cell.dayNum}
                  </span>
                  <span
                    className={`mt-1 w-1 h-1 rounded-full ${
                      openCount > 0
                        ? isSelected
                          ? 'bg-white'
                          : 'bg-[#0F9D76] dark:bg-emerald-400'
                        : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
