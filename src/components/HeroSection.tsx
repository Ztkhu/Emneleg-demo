import { useState } from 'react';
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
import { CLINIC_HERO_IMAGE, DOCTORS, TIME_SLOTS } from '../data/clinicData';
import { Appointment, Doctor } from '../types';
import {
  AnimatedNumber,
  GlideIn,
  GRACEFUL_EASE,
  StaggerWave,
  StaggerWaveItem,
} from './MotionPrimitives';

interface HeroSectionProps {
  todayOpenCount: number;
  todayBookedCount: number;
  isInstalled: boolean;
  todayDateStr?: string;
  appointments?: Appointment[];
  timeSlots?: string[];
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
  onStartBooking,
  onScrollToSchedule,
  onNavigateServices,
  onNavigateDoctors,
  onNavigateBookings,
  onOpenInstallModal,
  onBookWithDoctor,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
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
    <section id="top" className="py-5 sm:py-9 lg:py-11">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-5 sm:space-y-8">
        {/* Main Hero Split — Photo above on mobile, side-by-side on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-stretch">
          {/* Text & Summary Card */}
          <GlideIn
            trigger="mount"
            duration={0.95}
            yOffset={22}
            scaleFrom={0.985}
            className="order-2 lg:order-1 lg:col-span-6 flex flex-col justify-between gap-5 p-5 sm:p-7 rounded-3xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-[0_8px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.38)] ring-1 ring-slate-900/5 dark:ring-white/8"
          >
            <div className="space-y-2.5 sm:space-y-3 text-center">
              <p className="text-[11px] sm:text-xs font-medium text-[#0B7D5D] dark:text-emerald-400">
                <span className="sm:hidden">Улаанбаатар · 09:00–17:00</span>
                <span className="hidden sm:inline">
                  Улаанбаатар хот · Даваа – Ням 09:00–17:00
                </span>
              </p>

              <h1
                className="font-display font-semibold text-[#1E293B] dark:text-slate-100 tracking-tight leading-[1.35] text-[17px] sm:text-[21px] lg:text-[24px] max-w-[26ch] sm:max-w-[30ch] mx-auto"
                style={{ textWrap: 'balance' }}
              >
                Таны эрүүл мэндийг эрхэмлэх дулаан, найдвартай эмнэлэг
              </h1>

              <p className="text-[12px] sm:text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
                <span className="sm:hidden">
                  Дараалалгүй, хэдхэн товшилтоор цагаа онлайнаар захиалаарай.
                </span>
                <span className="hidden sm:inline">
                  Туршлагатай эмч нарын зөвлөгөө, орчин үеийн оношилгоог хүлээлтгүйгээр
                  хэдхэн алхмаар онлайнаар захиалаарай.
                </span>
              </p>
            </div>

