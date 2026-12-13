import { useState } from 'react';
import { CalendarDays, ArrowRight, Download, Smartphone } from 'lucide-react';
import { CLINIC_HERO_IMAGE } from '../data/clinicData';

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
    <section id="top" className="py-6 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6 sm:space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-10 items-stretch">
          {/* Left Proposition Card */}
          <div className="lg:col-span-6 flex flex-col justify-between p-4 sm:p-8 rounded-2xl bg-white/90 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-400 mb-3 sm:mb-4">
                Улаанбаатар хот · Даваа – Ням 09:00–17:00
              </p>

              <h1
                className="font-display font-bold text-[#1E293B] dark:text-slate-100 tracking-tight leading-[1.18] text-2xl sm:text-4xl lg:text-[2.75rem] mb-4 sm:mb-5"
                style={{ textWrap: 'balance' }}
              >
                Таны эрүүл мэндийг эрхэмлэх дулаан, найдвартай эмнэлэг
              </h1>

              <p className="text-sm sm:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-6 sm:mb-8">
                Туршлагатай эмч нарын зөвлөгөө, орчин үеийн оношилгоог дараалалд
                зогсох стрессгүйгээр ердөө хэдхэн алхмаар онлайнаар захиалаарай.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 mb-6 sm:mb-8">
                <button
                  type="button"
                  onClick={onStartBooking}
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3.5 text-base font-bold text-white bg-[#0F9D76] hover:bg-[#0B7D5D] dark:hover:bg-[#12B387] shadow-md shadow-[#0F9D76]/30 hover:shadow-lg hover:shadow-[#0F9D76]/35 rounded-xl transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#131F1B] focus-visible:ring-[#0F9D76]"
                >
                  <span>Онлайн цаг захиалах</span>
                  <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onScrollToSchedule}
                  className="inline-flex items-center justify-center gap-2 min-h-[50px] sm:min-h-[52px] px-5 py-3 text-sm sm:text-base font-semibold text-[#1E293B] dark:text-slate-100 bg-white dark:bg-[#182722] hover:bg-[#E6F7F1]/80 dark:hover:bg-[#1E312B] shadow-md shadow-slate-900/8 dark:shadow-black/35 hover:shadow-lg ring-1 ring-slate-900/6 dark:ring-white/10 rounded-xl transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#131F1B] focus-visible:ring-[#0F9D76]"
                >
                  <CalendarDays
                    className="w-5 h-5 text-[#0F9D76] dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Цагийн хуваарь харах</span>
                </button>
              </div>
            </div>

            {/* Clean Value Propositions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 pt-5 border-t border-slate-200/80 dark:border-[#22342E] text-sm">
              <div>
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  01. Туршлагатай эмч нарын баг
                </p>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5 text-xs sm:text-sm">
                  8–14 жилийн туршлагатай нарийн мэргэжлийн эмч нар
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  02. Орчин үеийн нарийн оношилгоо
                </p>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5 text-xs sm:text-sm">
                  Өнгөт допплер ЭХО, ЭКГ болон өвдөлтгүй эмчилгээ
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  03. Хүлээлтгүй, тодорхой цаг
                </p>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5 text-xs sm:text-sm">
                  Бодит цагийн сул хуваарь харж шууд баталгаажуулна
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  04. Тав тухтай, дулаан орчин
                </p>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5 text-xs sm:text-sm">
                  Тайван хүлээлгийн танхим ба найрсаг угтах үйлчилгээ
                </p>
              </div>
            </div>
          </div>

          {/* Right Visual Column */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full min-h-[240px] sm:min-h-[360px] lg:min-h-full rounded-2xl overflow-hidden bg-[#E6F7F1] dark:bg-[#131F1B] shadow-lg shadow-slate-900/10 dark:shadow-black/45 ring-1 ring-slate-900/5 dark:ring-white/10">
              {!imgError ? (
                <img
                  src={CLINIC_HERO_IMAGE}
                  alt="Таны эмнэлгийн гэрэлтэй, тохилог хүлээн авах танхим"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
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
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-900/45 to-transparent p-4 sm:p-6">
                <p className="text-xs font-medium text-emerald-200">
                  Шууд цаг баталгаажуулалт
                </p>
                <p className="text-sm sm:text-lg font-display font-semibold text-white mt-0.5">
                  Сүхбаатар дүүрэг · 1-р хороо, Энхтайваны өргөн чөлөө 24
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Key Highlights & Quick Summary Bar */}
        <div className="bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-[#243630]">
          <div className="p-4 sm:p-6">
            <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
              Өнөөдрийн сул цаг
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-[#0F9D76] dark:text-emerald-400 tabular-nums">
              {todayOpenCount} цаг
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Шууд захиалах боломжтой
            </p>
          </div>
          <div className="p-4 sm:p-6">
            <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
              Нийт захиалга
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-[#1E293B] dark:text-white tabular-nums">
              {todayBookedCount} захиалга
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Өнөөдрийн баталгаажсан цагууд
            </p>
          </div>
          <div className="p-4 sm:p-6">
            <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
              Үзлэгийн дундаж хугацаа
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-[#1E293B] dark:text-white tabular-nums">
              30–45 мин
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Хүлээлтгүй, тодорхой цагаар
            </p>
          </div>
          <div className="p-4 sm:p-6 flex flex-col justify-between bg-[#E6F7F1]/70 dark:bg-emerald-950/35">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-300">
                Шуурхай захиалга
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                Боломжит сул цаг руу шууд очих
              </p>
            </div>
            <button
              type="button"
              onClick={onScrollToSchedule}
              className="mt-3 sm:mt-4 w-full min-h-[48px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#0F9D76] hover:bg-[#0B7D5D] dark:hover:bg-[#12B387] shadow-md shadow-[#0F9D76]/30 hover:shadow-lg rounded-xl transition-all whitespace-nowrap cursor-pointer"
            >
              <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Цагийн хуваарь руу орох</span>
            </button>
          </div>
        </div>

        {/* Dedicated Section Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
          <button
            type="button"
            onClick={onNavigateServices}
            className="p-4 sm:p-5 min-h-[76px] rounded-2xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-md shadow-slate-900/6 dark:shadow-black/35 hover:shadow-lg hover:shadow-[#0F9D76]/15 ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-[#0F9D76]/40 text-left transition-all cursor-pointer group"
          >
            <p className="text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
              01 · Үйлчилгээ
            </p>
            <p className="mt-1 font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white group-hover:text-[#0F9D76] dark:group-hover:text-emerald-400 transition-colors">
              Үйлчилгээ ба үнийн мэдээлэл →
            </p>
          </button>
          <button
            type="button"
            onClick={onNavigateDoctors}
            className="p-4 sm:p-5 min-h-[76px] rounded-2xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-md shadow-slate-900/6 dark:shadow-black/35 hover:shadow-lg hover:shadow-[#0F9D76]/15 ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-[#0F9D76]/40 text-left transition-all cursor-pointer group"
          >
            <p className="text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
              02 · Эмч нар
            </p>
            <p className="mt-1 font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white group-hover:text-[#0F9D76] dark:group-hover:text-emerald-400 transition-colors">
              Мэргэшсэн эмч нарын баг →
            </p>
          </button>
          <button
            type="button"
            onClick={onNavigateBookings}
            className="p-4 sm:p-5 min-h-[76px] rounded-2xl bg-white/92 dark:bg-[#131F1B]/92 backdrop-blur-md shadow-md shadow-slate-900/6 dark:shadow-black/35 hover:shadow-lg hover:shadow-[#0F9D76]/15 ring-1 ring-slate-900/5 dark:ring-white/10 hover:ring-[#0F9D76]/40 text-left transition-all cursor-pointer group"
          >
            <p className="text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
              03 · Миний захиалга
            </p>
            <p className="mt-1 font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white group-hover:text-[#0F9D76] dark:group-hover:text-emerald-400 transition-colors">
              Захиалга шалгах ба цуцлах →
            </p>
          </button>
        </div>

        {/* Prominent PWA Install Banner Card */}
        {!isInstalled && (
          <div className="p-4 sm:p-6 rounded-2xl bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-[#0F9D76]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <img
                src="/pwa-192x192.png"
                alt="Таны эмнэлэг апп икон"
                className="w-12 h-12 rounded-2xl shadow-md shadow-[#0F9D76]/25 shrink-0"
              />
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                  <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Гар утасны апп хувилбар</span>
                </div>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white mt-0.5">
                  “Таны эмнэлэг”-ийг утсандаа апп болгож суулгаарай
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Android болон iPhone дээр хэдхэн секундэд суулгаад 1
                  товшилтоор цаг захиална уу.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenInstallModal}
              className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#0F9D76] hover:bg-[#0B7D5D] dark:hover:bg-[#12B387] shadow-md shadow-[#0F9D76]/30 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Апп болгож суулгах</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

