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
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg inline-flex items-center justify-center shrink-0 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
              canGoPrev
                ? 'bg-[#F1F5F4] dark:bg-[#1A2226] text-[#1E293B] dark:text-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.05)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.3)] hover:bg-[#E6F7F1] dark:hover:bg-[#222C31] cursor-pointer'
                : 'bg-slate-100/70 dark:bg-[#151C20] text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-60'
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
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg inline-flex items-center justify-center bg-[#F1F5F4] dark:bg-[#1A2226] text-[#1E293B] dark:text-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.05)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.3)] hover:bg-[#E6F7F1] dark:hover:bg-[#222C31] shrink-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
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
            className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg bg-[#F1F5F4] dark:bg-[#1A2226] hover:bg-[#E6F7F1] dark:hover:bg-[#222C31] shadow-[0_2px_8px_rgba(15,23,42,0.05)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.3)] text-[11px] sm:text-xs font-semibold text-[#1E293B] dark:text-slate-200 inline-flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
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
                className={`h-[52px] sm:h-12 px-1 rounded-xl flex flex-col items-center justify-center transition-all tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                  isPast
                    ? 'bg-slate-100/60 dark:bg-[#151C20]/60 text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-45'
                    : isSelected
                      ? 'bg-emerald-600 text-white shadow-[0_4px_16px_rgba(5,150,105,0.3)] cursor-pointer'
                      : isToday
                        ? 'bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-300 shadow-[0_2px_10px_rgba(5,150,105,0.12)] hover:bg-[#D5F2E7] dark:hover:bg-emerald-900/60 cursor-pointer'
                        : 'bg-[#F4F7F6] dark:bg-[#1A2226] text-[#1E293B] dark:text-slate-100 hover:bg-[#E8F3EE] dark:hover:bg-[#222C31] shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] cursor-pointer'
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
                  className={`h-10 sm:h-11 rounded-xl flex flex-col items-center justify-center transition-all tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                    !cell.isCurrentMonth
                      ? 'text-slate-300 dark:text-slate-700 opacity-30 cursor-not-allowed'
                      : isPast
                        ? 'text-slate-400 dark:text-slate-600 opacity-40 cursor-not-allowed'
                        : isSelected
                          ? 'bg-emerald-600 text-white shadow-[0_4px_16px_rgba(5,150,105,0.3)] font-bold cursor-pointer'
                          : isToday
                            ? 'bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-300 shadow-[0_2px_10px_rgba(5,150,105,0.12)] font-bold hover:bg-[#D5F2E7] dark:hover:bg-emerald-900/60 cursor-pointer'
                            : 'bg-[#F4F7F6] dark:bg-[#1A2226] text-[#1E293B] dark:text-slate-100 hover:bg-[#E8F3EE] dark:hover:bg-[#222C31] shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] cursor-pointer'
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
