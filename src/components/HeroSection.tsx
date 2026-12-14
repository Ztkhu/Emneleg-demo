import { useState } from 'react';
import { CalendarDays, ArrowRight, Download, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { CLINIC_HERO_IMAGE } from '../data/clinicData';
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
  onStartBooking: () => void;
  onScrollToSchedule: () => void;
  onNavigateServices: () => void;
  onNavigateDoctors: () => void;
  onNavigateBookings: () => void;
  onOpenInstallModal: () => void;
}

export function HeroSection({
  todayOpenCount,
  todayBookedCount,
  isInstalled,
  onStartBooking,
  onScrollToSchedule,
  onNavigateServices,
  onNavigateDoctors,
  onNavigateBookings,
  onOpenInstallModal,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="py-4 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4 sm:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-10 items-stretch">
          {/* Left Proposition Card */}
          <GlideIn
            trigger="mount"
            duration={1.15}
            yOffset={34}
            scaleFrom={0.97}
            className="lg:col-span-6 flex flex-col justify-between p-4 sm:p-8 rounded-2xl bg-white/90 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10"
          >
            <div>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0, delay: 0.12, ease: GRACEFUL_EASE }}
                className="text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-400 mb-2 sm:mb-4"
              >
                <span className="sm:hidden">Улаанбаатар · 09:00–17:00</span>
                <span className="hidden sm:inline">
                  Улаанбаатар хот · Даваа – Ням 09:00–17:00
                </span>
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.15, delay: 0.24, ease: GRACEFUL_EASE }}
                className="font-display font-bold text-[#1E293B] dark:text-slate-100 tracking-tight leading-[1.2] text-xl sm:text-4xl lg:text-[2.75rem] mb-2.5 sm:mb-5"
                style={{ textWrap: 'balance' }}
              >
                Таны эрүүл мэндийг эрхэмлэх дулаан, найдвартай эмнэлэг
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, delay: 0.38, ease: GRACEFUL_EASE }}
                className="text-xs sm:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-4 sm:mb-8"
              >
                <span className="sm:hidden">
                  Дараалалгүй, хэдхэн товшилтоор цагаа онлайнаар захиалаарай.
                </span>
                <span className="hidden sm:inline">
                  Туршлагатай эмч нарын зөвлөгөө, орчин үеийн оношилгоог дараалалд
                  зогсох стрессгүйгээр ердөө хэдхэн алхмаар онлайнаар захиалаарай.
                </span>
              </motion.p>

              <StaggerWave
                trigger="mount"
                staggerMs={180}
                delayChildren={0.48}
                className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3 mb-4 sm:mb-8"
              >
                <StaggerWaveItem duration={1.0} yOffset={24} scaleFrom={0.96}>
                  <motion.button
                    type="button"
                    onClick={onStartBooking}
                    whileHover={{
                      y: -2,
                      transition: { duration: 0.4, ease: GRACEFUL_EASE },
                    }}
                    whileTap={{
                      scale: 0.98,
                      transition: { duration: 0.2 },
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[52px] px-3.5 sm:px-6 py-2.5 sm:py-3.5 text-xs sm:text-base font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_4px_14px_rgba(15,157,118,0.4)] hover:shadow-[0_6px_18px_rgba(15,157,118,0.5)] rounded-xl transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#131F1B] focus-visible:ring-[#14B88A]"
                  >
                    <span className="sm:hidden">Цаг захиалах</span>
                    <span className="hidden sm:inline">Онлайн цаг захиалах</span>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
                  </motion.button>
                </StaggerWaveItem>

                <StaggerWaveItem duration={1.0} yOffset={24} scaleFrom={0.96}>
                  <motion.button
                    type="button"
                    onClick={onScrollToSchedule}
                    whileHover={{
                      y: -2,
                      transition: { duration: 0.4, ease: GRACEFUL_EASE },
                    }}
                    whileTap={{
                      scale: 0.98,
                      transition: { duration: 0.2 },
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[52px] px-3.5 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-base font-semibold text-[#1E293B] dark:text-slate-100 bg-white dark:bg-[#182722] hover:bg-[#E6F7F1]/80 dark:hover:bg-[#1E312B] shadow-md shadow-slate-900/8 dark:shadow-black/35 hover:shadow-lg ring-1 ring-slate-900/6 dark:ring-white/10 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#131F1B] focus-visible:ring-[#0F9D76]"
                  >
                    <CalendarDays
                      className="w-4 h-4 sm:w-5 sm:h-5 text-[#0F9D76] dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="sm:hidden">Цагийн хуваарь</span>
                    <span className="hidden sm:inline">Цагийн хуваарь харах</span>
                  </motion.button>
                </StaggerWaveItem>
              </StaggerWave>
            </div>

            {/* Clean Value Propositions */}
            <StaggerWave
              trigger="mount"
              staggerMs={150}
              delayChildren={0.62}
              className="grid grid-cols-2 gap-x-3 sm:gap-x-6 gap-y-2.5 sm:gap-y-3.5 pt-3.5 sm:pt-5 border-t border-slate-200/80 dark:border-[#22342E] text-xs sm:text-sm"
            >
              <StaggerWaveItem duration={1.0} yOffset={22} scaleFrom={1}>
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  01. Туршлагатай баг
                </p>
                <p className="hidden sm:block text-slate-600 dark:text-slate-400 mt-0.5 text-sm">
                  8–14 жилийн туршлагатай нарийн мэргэжлийн эмч нар
                </p>
              </StaggerWaveItem>
              <StaggerWaveItem duration={1.0} yOffset={22} scaleFrom={1}>
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  02. Нарийн оношилгоо
                </p>
                <p className="hidden sm:block text-slate-600 dark:text-slate-400 mt-0.5 text-sm">
                  Өнгөт допплер ЭХО, ЭКГ болон өвдөлтгүй эмчилгээ
                </p>
              </StaggerWaveItem>
              <StaggerWaveItem duration={1.0} yOffset={22} scaleFrom={1}>
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  03. Хүлээлтгүй цаг
                </p>
                <p className="hidden sm:block text-slate-600 dark:text-slate-400 mt-0.5 text-sm">
                  Бодит цагийн сул хуваарь харж шууд баталгаажуулна
                </p>
              </StaggerWaveItem>
              <StaggerWaveItem duration={1.0} yOffset={22} scaleFrom={1}>
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  04. Тав тухтай орчин
                </p>
                <p className="hidden sm:block text-slate-600 dark:text-slate-400 mt-0.5 text-sm">
                  Тайван хүлээлгийн танхим ба найрсаг угтах үйлчилгээ
                </p>
              </StaggerWaveItem>
            </StaggerWave>
          </GlideIn>

          {/* Right Visual Column */}
          <GlideIn
            trigger="mount"
            delay={0.22}
            duration={1.3}
            yOffset={34}
            scaleFrom={0.94}
            className="lg:col-span-6 flex"
          >
            <div className="relative w-full min-h-[190px] sm:min-h-[360px] lg:min-h-full rounded-2xl overflow-hidden bg-[#E6F7F1] dark:bg-[#131F1B] shadow-lg shadow-slate-900/10 dark:shadow-black/45 ring-1 ring-slate-900/5 dark:ring-white/10">
              {!imgError ? (
                <motion.img
                  src={CLINIC_HERO_IMAGE}
                  alt="Таны эмнэлгийн гэрэлтэй, тохилог хүлээн авах танхим"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  initial={{ scale: 1.07, opacity: 0.75 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1.35, delay: 0.2, ease: GRACEFUL_EASE }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#E6F7F1] to-white dark:from-[#131F1B] dark:to-[#0B1310]">
                  <p className="font-display font-semibold text-lg text-[#0B7D5D] dark:text-emerald-400">
                    Таны эмнэлэг
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Тав тухтай, цэвэр орчин
                  </p>
                </div>
              )}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, delay: 0.55, ease: GRACEFUL_EASE }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-900/45 to-transparent p-3.5 sm:p-6"
              >
                <p className="hidden sm:block text-xs font-medium text-emerald-200">
                  Шууд цаг баталгаажуулалт
                </p>
                <p className="text-xs sm:text-lg font-display font-semibold text-white sm:mt-0.5">
                  Сүхбаатар дүүрэг · 1-р хороо, Энхтайваны өргөн чөлөө 24
                </p>
              </motion.div>
            </div>
          </GlideIn>
        </div>

        {/* Full-Width Key Highlights & Quick Summary Bar */}
        <GlideIn
          trigger="scroll"
          duration={1.15}
          yOffset={32}
          scaleFrom={0.97}
          className="bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 overflow-hidden"
        >
          <StaggerWave
            trigger="scroll"
            staggerMs={170}
            delayChildren={0.1}
            className="grid grid-cols-2 lg:grid-cols-4"
          >
            <StaggerWaveItem
              duration={1.05}
              yOffset={24}
              scaleFrom={1}
              className="p-3.5 sm:p-6 border-r border-b lg:border-b-0 border-slate-200/80 dark:border-[#243630]"
            >
              <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
                Өнөөдрийн сул цаг
              </p>
              <p className="mt-1 sm:mt-1.5 text-xl sm:text-3xl font-display font-bold text-[#0F9D76] dark:text-emerald-400 tabular-nums">
                <AnimatedNumber value={todayOpenCount} durationMs={1600} /> цаг
              </p>
              <p className="hidden sm:block mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Шууд захиалах боломжтой
              </p>
            </StaggerWaveItem>

            <StaggerWaveItem
              duration={1.05}
              yOffset={24}
              scaleFrom={1}
              className="p-3.5 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-[#243630]"
            >
              <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
                Нийт захиалга
              </p>
              <p className="mt-1 sm:mt-1.5 text-xl sm:text-3xl font-display font-bold text-[#1E293B] dark:text-white tabular-nums">
                <AnimatedNumber value={todayBookedCount} durationMs={1500} />{' '}
                захиалга
              </p>
              <p className="hidden sm:block mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Өнөөдрийн баталгаажсан цагууд
              </p>
            </StaggerWaveItem>

            <StaggerWaveItem
              duration={1.05}
              yOffset={24}
              scaleFrom={1}
              className="p-3.5 sm:p-6 border-r border-slate-200/80 dark:border-[#243630]"
            >
              <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
                Үзлэгийн хугацаа
              </p>
              <p className="mt-1 sm:mt-1.5 text-xl sm:text-3xl font-display font-bold text-[#1E293B] dark:text-white tabular-nums">
                <AnimatedNumber value={30} durationMs={1400} />–
                <AnimatedNumber value={45} durationMs={1650} /> мин
              </p>
              <p className="hidden sm:block mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Хүлээлтгүй, тодорхой цагаар
              </p>
            </StaggerWaveItem>

            <StaggerWaveItem
              duration={1.05}
              yOffset={24}
              scaleFrom={1}
              className="p-3.5 sm:p-6 flex flex-col justify-between bg-[#E6F7F1]/70 dark:bg-emerald-950/35"
            >
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-300">
                  Шуурхай захиалга
                </p>
                <p className="hidden sm:block mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                  Боломжит сул цаг руу шууд очих
                </p>
              </div>
              <motion.button
                type="button"
                onClick={onScrollToSchedule}
                whileHover={{
                  y: -2,
                  transition: { duration: 0.4, ease: GRACEFUL_EASE },
                }}
                whileTap={{ scale: 0.98 }}
                className="mt-2 sm:mt-4 w-full min-h-[40px] sm:min-h-[48px] px-3 sm:px-4 py-2 sm:py-2.5 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_3px_12px_rgba(15,157,118,0.38)] hover:shadow-[0_5px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all whitespace-nowrap cursor-pointer"
              >
                <CalendarDays className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Хуваарь харах</span>
                <span className="hidden sm:inline">Цагийн хуваарь руу орох</span>
              </motion.button>
            </StaggerWaveItem>
          </StaggerWave>
        </GlideIn>

        {/* Dedicated Section Cards */}
        <StaggerWave
          trigger="scroll"
          staggerMs={180}
          delayChildren={0.08}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-5"
        >
          <StaggerWaveItem duration={1.1} yOffset={32} scaleFrom={0.95}>
            <motion.button
              type="button"
              onClick={onNavigateServices}
              whileHover={{
                y: -4,
                transition: { duration: 0.45, ease: GRACEFUL_EASE },
              }}
              whileTap={{ scale: 0.98 }}
              className="w-full p-3.5 sm:p-5 min-h-[62px] sm:min-h-[76px] rounded-2xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-md shadow-slate-900/6 dark:shadow-black/35 hover:shadow-lg hover:shadow-[#0F9D76]/15 ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-[#0F9D76]/40 text-left transition-colors cursor-pointer group"
            >
              <p className="text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                01 · Үйлчилгээ
              </p>
              <p className="mt-0.5 sm:mt-1 font-display font-bold text-sm sm:text-lg text-[#1E293B] dark:text-white group-hover:text-[#0F9D76] dark:group-hover:text-emerald-400 transition-colors">
                Үйлчилгээ ба үнийн мэдээлэл →
              </p>
            </motion.button>
          </StaggerWaveItem>

          <StaggerWaveItem duration={1.1} yOffset={32} scaleFrom={0.95}>
            <motion.button
              type="button"
              onClick={onNavigateDoctors}
              whileHover={{
                y: -4,
                transition: { duration: 0.45, ease: GRACEFUL_EASE },
              }}
              whileTap={{ scale: 0.98 }}
              className="w-full p-3.5 sm:p-5 min-h-[62px] sm:min-h-[76px] rounded-2xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-md shadow-slate-900/6 dark:shadow-black/35 hover:shadow-lg hover:shadow-[#0F9D76]/15 ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-[#0F9D76]/40 text-left transition-colors cursor-pointer group"
            >
              <p className="text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                02 · Эмч нар
              </p>
              <p className="mt-0.5 sm:mt-1 font-display font-bold text-sm sm:text-lg text-[#1E293B] dark:text-white group-hover:text-[#0F9D76] dark:group-hover:text-emerald-400 transition-colors">
                Мэргэшсэн эмч нарын баг →
              </p>
            </motion.button>
          </StaggerWaveItem>

          <StaggerWaveItem duration={1.1} yOffset={32} scaleFrom={0.95}>
            <motion.button
              type="button"
              onClick={onNavigateBookings}
              whileHover={{
                y: -4,
                transition: { duration: 0.45, ease: GRACEFUL_EASE },
              }}
              whileTap={{ scale: 0.98 }}
              className="w-full p-3.5 sm:p-5 min-h-[62px] sm:min-h-[76px] rounded-2xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-md shadow-slate-900/6 dark:shadow-black/35 hover:shadow-lg hover:shadow-[#0F9D76]/15 ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-[#0F9D76]/40 text-left transition-colors cursor-pointer group"
            >
              <p className="text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                03 · Миний захиалга
              </p>
              <p className="mt-0.5 sm:mt-1 font-display font-bold text-sm sm:text-lg text-[#1E293B] dark:text-white group-hover:text-[#0F9D76] dark:group-hover:text-emerald-400 transition-colors">
                Захиалгын түүх ба төлөв →
              </p>
            </motion.button>
          </StaggerWaveItem>
        </StaggerWave>

        {/* Prominent PWA Install Banner Card */}
        {!isInstalled && (
          <GlideIn
            trigger="scroll"
            duration={1.15}
            yOffset={32}
            scaleFrom={0.96}
            className="p-3.5 sm:p-6 rounded-2xl bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-[#0F9D76]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
          >
            <div className="flex items-center gap-3 sm:gap-3.5">
              <motion.img
                src="/pwa-192x192.png"
                alt="Таны эмнэлэг апп икон"
                initial={{ scale: 0.9, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 1.2, delay: 0.15, ease: GRACEFUL_EASE }}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl shadow-md shadow-[#0F9D76]/25 shrink-0"
              />
              <div>
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                  <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Гар утасны апп хувилбар</span>
                </div>
                <h2 className="font-display font-bold text-sm sm:text-lg text-[#1E293B] dark:text-white mt-0.5">
                  “Таны эмнэлэг”-ийг утсандаа апп болгож суулгаарай
                </h2>
                <p className="hidden sm:block text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Android болон iPhone дээр хэдхэн секундэд суулгаад 1
                  товшилтоор цаг захиална уу.
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={onOpenInstallModal}
              whileHover={{
                y: -2,
                transition: { duration: 0.4, ease: GRACEFUL_EASE },
              }}
              whileTap={{ scale: 0.98 }}
              className="w-full sm:w-auto min-h-[42px] sm:min-h-[48px] px-4 sm:px-5 py-2.5 sm:py-3 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_3px_12px_rgba(15,157,118,0.38)] hover:shadow-[0_5px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Апп болгож суулгах</span>
            </motion.button>
          </GlideIn>
        )}
      </div>
    </section>
  );
}


