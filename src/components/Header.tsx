import { useEffect, useRef, useState } from 'react';
import {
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
import { AuthUser, PatientPage, ViewMode } from '../types';
import { formatPhoneDisplay } from '../utils/dateUtils';

interface HeaderProps {
  viewMode: ViewMode;
  activePage: PatientPage;
  isDark: boolean;
  isInstalled: boolean;
  currentUser: AuthUser | null;
  onToggleDark: () => void;
  onSelectPage: (page: PatientPage) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onOpenBooking: () => void;
  onOpenInstallModal: () => void;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
}

export function Header({
  viewMode,
  activePage,
  isDark,
  isInstalled,
  currentUser,
  onToggleDark,
  onSelectPage,
  onChangeViewMode,
  onOpenBooking,
  onOpenInstallModal,
  onOpenAuthModal,
  onSignOut,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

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

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#111C18]/92 backdrop-blur-md shadow-sm shadow-slate-900/5 dark:shadow-black/30 transition-colors">
      <div className="max-w-[1200px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleMobileNav('home');
          }}
          className="inline-flex items-center gap-1.5 sm:gap-2.5 text-sm sm:text-lg font-bold tracking-tight text-[#1E293B] dark:text-slate-100 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D76] rounded-lg"
        >
          <span
            className="w-7 h-7 sm:w-7 sm:h-7 rounded-lg bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0F9D76] dark:text-emerald-400 inline-flex items-center justify-center shrink-0 shadow-xs"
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
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {navItems.map((item) => {
            const isActive =
              viewMode === 'patient' && activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectPage(item.id)}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 ${
                  isActive
                    ? 'text-[#0F9D76] dark:text-emerald-400 font-semibold underline underline-offset-8 decoration-2'
                    : 'hover:text-[#0F9D76] dark:hover:text-emerald-400 hover:underline underline-offset-8'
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
              className="hidden sm:inline-flex lg:hidden xl:inline-flex items-center justify-center gap-1.5 h-10 px-3 text-xs font-semibold rounded-xl bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0B7D5D] dark:text-emerald-300 hover:bg-[#D2F2E5] dark:hover:bg-[#0F9D76]/30 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Апп суулгах</span>
            </button>
          )}

          {/* Custom Rounded Sliding Theme Switch (Emerald Healthcare Palette) */}
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            onClick={onToggleDark}
            aria-label={
              isDark ? 'Өдрийн горим руу шилжих' : 'Шөнийн горим руу шилжих'
            }
            title={isDark ? 'Өдрийн горим руу шилжих' : 'Шөнийн горим руу шилжих'}
            className={`relative inline-flex items-center w-[72px] h-10 p-[3px] rounded-full border transition-colors duration-300 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F9D76] ${
              isDark
                ? 'bg-[#0D1714] border-[#263C34] shadow-inner shadow-black/60'
                : 'bg-[#E6F7F1] border-[#BBE5D4] shadow-inner shadow-emerald-950/10'
            }`}
          >
            {/* Circular Sliding Thumb */}
            <span
              aria-hidden="true"
              className={`absolute top-[3px] left-[3px] w-8 h-8 rounded-full bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] transition-transform duration-300 ease-out shadow-[0_2px_10px_rgba(15,157,118,0.42)] ${
                isDark ? 'translate-x-8' : 'translate-x-0'
              }`}
            />

            {/* Left & Right Icon Slots */}
            <span className="relative z-10 grid grid-cols-2 w-full h-full items-center">
              {/* Day / Compass-Sun Slot */}
              <span
                className={`flex items-center justify-center transition-colors duration-300 ${
                  !isDark ? 'text-white' : 'text-[#4E7063]'
                }`}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="3.9" fill="currentColor" />
                  <circle
                    cx="12"
                    cy="12"
                    r="5.8"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                    <path
                      key={angle}
                      d="M12 1.8L13.1 4.5H10.9L12 1.8Z"
                      fill="currentColor"
                      transform={`rotate(${angle} 12 12)`}
                    />
                  ))}
                </svg>
              </span>

              {/* Night / Crescent Moon + Sparkle Star + Dot Slot */}
              <span
                className={`flex items-center justify-center transition-colors duration-300 ${
                  isDark ? 'text-white' : 'text-[#5A8575]'
                }`}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M10.6 6.2A6.5 6.5 0 1 0 17.6 15.2A5.75 5.75 0 0 1 10.6 6.2Z"
                    fill="currentColor"
                  />
                  <path
                    d="M18 5.6L18.8 7.9L21.1 8.7L18.8 9.5L18 11.8L17.2 9.5L14.9 8.7L17.2 7.9L18 5.6Z"
                    fill="currentColor"
                  />
                  <circle
                    cx="15.1"
                    cy="5.4"
                    r="1"
                    fill="currentColor"
                    opacity="0.72"
                  />
                </svg>
              </span>
            </span>
          </button>

          {/* Auth Trigger / User Profile Menu */}
          {!currentUser ? (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-2.5 sm:px-3.5 text-xs sm:text-sm font-semibold rounded-xl bg-white/95 dark:bg-[#172520]/95 text-[#0B7D5D] dark:text-emerald-300 hover:bg-[#E6F7F1] dark:hover:bg-[#1E312B] shadow-sm shadow-slate-900/8 dark:shadow-black/30 ring-1 ring-[#0F9D76]/30 dark:ring-emerald-400/25 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Нэвтрэх</span>
            </button>
          ) : (
            <div ref={userMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-label="Хэрэглэгчийн цэс"
                className="inline-flex items-center gap-1.5 h-10 px-2 sm:px-3 rounded-xl bg-white/95 dark:bg-[#172520]/95 text-[#1E293B] dark:text-slate-100 shadow-sm shadow-slate-900/8 dark:shadow-black/30 ring-1 ring-[#0F9D76]/35 dark:ring-emerald-400/25 hover:bg-[#E6F7F1]/50 dark:hover:bg-[#1E312B] transition-all cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-[#0F9D76] text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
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
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-[#131F1B] shadow-xl shadow-slate-950/15 dark:shadow-black/60 ring-1 ring-slate-900/8 dark:ring-white/10 p-2 z-50">
                  <div className="px-3 py-2.5 border-b border-slate-100 dark:border-[#22342E]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1E293B] dark:text-white truncate">
                        {currentUser.name}
                      </p>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#E6F7F1] dark:bg-emerald-950/70 text-[#0B7D5D] dark:text-emerald-300 shrink-0">
                        {currentUser.provider === 'gmail' ? 'Gmail' : 'Утас'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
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
            className="hidden sm:inline-flex items-center justify-center h-10 px-4 text-sm font-semibold text-white bg-[#0F9D76] hover:bg-[#0B7D5D] dark:hover:bg-[#12B387] shadow-md shadow-[#0F9D76]/25 hover:shadow-lg hover:shadow-[#0F9D76]/30 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111C18] focus-visible:ring-[#0F9D76]"
          >
            Цаг захиалах
          </button>

          {/* Clean Mobile/Tablet Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Цэс хаах' : 'Цэс нээх'}
            className="lg:hidden inline-flex items-center justify-center gap-1.5 h-10 w-10 sm:w-auto sm:px-3 text-xs font-semibold rounded-xl bg-white/95 dark:bg-[#172520]/95 text-[#1E293B] dark:text-slate-100 shadow-sm shadow-slate-900/8 dark:shadow-black/30 ring-1 ring-slate-900/6 dark:ring-white/10 cursor-pointer shrink-0"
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
          <div className="max-w-[1200px] mx-auto px-4 py-4 space-y-4">
            {/* User Account Card inside Mobile Menu */}
            {currentUser ? (
              <div className="p-3.5 rounded-2xl bg-[#F4F7F5] dark:bg-[#0E1714] border border-slate-200/70 dark:border-[#243630] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#0F9D76] text-white text-sm font-bold inline-flex items-center justify-center shrink-0">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1E293B] dark:text-white truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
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
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0F9D76] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm shadow-[#0F9D76]/30 cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Нэвтрэх / Бүртгүүлэх</span>
              </button>
            )}

            <div className="grid grid-cols-1 gap-1.5">
              {mobileDrawerItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  viewMode === 'patient' && activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileNav(item.id)}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0B7D5D] dark:text-emerald-300'
                        : 'text-[#1E293B] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#182722]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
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

            {/* Mode Switcher inside Mobile Drawer */}
            <div className="pt-3 border-t border-slate-200/70 dark:border-[#22342E] space-y-2.5">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
                Харагдах горим
              </p>
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#F4F7F5] dark:bg-[#0E1714] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    onChangeViewMode('patient');
                    setMobileMenuOpen(false);
                  }}
                  className={`min-h-[44px] px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    viewMode === 'patient'
                      ? 'bg-[#0F9D76] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Үйлчлүүлэгч
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeViewMode('reception');
                    setMobileMenuOpen(false);
                  }}
                  className={`min-h-[44px] px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    viewMode === 'reception'
                      ? 'bg-[#0F9D76] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Хүлээн авах самбар
                </button>
              </div>
            </div>

            {!isInstalled && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenInstallModal();
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0B7D5D] dark:text-emerald-300 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Утсанд апп болгож суулгах</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
