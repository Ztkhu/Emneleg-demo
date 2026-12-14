import { PatientPage } from '../types';
import { GlideIn } from './MotionPrimitives';

interface FooterProps {
  onSelectPage: (page: PatientPage) => void;
  onOpenBooking: () => void;
  onOpenAdmin?: () => void;
}

export function Footer({
  onSelectPage,
  onOpenBooking,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="bg-white/88 dark:bg-[#111C18]/90 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.05)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.3)] py-5 sm:py-10 mt-4 sm:mt-8 transition-colors">
      <GlideIn
        trigger="scroll"
        duration={1.05}
        yOffset={28}
        className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6"
      >
        <div>
          <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-slate-100">
            Таны эмнэлэг
          </p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1">
            <span className="sm:hidden">Энхтайваны өргөн чөлөө 24 · </span>
            <span className="hidden sm:inline">
              Сүхбаатар дүүрэг, 1-р хороо, Энхтайваны өргөн чөлөө 24 ·{' '}
            </span>
            Утас: <span className="tabular-nums">7700-2026</span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 mt-1.5 sm:mt-2">
            <span>
              © {new Date().getFullYear()} Таны эмнэлэг.
              <span className="hidden sm:inline"> Бүх эрх хуулиар хамгаалагдсан.</span>
            </span>
            {onOpenAdmin && (
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenAdmin();
                }}
                className="text-slate-400/80 dark:text-slate-500/80 hover:text-[#0F9D76] dark:hover:text-emerald-400 transition-colors"
              >
                · Ажилтан
              </a>
            )}
          </div>
        </div>

        <div className="hidden sm:flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => onSelectPage('home')}
            className="hover:text-[#0F9D76] dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Нүүр
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('services')}
            className="hover:text-[#0F9D76] dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Үйлчилгээ
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('doctors')}
            className="hover:text-[#0F9D76] dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Эмч нар
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('schedule')}
            className="hover:text-[#0F9D76] dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Цагийн хуваарь
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('bookings')}
            className="hover:text-[#0F9D76] dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Миний захиалга
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('address')}
            className="hover:text-[#0F9D76] dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            Хаяг
          </button>
          <button
            type="button"
            onClick={onOpenBooking}
            className="font-semibold text-[#0F9D76] dark:text-emerald-400 hover:text-[#0B7D5D] dark:hover:text-emerald-300 transition-colors cursor-pointer"
          >
            Онлайн цаг захиалах
          </button>
        </div>
      </GlideIn>
    </footer>
  );
}
