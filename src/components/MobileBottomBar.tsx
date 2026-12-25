import {
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Home,
  MapPin,
} from 'lucide-react';
import { PatientPage } from '../types';

interface MobileBottomBarProps {
  activePage: PatientPage;
  isInstalled: boolean;
  onSelectPage: (page: PatientPage) => void;
  onOpenBooking: () => void;
  onOpenInstallModal: () => void;
}

export function MobileBottomBar({
  activePage,
  onSelectPage,
  onOpenBooking,
}: MobileBottomBarProps) {
  const isHomeActive = activePage === 'home';
  const isScheduleActive = activePage === 'schedule';
  const isBookingsActive = activePage === 'bookings';
  const isAddressActive = activePage === 'address';

  const navItemClass = (active: boolean) =>
    `min-h-[48px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] tracking-tight transition-colors cursor-pointer ${
      active
        ? 'font-semibold text-[#0B7D5D] dark:text-emerald-400'
        : 'font-medium text-slate-400 dark:text-slate-500 active:text-slate-600 dark:active:text-slate-300'
    }`;

  return (
    <nav
      aria-label="Гар утасны шуурхай цэс"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/96 dark:bg-[#111C18]/96 backdrop-blur-lg border-t border-slate-900/6 dark:border-white/8 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.4)] pb-[max(0.35rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-5 px-1.5 pt-1">
        <button
          type="button"
          onClick={() => onSelectPage('home')}
          className={navItemClass(isHomeActive)}
        >
          <Home
            className="w-[20px] h-[20px] shrink-0"
            strokeWidth={isHomeActive ? 2.1 : 1.7}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">Нүүр</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectPage('schedule')}
          className={navItemClass(isScheduleActive)}
        >
          <CalendarDays
            className="w-[20px] h-[20px] shrink-0"
            strokeWidth={isScheduleActive ? 2.1 : 1.7}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">Хуваарь</span>
        </button>

        <button
          type="button"
          onClick={onOpenBooking}
          className="min-h-[48px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-semibold tracking-tight text-[#0B7D5D] dark:text-emerald-400 active:opacity-80 transition-opacity cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white inline-flex items-center justify-center shadow-[0_3px_10px_rgba(15,157,118,0.34)]">
            <CalendarPlus
              className="w-[15px] h-[15px] shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
          </span>
          <span className="whitespace-nowrap leading-none">Цаг авах</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectPage('bookings')}
          className={navItemClass(isBookingsActive)}
        >
          <CalendarCheck
            className="w-[20px] h-[20px] shrink-0"
            strokeWidth={isBookingsActive ? 2.1 : 1.7}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">Захиалга</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectPage('address')}
          className={navItemClass(isAddressActive)}
        >
          <MapPin
            className="w-[20px] h-[20px] shrink-0"
            strokeWidth={isAddressActive ? 2.1 : 1.7}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">Хаяг</span>
        </button>
      </div>
    </nav>
  );
}
