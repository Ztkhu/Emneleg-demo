import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  CalendarCheck,
  CalendarDays,
  ChevronDown,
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
import { GRACEFUL_EASE } from './MotionPrimitives';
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

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleEsc);
    };
  }, [mobileMenuOpen]);

  const navItems: Array<{ id: PatientPage; label: string }> = [
    { id: 'home', label: 'Нүүр' },
    { id: 'services', label: 'Үйлчилгээ' },
    { id: 'doctors', label: 'Эмч нар' },
    { id: 'schedule', label: 'Цагийн хуваарь' },
    { id: 'bookings', label: 'Миний захиалга' },
    { id: 'address', label: 'Хаяг' },
  ];

  const mainDrawerItems: Array<{
    id: PatientPage;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: 'Нүүр', icon: Home },
    { id: 'services', label: 'Үйлчилгээ & Үнэ', icon: Stethoscope },
    { id: 'doctors', label: 'Эмч нарын баг', icon: UserRound },
    { id: 'schedule', label: 'Цагийн хуваарь', icon: CalendarDays },
  ];

  const infoDrawerItems: Array<{
    id: PatientPage;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'bookings', label: 'Миний захиалга', icon: CalendarCheck },
    { id: 'address', label: 'Хаяг ба байршил', icon: MapPin },
  ];

  const handleMobileNav = (page: PatientPage) => {
    setMobileMenuOpen(false);
    onSelectPage(page);
  };

  const renderDrawerItem = (item: {
    id: PatientPage;
    label: string;
    icon: typeof Home;
  }) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        aria-current={isActive ? 'page' : undefined}
        onClick={() => handleMobileNav(item.id)}
        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
          isActive
            ? 'bg-emerald-600 text-white shadow-[0_4px_16px_rgba(5,150,105,0.3)]'
            : 'text-slate-700 dark:text-slate-200 hover:bg-[#F4F7F6] dark:hover:bg-[#171F23]'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="leading-snug text-left">{item.label}</span>
      </button>
    );
  };

  const isHeroOverlay = transparentOverHero && !mobileMenuOpen;
  const headerPositionClass = transparentOverHero
    ? 'fixed top-0 inset-x-0 z-30'
    : 'fixed top-0 inset-x-0 z-40';
  const headerSurfaceClass = isHeroOverlay
    ? isScrolled
      ? 'bg-[#F6F8F7]/84 dark:bg-[#090C10]/85 backdrop-blur-xl'
      : 'bg-gradient-to-b from-[#F6F8F7]/80 via-[#F6F8F7]/28 to-transparent dark:from-black/50 dark:via-black/18 dark:to-transparent'
    : 'bg-[#F6F8F7]/88 dark:bg-[#090C10]/88 backdrop-blur-xl';

  return (
    <>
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
            className="w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors bg-[#0F766E]/12 dark:bg-emerald-400/18 text-[#0F766E] dark:text-emerald-300 backdrop-blur-md"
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
          {/* Notification Bell with Unread Count Badge */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={
              unreadNotificationCount > 0
                ? `Мэдэгдэл (${unreadNotificationCount} шинэ)`
                : 'Мэдэгдэл ба урамшуулал'
            }
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl transition-all shrink-0 cursor-pointer bg-white/90 dark:bg-[#12181B]/85 hover:bg-white dark:hover:bg-[#1A2226] text-[#0F172A] dark:text-white shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none inline-flex items-center justify-center shadow-sm tabular-nums">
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
                className="inline-flex items-center gap-1.5 h-10 px-2 sm:px-3 rounded-xl bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md text-[#0F172A] dark:text-slate-100 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] hover:bg-white dark:hover:bg-[#1A2226] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center shrink-0 shadow-[0_2px_10px_rgba(5,150,105,0.3)]">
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
                <div className="absolute right-0 mt-2 w-60 sm:w-64 rounded-2xl bg-white/95 dark:bg-[#12181B]/95 backdrop-blur-xl shadow-[0_12px_36px_rgba(15,23,42,0.12)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.55)] p-2 z-50">
                  <div className="px-3 py-2">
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
            className="hidden sm:inline-flex items-center justify-center h-10 px-4 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            Цаг захиалах
          </button>

          {/* Clean Mobile/Tablet Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Цэс хаах' : 'Цэс нээх'}
            className="lg:hidden inline-flex items-center justify-center gap-1.5 h-10 w-10 sm:w-auto sm:px-3 text-xs font-semibold rounded-xl cursor-pointer shrink-0 transition-all bg-white/90 dark:bg-[#12181B]/85 hover:bg-white dark:hover:bg-[#1A2226] text-[#0F172A] dark:text-white shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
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

    </header>

      {/* Mobile / Tablet Slide-Over Drawer (Matching Admin Menu Style) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
                <motion.button
                  type="button"
                  aria-label="Цэс хаах"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] cursor-pointer"
                />
                <motion.aside
                  role="dialog"
                  aria-modal="true"
                  aria-label="Үндсэн цэс"
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.28, ease: GRACEFUL_EASE }}
                  className="relative z-10 w-[82vw] max-w-[300px] h-full bg-white/95 dark:bg-[#12181B]/95 backdrop-blur-xl shadow-[-8px_0_32px_rgba(15,23,42,0.12)] dark:shadow-[-8px_0_36px_rgba(0,0,0,0.55)] flex flex-col p-4 overflow-y-auto"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3">
                    <div>
                      <p className="font-display font-bold text-base text-[#1E293B] dark:text-slate-100">
                        Цэс
                      </p>
                      <p className="text-[11px] text-[#0B7D5D] dark:text-emerald-400">
                        Таны эмнэлэг
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      aria-label="Хаах"
                      className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#1A2A24] text-slate-600 dark:text-slate-200 inline-flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="space-y-1 flex-1">
                    <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                      Үндсэн цэс
                    </p>
                    {mainDrawerItems.map(renderDrawerItem)}

                    <p className="px-3 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                      Захиалга ба мэдээлэл
                    </p>
                    {infoDrawerItems.map(renderDrawerItem)}
                  </div>

                  <div className="pt-4 mt-4 space-y-2">
                    {currentUser ? (
                      <div className="p-3 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] space-y-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-9 h-9 rounded-full bg-emerald-600 text-white text-sm font-bold inline-flex items-center justify-center shrink-0 shadow-[0_2px_10px_rgba(5,150,105,0.3)]">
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
                          className="w-full min-h-[38px] px-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50"
                        >
                          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
                        className="w-full min-h-[42px] px-4 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                      >
                        <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Нэвтрэх / Бүртгүүлэх</span>
                      </button>
                    )}

                    {!isInstalled && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onOpenInstallModal();
                        }}
                        className="md:hidden w-full min-h-[40px] px-4 text-xs font-medium text-slate-600 dark:text-slate-300 bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Апп болгож суулгах</span>
                      </button>
                    )}
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
