import { type ReactNode, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Clock,
  Download,
  Smartphone,
  Stethoscope,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { DOCTORS, TIME_SLOTS } from '../data/clinicData';
import { HERO_SLIDES } from '../data/heroSlides';
import { Appointment, Doctor } from '../types';
import { HeroMediaCarousel } from './HeroMediaCarousel';
import {
  AnimatedNumber,
  GlideIn,
  GRACEFUL_EASE,
} from './MotionPrimitives';

interface HeroSectionProps {
  todayOpenCount: number;
  todayBookedCount: number;
  isInstalled: boolean;
  todayDateStr?: string;
  appointments?: Appointment[];
  timeSlots?: string[];
  promoBannerSlot?: ReactNode;
  onStartBooking: () => void;
  onScrollToSchedule: () => void;
  onNavigateServices: () => void;
  onNavigateDoctors: () => void;
  onNavigateBookings: () => void;
  onOpenInstallModal: () => void;
  onBookWithDoctor?: (doctor: Doctor) => void;
}

export function HeroSection({
  todayOpenCount,
  todayBookedCount,
  isInstalled,
  todayDateStr,
  appointments = [],
  timeSlots = TIME_SLOTS,
  promoBannerSlot,
  onStartBooking,
  onScrollToSchedule,
  onNavigateServices,
  onNavigateDoctors,
  onNavigateBookings,
  onOpenInstallModal,
  onBookWithDoctor,
}: HeroSectionProps) {
  const [failedDoctorImgs, setFailedDoctorImgs] = useState<Record<string, boolean>>({});

  const getOpenSlotsToday = (doctorId: string): number => {
    if (!todayDateStr) return timeSlots.length;
    const booked = new Set(
      appointments
        .filter(
          (apt) =>
            apt.doctorId === doctorId &&
            apt.date === todayDateStr &&
            apt.status !== 'Цуцлагдсан'
        )
        .map((apt) => apt.time)
    );
    return timeSlots.filter((slot) => !booked.has(slot)).length;
  };

  const quickActions = [
    {
      label: 'Үйлчилгээ',
      Icon: Stethoscope,
      onClick: onNavigateServices,
    },
    {
      label: 'Эмч нар',
      Icon: Users,
      onClick: onNavigateDoctors,
    },
    {
      label: 'Хуваарь',
      Icon: CalendarDays,
      onClick: onScrollToSchedule,
    },
    {
      label: 'Захиалга',
      Icon: CalendarCheck,
      onClick: onNavigateBookings,
    },
  ];

  return (
    <section
      id="top"
      className="w-full overflow-x-clip rounded-none bg-[var(--bg-page)]"
    >
      {/* Edge-to-Edge Hero Carousel Bleeding Under Transparent Header */}
      <HeroMediaCarousel slides={HERO_SLIDES} todayOpenCount={todayOpenCount} />

      {/* Seamless Theme-Matched Band for the 4-Item Quick Menu */}
      <div className="bg-[var(--bg-page)] pb-4 sm:pb-6">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="-mt-5 relative z-20 grid grid-cols-4 gap-2 sm:gap-3.5">
            {quickActions.map((item) => {
              const Icon = item.Icon;
              return (
                <motion.button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  whileHover={{
                    y: -2,
                    transition: { duration: 0.25, ease: GRACEFUL_EASE },
                  }}
                  whileTap={{ scale: 0.96 }}
                  className="w-full min-h-[76px] sm:min-h-[92px] py-3 sm:py-4 px-1.5 sm:px-4 rounded-2xl bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center gap-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#0F766E]/10 dark:bg-emerald-400/14 text-[#0F766E] dark:text-emerald-300 inline-flex items-center justify-center shrink-0">
                    <Icon
                      className="w-[18px] h-[18px] sm:w-5 sm:h-5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-[11px] sm:text-[13px] font-medium text-[var(--text-primary)] whitespace-nowrap leading-none">
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Home Content Below Hero */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-1 sm:pt-3 pb-6 sm:pb-10 space-y-5 sm:space-y-7 bg-[var(--bg-page)]">
        {/* Optional Promo Banner below quick menu so Hero stays edge-to-edge */}
        {promoBannerSlot && <div className="-mx-4 sm:-mx-6">{promoBannerSlot}</div>}

        {/* Unified Live Summary & Booking Actions Card */}
        <GlideIn
          trigger="mount"
          delay={0.08}
          duration={0.85}
          yOffset={18}
          className="rounded-3xl bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="rounded-2xl bg-gradient-to-r from-[#0F766E] via-[#0D8374] to-[#059669] dark:from-[#0B5A45] dark:via-[#0E7458] dark:to-[#0B7D5D] px-4 py-3.5 text-white shadow-[0_8px_22px_-10px_rgba(15,118,110,0.45)] space-y-1 flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs sm:text-[13px] font-medium tabular-nums">
              <span className="inline-flex items-center gap-2 min-w-0">
                <CalendarDays
                  className="w-4 h-4 text-emerald-100 shrink-0"
                  aria-hidden="true"
                />
                <span className="leading-snug">
                  Өнөөдөр <AnimatedNumber value={todayOpenCount} durationMs={1100} /> сул цаг
                </span>
              </span>
              <span className="text-emerald-50/90 text-[11px] sm:text-xs whitespace-nowrap shrink-0">
                <AnimatedNumber value={todayBookedCount} durationMs={1100} /> захиалга
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] sm:text-xs text-emerald-50/85 tabular-nums">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="leading-snug">
                Үзлэгийн хугацаа 30–45 мин · Шууд баталгаажуулна
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              onClick={onStartBooking}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 text-[13px] sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-full transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span>Цаг захиалах</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              onClick={onScrollToSchedule}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 text-[13px] sm:text-sm font-medium text-[var(--text-primary)] bg-[#EEF2F0] dark:bg-[#1A2328] hover:bg-[#E4ECE8] dark:hover:bg-[#222D33] rounded-full transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <CalendarDays
                className="w-4 h-4 text-[#0F766E] dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>Цагийн хуваарь</span>
            </motion.button>
          </div>
        </GlideIn>

        {/* Featured Doctors Horizontal Preview Cards */}
        <GlideIn
          trigger="scroll"
          duration={0.85}
          yOffset={20}
          className="space-y-3.5 sm:space-y-4"
        >
          <div className="flex items-center justify-between gap-3 px-0.5">
            <h2 className="font-display font-semibold text-base sm:text-lg text-[var(--text-primary)]">
              Манай эмч нар
            </h2>
            <button
              type="button"
              onClick={onNavigateDoctors}
              className="text-xs sm:text-[13px] font-medium text-[#0F766E] dark:text-emerald-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Бүгдийг харах →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {DOCTORS.slice(0, 4).map((doctor) => {
              const openToday = getOpenSlotsToday(doctor.id);
              const imgFailed = failedDoctorImgs[doctor.id];
              return (
                <motion.div
                  key={doctor.id}
                  whileHover={{
                    y: -2,
                    transition: { duration: 0.25, ease: GRACEFUL_EASE },
                  }}
                  className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center gap-3.5 transition-all"
                >
                  <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl overflow-hidden bg-[#E7F2EE] dark:bg-[#1A2B25] shrink-0">
                    {!imgFailed ? (
                      <img
                        src={doctor.imageUrl}
                        alt={doctor.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedDoctorImgs((prev) => ({
                            ...prev,
                            [doctor.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#0F766E] dark:text-emerald-400">
                        {doctor.name.slice(0, 2)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-semibold text-[14px] sm:text-[15px] text-[var(--text-primary)] leading-snug break-words">
                      {doctor.name}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-snug mt-0.5 break-words">
                      {doctor.specialty}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[var(--text-muted)] mt-1 tabular-nums leading-snug">
                      <span>{doctor.experienceYears} жил туршлага</span>
                      <span className="mx-1.5 opacity-40">·</span>
                      <span className="font-medium text-[#0F766E] dark:text-emerald-400 whitespace-nowrap">
                        {openToday > 0 ? `${openToday} сул цаг` : 'Дүүрсэн'}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onBookWithDoctor ? onBookWithDoctor(doctor) : onStartBooking()
                    }
                    aria-label={`${doctor.name} эмчид цаг захиалах`}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_4px_16px_rgba(5,150,105,0.3)] inline-flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <CalendarPlus
                      className="w-[18px] h-[18px]"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </button>
                </motion.div>
              );
            })}
          </div>
        </GlideIn>

        {/* Compact PWA Install Strip (Mobile only) */}
        {!isInstalled && (
          <div className="md:hidden">
            <GlideIn
              trigger="scroll"
              duration={0.85}
              yOffset={18}
              className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/pwa-192x192.png"
                  alt="Таны эмнэлэг апп икон"
                  className="w-10 h-10 rounded-xl shadow-xs shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#0F766E] dark:text-emerald-400 inline-flex items-center gap-1">
                    <Smartphone className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>Апп хувилбар</span>
                  </p>
                  <p className="font-display font-semibold text-[13px] sm:text-sm text-[var(--text-primary)] leading-snug break-words">
                    “Таны эмнэлэг”-ийг утсандаа суулгаарай
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenInstallModal}
                className="w-full sm:w-auto min-h-[40px] px-4 py-2 inline-flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Апп суулгах</span>
              </button>
            </GlideIn>
          </div>
        )}
      </div>
    </section>
  );
}
