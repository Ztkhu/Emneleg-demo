import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Download,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react';
import { AuthUser, PatientPage } from '../types';
import { formatPhoneDisplay } from '../utils/dateUtils';
import { ThemeSwitch } from './ThemeSwitch';

interface HeaderProps {
  activePage: PatientPage;
  isDark: boolean;
  isInstalled: boolean;
  currentUser: AuthUser | null;
  unreadNotificationCount: number;
  transparentOverHero?: boolean;
  onToggleDark: () => void;
  onSelectPage: (page: PatientPage) => void;
  onOpenBooking: () => void;
  onOpenInstallModal: () => void;
  onOpenAuthModal: () => void;
  onOpenNotifications: () => void;
  onSignOut: () => void;
}

export function Header({
  activePage,
  isDark,
  isInstalled,
  currentUser,
  unreadNotificationCount,
  transparentOverHero = false,
  onToggleDark,
  onSelectPage,
  onOpenBooking,
  onOpenInstallModal,
  onOpenAuthModal,
  onOpenNotifications,
  onSignOut,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [userMenuOpen]);

  const navItems: Array<{ id: PatientPage; label: string }> = [
    { id: 'services', label: 'Үйлчилгээ' },
    { id: 'doctors', label: 'Эмч нар' },
    { id: 'schedule', label: 'Цагийн хуваарь' },
    { id: 'bookings', label: 'Миний захиалга' },
    { id: 'address', label: 'Хаяг' },
  ];

  const mobileDrawerItems: Array<{
    id: PatientPage;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: 'Нүүр хуудас', icon: Home },
    { id: 'services', label: 'Үйлчилгээ & Үнэ', icon: Stethoscope },
    { id: 'doctors', label: 'Эмч нарын баг', icon: UserRound },
    { id: 'schedule', label: 'Цагийн хуваарь', icon: CalendarDays },
    { id: 'bookings', label: 'Миний захиалга', icon: CalendarCheck },
    { id: 'address', label: 'Хаяг ба Байршил', icon: MapPin },
  ];

  const handleMobileNav = (page: PatientPage) => {
    setMobileMenuOpen(false);
    onSelectPage(page);
  };

  const isHeroOverlay = transparentOverHero && !mobileMenuOpen;
  const headerPositionClass = transparentOverHero
    ? 'fixed top-0 inset-x-0 z-30'
    : 'fixed top-0 inset-x-0 z-40';
  const headerSurfaceClass = isHeroOverlay
    ? isScrolled
      ? 'bg-[#F6F8F7]/84 dark:bg-[#090C10]/85 backdrop-blur-xl border-b border-slate-900/10 dark:border-white/10 shadow-[0_6px_22px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.35)]'
      : 'bg-gradient-to-b from-[#F6F8F7]/82 via-[#F6F8F7]/30 to-transparent dark:from-black/60 dark:via-black/20 dark:to-transparent border-b border-transparent'
    : 'bg-[#F6F8F7]/88 dark:bg-[#090C10]/88 backdrop-blur-xl border-b border-slate-900/10 dark:border-white/10 shadow-[0_4px_18px_-12px_rgba(15,23,42,0.08)] dark:shadow-black/30';

  return (
    <header
      className={`${headerPositionClass} ${headerSurfaceClass} transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
    >
      <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleMobileNav('home');
          }}
          className="inline-flex items-center gap-1.5 sm:gap-2.5 text-sm sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] dark:focus-visible:ring-emerald-400 rounded-lg text-[var(--text-primary)] transition-colors"
        >
          <span
            className="w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors bg-[#0F766E]/10 dark:bg-emerald-400/18 border border-[#0F766E]/18 dark:border-emerald-300/30 text-[#0F766E] dark:text-emerald-300 backdrop-blur-md"
            aria-hidden="true"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6.5 2.5C6.5 1.94772 6.94772 1.5 7.5 1.5H8.5C9.05228 1.5 9.5 1.94772 9.5 2.5V6.5H13.5C14.0523 6.5 14.5 6.94772 14.5 7.5V8.5C14.5 9.05228 14.0523 9.5 13.5 9.5H9.5V13.5C9.5 14.0523 9.05228 14.5 8.5 14.5H7.5C6.94772 14.5 6.5 14.0523 6.5 13.5V9.5H2.5C1.94772 9.5 1.5 9.05228 1.5 8.5V7.5C1.5 6.94772 1.94772 6.5 2.5 6.5H6.5V2.5Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span>Таны эмнэлэг</span>
        </a>

        {/* Zone 2: Desktop Single-line Text Navigation Links */}
        <nav
          aria-label="Үндсэн цэс"
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-[var(--text-secondary)] transition-colors"
        >
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectPage(item.id)}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                  isActive
                    ? 'text-[#0F766E] dark:text-emerald-300 font-semibold underline underline-offset-8 decoration-2'
                    : 'hover:text-[#0F172A] dark:hover:text-white hover:underline underline-offset-8'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions (Minimal on mobile, full on desktop) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isInstalled && (
            <button
              type="button"
              onClick={onOpenInstallModal}
              className="hidden sm:inline-flex lg:hidden xl:inline-flex items-center justify-center gap-1.5 h-10 px-3 text-xs font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer bg-white/85 dark:bg-white/10 hover:bg-[#0F766E]/10 dark:hover:bg-white/16 text-[#0F766E] dark:text-white ring-1 ring-slate-900/10 dark:ring-white/20 backdrop-blur-md"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Апп суулгах</span>
            </button>
          )}

          {/* Notification Bell with Unread Count Badge */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={
              unreadNotificationCount > 0
                ? `Мэдэгдэл (${unreadNotificationCount} шинэ)`
                : 'Мэдэгдэл ба урамшуулал'
            }
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl transition-all shrink-0 cursor-pointer bg-white/85 dark:bg-white/10 hover:bg-white dark:hover:bg-white/16 text-[#0F172A] dark:text-white ring-1 ring-slate-900/10 dark:ring-white/20 backdrop-blur-md"
          >
            <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none inline-flex items-center justify-center shadow-sm ring-2 ring-[#F6F8F7] dark:ring-[#090C10] tabular-nums">
                {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Custom Rounded Sliding Theme Switch (Emerald Healthcare Palette) */}
          <ThemeSwitch isDark={isDark} onToggleDark={onToggleDark} />

          {/* User Profile Menu (when signed in) */}
          {currentUser && (
            <div ref={userMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-label="Хэрэглэгчийн цэс"
                className="inline-flex items-center gap-1.5 h-10 px-2 sm:px-3 rounded-xl bg-white/95 dark:bg-[#172520]/95 text-[#1E293B] dark:text-slate-100 shadow-sm shadow-slate-900/8 dark:shadow-black/30 ring-1 ring-[#0F9D76]/35 dark:ring-emerald-400/25 hover:bg-[#E6F7F1]/50 dark:hover:bg-[#1E312B] transition-all cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white text-xs font-bold inline-flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(15,157,118,0.38)]">
                  {currentUser.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline text-xs font-semibold max-w-[96px] truncate">
                  {currentUser.name}
                </span>
                <ChevronDown
                  className="w-3.5 h-3.5 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 sm:w-64 rounded-2xl bg-white dark:bg-[#131F1B] shadow-xl shadow-slate-950/15 dark:shadow-black/60 ring-1 ring-slate-900/8 dark:ring-white/10 p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-[#22342E]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1E293B] dark:text-white break-words leading-snug">
                        {currentUser.name}
                      </p>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#E6F7F1] dark:bg-emerald-950/70 text-[#0B7D5D] dark:text-emerald-300 shrink-0">
                        {currentUser.provider === 'gmail' ? 'Gmail' : 'Утас'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 break-all mt-0.5 tabular-nums leading-snug">
                      {currentUser.email ??
                        (currentUser.phone
                          ? `+976 ${formatPhoneDisplay(currentUser.phone)}`
                          : '')}
                    </p>
                  </div>

                  <div className="pt-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onSelectPage('bookings');
                      }}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-100 hover:bg-[#E6F7F1]/70 dark:hover:bg-[#1A2A24] transition-colors cursor-pointer"
                    >
                      <CalendarCheck
                        className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Миний захиалгууд</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Гарах</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onOpenBooking}
            className="hidden sm:inline-flex items-center justify-center h-10 px-4 text-sm font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.4)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.5)] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111C18] focus-visible:ring-[#14B88A]"
          >
            Цаг захиалах
          </button>

          {/* Clean Mobile/Tablet Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Цэс хаах' : 'Цэс нээх'}
            className="lg:hidden inline-flex items-center justify-center gap-1.5 h-10 w-10 sm:w-auto sm:px-3 text-xs font-semibold rounded-xl cursor-pointer shrink-0 transition-all bg-white/85 dark:bg-white/10 hover:bg-white dark:hover:bg-white/16 text-[#0F172A] dark:text-white ring-1 ring-slate-900/10 dark:ring-white/20 backdrop-blur-md"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline lg:hidden">Цэс</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Slide-Down Navigation Sheet */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200/80 dark:border-[#22342E] bg-white/98 dark:bg-[#111C18]/98 backdrop-blur-lg shadow-xl">
          <div className="max-w-[1200px] mx-auto px-4 py-3.5 space-y-3">
            {/* User Account Card inside Mobile Menu */}
            {currentUser ? (
              <div className="p-3 rounded-2xl bg-[#F4F7F5] dark:bg-[#0E1714] border border-slate-200/70 dark:border-[#243630] flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white text-sm font-bold inline-flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(15,157,118,0.38)]">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1E293B] dark:text-white break-words leading-snug">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 break-all tabular-nums leading-snug">
                      {currentUser.email ??
                        (currentUser.phone
                          ? `+976 ${formatPhoneDisplay(currentUser.phone)}`
                          : '')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Гарах</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuthModal();
                }}
                className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-[0_2px_10px_rgba(15,157,118,0.38)] transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Нэвтрэх / Бүртгүүлэх</span>
              </button>
            )}

            <div className="grid grid-cols-1 gap-1">
              {mobileDrawerItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileNav(item.id)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0B7D5D] dark:text-emerald-300'
                        : 'text-[#1E293B] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#182722]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? 'text-[#0F9D76] dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    <ChevronRight
                      className="w-4 h-4 text-slate-400 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {!isInstalled && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenInstallModal();
                }}
                className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0B7D5D] dark:text-emerald-300 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Апп болгож суулгах</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
