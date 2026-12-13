export interface DayOption {
  dateStr: string;
  dayNum: string;
  monthLabel: string;
  weekdayShort: string;
  weekdayFull: string;
  relativeLabel: string | null;
  weekdayIndex: number;
}

const WEEKDAYS_SHORT = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];
const WEEKDAYS_FULL = [
  'Ням',
  'Даваа',
  'Мягмар',
  'Лхагва',
  'Пүрэв',
  'Баасан',
  'Бямба',
];
const MONTHS_MN = [
  '1-р сар',
  '2-р сар',
  '3-р сар',
  '4-р сар',
  '5-р сар',
  '6-р сар',
  '7-р сар',
  '8-р сар',
  '9-р сар',
  '10-р сар',
  '11-р сар',
  '12-р сар',
];

export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getUpcomingDays(count = 7): DayOption[] {
  const days: DayOption[] = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);

  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const weekdayIndex = d.getDay();
    days.push({
      dateStr: toLocalDateString(d),
      dayNum: String(d.getDate()),
      monthLabel: MONTHS_MN[d.getMonth()],
      weekdayShort: WEEKDAYS_SHORT[weekdayIndex],
      weekdayFull: WEEKDAYS_FULL[weekdayIndex],
      relativeLabel: i === 0 ? 'Өнөөдөр' : i === 1 ? 'Маргааш' : null,
      weekdayIndex,
    });
  }
  return days;
}

export function formatMongolianDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  const todayStr = toLocalDateString(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = toLocalDateString(tomorrow);

  const weekday = WEEKDAYS_FULL[dateObj.getDay()];
  const baseText = `${y}.${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')} (${weekday})`;
  if (dateStr === todayStr) return `Өнөөдөр · ${baseText}`;
  if (dateStr === tomorrowStr) return `Маргааш · ${baseText}`;
  return baseText;
}

export function formatCompactSelectedDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  const weekday = WEEKDAYS_FULL[dateObj.getDay()];
  return `${y}.${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')} (${weekday})`;
}

export const WEEKDAYS_MONDAY_FIRST = ['Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя', 'Ня'];

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) {
    const fallback = new Date();
    fallback.setHours(0, 0, 0, 0);
    return fallback;
  }
  const dt = new Date(y, m - 1, d);
  dt.setHours(0, 0, 0, 0);
  return dt;
}

export function addDaysToDateStr(dateStr: string, deltaDays: number): string {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateString(dt);
}

export function getMonthTitleMn(year: number, monthIndex: number): string {
  return `${year} оны ${MONTHS_MN[monthIndex] ?? `${monthIndex + 1}-р сар`}`;
}

export interface CalendarDayCell {
  dateStr: string;
  dayNum: number;
  weekdayShort: string;
  isCurrentMonth: boolean;
}

export function getWeekDaysMondayFirst(anchorDateStr: string): CalendarDayCell[] {
  const anchor = parseLocalDate(anchorDateStr);
  const jsDay = anchor.getDay(); // 0=Sun..6=Sat
  const offsetFromMonday = jsDay === 0 ? 6 : jsDay - 1;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() - offsetFromMonday);

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + i);
    cells.push({
      dateStr: toLocalDateString(dt),
      dayNum: dt.getDate(),
      weekdayShort: WEEKDAYS_MONDAY_FIRST[i],
      isCurrentMonth: dt.getMonth() === anchor.getMonth(),
    });
  }
  return cells;
}

export function getMonthCalendarCells(
  year: number,
  monthIndex: number
): CalendarDayCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const firstJsDay = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const leadingEmpty = firstJsDay === 0 ? 6 : firstJsDay - 1;

  const gridStart = new Date(year, monthIndex, 1 - leadingEmpty);
  const lastOfMonth = new Date(year, monthIndex + 1, 0);
  const totalDaysInView = leadingEmpty + lastOfMonth.getDate();
  const totalCells = Math.ceil(totalDaysInView / 7) * 7;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dt = new Date(gridStart);
    dt.setDate(gridStart.getDate() + i);
    const weekdayIdx = i % 7;
    cells.push({
      dateStr: toLocalDateString(dt),
      dayNum: dt.getDate(),
      weekdayShort: WEEKDAYS_MONDAY_FIRST[weekdayIdx],
      isCurrentMonth: dt.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function formatMnt(amount: number): string {
  return `${amount.toLocaleString('en-US')}₮`;
}

export function formatPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 8) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return raw;
}