            <div className="space-y-4">
              {/* Sleek Emerald Live Summary Strip (inspired by reference appointment card) */}
              <div className="rounded-2xl bg-gradient-to-r from-[#0B5A45] via-[#0E7458] to-[#0B7D5D] px-4 py-3.5 text-white shadow-[0_6px_20px_rgba(11,125,93,0.28)] space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-xs sm:text-[13px] font-medium tabular-nums">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <CalendarDays className="w-4 h-4 text-emerald-200 shrink-0" aria-hidden="true" />
                    <span className="leading-snug">
                      Өнөөдөр <AnimatedNumber value={todayOpenCount} durationMs={1200} /> сул цаг
                    </span>
                  </span>
                  <span className="text-emerald-100/90 text-[11px] sm:text-xs whitespace-nowrap shrink-0">
                    <AnimatedNumber value={todayBookedCount} durationMs={1200} /> захиалга
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] sm:text-xs text-emerald-100/85 tabular-nums">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Үзлэгийн хугацаа 30–45 мин · Шууд баталгаажуулна</span>
                </div>
              </div>

              {/* Clean Airy CTAs */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
                <motion.button
                  type="button"
                  onClick={onStartBooking}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 text-[13px] sm:text-sm font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_4px_14px_rgba(15,157,118,0.34)] rounded-full transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14B88A]"
                >
                  <span>Цаг захиалах</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onScrollToSchedule}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 text-[13px] sm:text-sm font-medium text-[#1E293B] dark:text-slate-100 bg-[#F4F7F5] dark:bg-[#192823] hover:bg-[#E6F7F1] dark:hover:bg-[#1F312B] ring-1 ring-slate-900/6 dark:ring-white/10 rounded-full transition-colors whitespace-nowrap cursor-pointer"
                >
                  <CalendarDays className="w-4 h-4 text-[#0B7D5D] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Цагийн хуваарь</span>
                </motion.button>
              </div>
            </div>
          </GlideIn>

          {/* Clinic Photo Card */}
          <GlideIn
            trigger="mount"
            delay={0.1}
            duration={1.0}
            yOffset={22}
            scaleFrom={0.98}
            className="order-1 lg:order-2 lg:col-span-6 flex"
          >
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-full rounded-3xl overflow-hidden bg-[#E6F7F1] dark:bg-[#131F1B] shadow-[0_8px_30px_rgba(15,23,42,0.08)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.42)] ring-1 ring-slate-900/5 dark:ring-white/8">
              {!imgError ? (
                <motion.img
                  src={CLINIC_HERO_IMAGE}
                  alt="Таны эмнэлгийн гэрэлтэй, тохилог хүлээн авах танхим"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  initial={{ scale: 1.04, opacity: 0.8 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1.05, ease: GRACEFUL_EASE }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#E6F7F1] to-white dark:from-[#131F1B] dark:to-[#0B1310]">
                  <p className="font-display font-semibold text-base text-[#0B7D5D] dark:text-emerald-400">
                    Таны эмнэлэг
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Тав тухтай, цэвэр орчин
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/78 via-slate-900/30 to-transparent p-4 sm:p-5">
                <p className="text-[11px] font-medium text-emerald-200/95">
                  Сүхбаатар дүүрэг · 1-р хороо
                </p>
                <p className="text-xs sm:text-sm font-medium text-white mt-0.5">
                  Энхтайваны өргөн чөлөө 24
                </p>
              </div>
            </div>
          </GlideIn>
        </div>

        {/* 4-Tile Quick Action Icon Row (matches reference airy tile aesthetic) */}
        <StaggerWave
          trigger="mount"
          staggerMs={80}
          delayChildren={0.12}
          className="grid grid-cols-4 gap-2.5 sm:gap-4"
        >
          {quickActions.map((item) => {
            const Icon = item.Icon;
            return (
              <StaggerWaveItem key={item.label} duration={0.75} yOffset={16} scaleFrom={0.97}>
                <motion.button
                  type="button"
                  onClick={item.onClick}
                  whileHover={{ y: -2, transition: { duration: 0.25, ease: GRACEFUL_EASE } }}
                  whileTap={{ scale: 0.96 }}
                  className="w-full py-3.5 sm:py-5 px-2 sm:px-4 rounded-2xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-[0_4px_18px_rgba(15,23,42,0.05)] dark:shadow-[0_6px_22px_rgba(0,0,0,0.32)] ring-1 ring-slate-900/5 dark:ring-white/8 hover:ring-[#0F9D76]/35 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#E6F7F1]/85 dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-400 inline-flex items-center justify-center">
                    <Icon className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="text-[11px] sm:text-[13px] font-medium text-[#1E293B] dark:text-slate-200 whitespace-nowrap">
                    {item.label}
                  </span>
                </motion.button>
              </StaggerWaveItem>
            );
          })}
        </StaggerWave>

        {/* Featured Doctors Horizontal Preview Cards (reference-inspired clean rows) */}
        <GlideIn trigger="scroll" duration={0.85} yOffset={20} className="space-y-3.5 sm:space-y-4">
          <div className="flex items-center justify-between gap-3 px-0.5">
            <h2 className="font-display font-semibold text-base sm:text-lg text-[#1E293B] dark:text-slate-100">
              Манай эмч нар
            </h2>
            <button
              type="button"
              onClick={onNavigateDoctors}
              className="text-xs sm:text-[13px] font-medium text-[#0B7D5D] dark:text-emerald-400 hover:underline whitespace-nowrap cursor-pointer"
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
                  whileHover={{ y: -2, transition: { duration: 0.25, ease: GRACEFUL_EASE } }}
                  className="bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 shadow-[0_4px_20px_rgba(15,23,42,0.05)] dark:shadow-[0_6px_22px_rgba(0,0,0,0.34)] ring-1 ring-slate-900/5 dark:ring-white/8 hover:ring-[#0F9D76]/35 flex items-center gap-3.5 transition-colors"
                >
                  <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl overflow-hidden bg-[#E6F7F1] dark:bg-[#1A2B25] shrink-0">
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
                      <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400">
                        {doctor.name.slice(0, 2)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-semibold text-[14px] sm:text-[15px] text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                      {doctor.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5 break-words">
                      {doctor.specialty}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums leading-snug">
                      <span>{doctor.experienceYears} жил туршлага</span>
                      <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                      <span className="font-medium text-[#0B7D5D] dark:text-emerald-400 whitespace-nowrap">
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
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] text-white shadow-[0_3px_12px_rgba(15,157,118,0.34)] inline-flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
                  >
                    <CalendarPlus className="w-[18px] h-[18px]" strokeWidth={1.9} aria-hidden="true" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        </GlideIn>

        {/* Compact PWA Install Strip */}
        {!isInstalled && (
          <GlideIn
            trigger="scroll"
            duration={0.85}
            yOffset={18}
            className="p-4 sm:p-5 rounded-2xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-[0_4px_18px_rgba(15,23,42,0.05)] dark:shadow-[0_6px_22px_rgba(0,0,0,0.34)] ring-1 ring-[#0F9D76]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/pwa-192x192.png"
                alt="Таны эмнэлэг апп икон"
                className="w-10 h-10 rounded-xl shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#0B7D5D] dark:text-emerald-400 inline-flex items-center gap-1">
                  <Smartphone className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Апп хувилбар</span>
                </p>
                <p className="font-display font-semibold text-[13px] sm:text-sm text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                  “Таны эмнэлэг”-ийг утсандаа суулгаарай
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenInstallModal}
              className="w-full sm:w-auto min-h-[40px] px-4 py-2 inline-flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_3px_10px_rgba(15,157,118,0.3)] rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Апп суулгах</span>
            </button>
          </GlideIn>
        )}
      </div>
    </section>
  );
}
