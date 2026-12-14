import {
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Download,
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
  isInstalled,
  onSelectPage,
  onOpenBooking,
  onOpenInstallModal,
}: MobileBottomBarProps) {
  const isScheduleActive = activePage === 'schedule';
  const isAddressActive = activePage === 'address';
  const isBookingsActive = activePage === 'bookings';

  return (
    <nav
      aria-label="Гар утасны шуурхай цэс"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/94 dark:bg-[#111C18]/95 backdrop-blur-lg border-t border-slate-900/8 dark:border-white/10 shadow-[0_-6px_24px_rgba(15,23,42,0.1)] dark:shadow-[0_-6px_28px_rgba(0,0,0,0.45)] pb-[max(0.35rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-4 gap-1.5 px-2.5 pt-1.5">
        <button
          type="button"
          onClick={() => onSelectPage('schedule')}
          className={`min-h-[44px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
            isScheduleActive
              ? 'text-[#0F9D76] dark:text-emerald-400 bg-[#E6F7F1]/70 dark:bg-[#0F9D76]/15'
              : 'text-slate-600 dark:text-slate-300 active:bg-slate-100 dark:active:bg-[#192823]'
          }`}
        >
          <CalendarDays className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">Хуваарь</span>
        </button>

        <button
          type="button"
          onClick={onOpenBooking}
          className="min-h-[44px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.4)] transition-all cursor-pointer"
        >
          <CalendarPlus className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">Цаг авах</span>
        </button>

        {!isInstalled ? (
          <button
            type="button"
            onClick={onOpenInstallModal}
            className="min-h-[44px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1]/55 dark:bg-[#0F9D76]/10 active:bg-[#E6F7F1] transition-colors cursor-pointer"
          >
            <Download className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span className="truncate max-w-full">Суулгах</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelectPage('bookings')}
            className={`min-h-[44px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
              isBookingsActive
                ? 'text-[#0F9D76] dark:text-emerald-400 bg-[#E6F7F1]/70 dark:bg-[#0F9D76]/15'
                : 'text-slate-600 dark:text-slate-300 active:bg-slate-100 dark:active:bg-[#192823]'
            }`}
          >
            <CalendarCheck className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span className="truncate max-w-full">Захиалга</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onSelectPage('address')}
          className={`min-h-[44px] px-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
            isAddressActive
              ? 'text-[#0F9D76] dark:text-emerald-400 bg-[#E6F7F1]/70 dark:bg-[#0F9D76]/15'
              : 'text-slate-600 dark:text-slate-300 active:bg-slate-100 dark:active:bg-[#192823]'
          }`}
        >
          <MapPin className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">Хаяг</span>
        </button>
      </div>
    </nav>
  );
}
