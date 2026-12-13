import {
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Download,
  MapPin,
} from 'lucide-react';
import { PatientPage, ViewMode } from '../types';

interface MobileBottomBarProps {
  viewMode: ViewMode;
  activePage: PatientPage;
  isInstalled: boolean;
  onSelectPage: (page: PatientPage) => void;
  onOpenBooking: () => void;
  onOpenInstallModal: () => void;
}

export function MobileBottomBar({
  viewMode,
  activePage,
  isInstalled,
  onSelectPage,
  onOpenBooking,
  onOpenInstallModal,
}: MobileBottomBarProps) {
  const isScheduleActive = viewMode === 'patient' && activePage === 'schedule';
  const isAddressActive = viewMode === 'patient' && activePage === 'address';
  const isBookingsActive = viewMode === 'patient' && activePage === 'bookings';

  return (
    <nav
      aria-label="Гар утасны шуурхай цэс"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/94 dark:bg-[#111C18]/95 backdrop-blur-lg border-t border-slate-900/8 dark:border-white/10 shadow-[0_-6px_24px_rgba(15,23,42,0.1)] dark:shadow-[0_-6px_28px_rgba(0,0,0,0.45)] pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
        <button
          type="button"
          onClick={() => onSelectPage('schedule')}
          className={`min-h-[50px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            isScheduleActive
              ? 'text-[#0F9D76] dark:text-emerald-400 bg-[#E6F7F1]/70 dark:bg-[#0F9D76]/15'
              : 'text-slate-600 dark:text-slate-300 active:bg-slate-100 dark:active:bg-[#192823]'
          }`}
        >
          <CalendarDays className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">Хуваарь</span>
        </button>

        <button
          type="button"
          onClick={onOpenBooking}
          className="min-h-[50px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold text-white bg-[#0F9D76] hover:bg-[#0B7D5D] shadow-md shadow-[#0F9D76]/30 transition-colors cursor-pointer"
        >
          <CalendarPlus className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">Цаг авах</span>
        </button>

        {!isInstalled ? (
          <button
            type="button"
            onClick={onOpenInstallModal}
            className="min-h-[50px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1]/55 dark:bg-[#0F9D76]/10 active:bg-[#E6F7F1] transition-colors cursor-pointer"
          >
            <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-full">Апп суулгах</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSelectPage('bookings')}
            className={`min-h-[50px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              isBookingsActive
                ? 'text-[#0F9D76] dark:text-emerald-400 bg-[#E6F7F1]/70 dark:bg-[#0F9D76]/15'
                : 'text-slate-600 dark:text-slate-300 active:bg-slate-100 dark:active:bg-[#192823]'
            }`}
          >
            <CalendarCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-full">Захиалга</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onSelectPage('address')}
          className={`min-h-[50px] px-1 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            isAddressActive
              ? 'text-[#0F9D76] dark:text-emerald-400 bg-[#E6F7F1]/70 dark:bg-[#0F9D76]/15'
              : 'text-slate-600 dark:text-slate-300 active:bg-slate-100 dark:active:bg-[#192823]'
          }`}
        >
          <MapPin className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">Холбогдох</span>
        </button>
      </div>
    </nav>
  );
}
