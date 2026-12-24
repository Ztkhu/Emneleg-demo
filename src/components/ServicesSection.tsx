import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { MEDICAL_SERVICES, SERVICE_CATEGORIES } from '../data/clinicData';
import { MedicalService, ServiceCategory } from '../types';
import { formatMnt } from '../utils/dateUtils';
import {
  AnimatedNumber,
  GlideIn,
  GRACEFUL_EASE,
  StaggerWave,
  StaggerWaveItem,
} from './MotionPrimitives';

interface ServicesSectionProps {
  services?: MedicalService[];
  onSelectServiceForBooking: (service: MedicalService) => void;
}

export function ServicesSection({
  services = MEDICAL_SERVICES,
  onSelectServiceForBooking,
}: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'Бүгд' | ServiceCategory
  >('Бүгд');

  const filteredServices =
    selectedCategory === 'Бүгд'
      ? services
      : services.filter((s) => s.category === selectedCategory);

  return (
    <section id="services" className="py-4 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4 sm:space-y-8">
        <GlideIn
          trigger="mount"
          duration={1.1}
          yOffset={32}
          scaleFrom={0.97}
          className="bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4"
        >
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-400 mb-1 sm:mb-2">
              Эмчилгээ, оношилгооны чиглэл
            </p>
            <h1
              className="font-display font-bold text-[#1E293B] dark:text-slate-100 tracking-tight text-xl sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Үйлчилгээний жагсаалт ба үнэ
            </h1>
          </div>
          <p className="hidden sm:block text-base text-slate-600 dark:text-slate-300 max-w-md">
            Та өөрт хэрэгтэй үйлчилгээгээ сонгон шууд тухайн чиглэлийн эмч болон
            боломжит цагийг харж захиалаарай.
          </p>
        </GlideIn>

        {/* Category Filter Tabs (Horizontal Scroll on Mobile) */}
        <GlideIn
          trigger="mount"
          delay={0.14}
          duration={1.0}
          yOffset={24}
          className="bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md shadow-md shadow-slate-900/6 dark:shadow-black/35 ring-1 ring-slate-900/5 dark:ring-white/10 rounded-2xl p-1.5 sm:p-2"
        >
          <StaggerWave
            trigger="mount"
            staggerMs={140}
            delayChildren={0.12}
            className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar sm:flex-wrap"
          >
            <StaggerWaveItem duration={0.95} yOffset={18} scaleFrom={0.96} className="shrink-0">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'Бүгд'}
                onClick={() => setSelectedCategory('Бүгд')}
                className={`min-h-[40px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'Бүгд'
                    ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.38)]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white hover:bg-white dark:hover:bg-[#1C2D27] hover:shadow-sm'
                }`}
              >
                Бүгд ({services.length})
              </button>
            </StaggerWaveItem>
            {SERVICE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <StaggerWaveItem
                  key={category}
                  duration={0.95}
                  yOffset={18}
                  scaleFrom={0.96}
                  className="shrink-0"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[40px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.38)]'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white hover:bg-white dark:hover:bg-[#1C2D27] hover:shadow-sm'
                    }`}
                  >
                    {category}
                  </button>
                </StaggerWaveItem>
              );
            })}
          </StaggerWave>
        </GlideIn>

        {/* Services Grid */}
        <StaggerWave
          key={selectedCategory}
          trigger="mount"
          staggerMs={160}
          delayChildren={0.18}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6"
        >
          {filteredServices.map((service) => (
            <StaggerWaveItem
              key={service.id}
              duration={1.1}
              yOffset={32}
              scaleFrom={0.95}
              className="flex"
            >
              <motion.article
                whileHover={{
                  y: -4,
                  transition: { duration: 0.45, ease: GRACEFUL_EASE },
                }}
                className="w-full bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl p-4 sm:p-7 flex flex-col justify-between shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 hover:shadow-xl hover:shadow-[#0F9D76]/12 hover:ring-[#0F9D76]/40 transition-colors"
              >
                <div>
                  <p className="text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400 mb-1 sm:mb-2">
                    {service.category}
                  </p>
                  <h2 className="font-display font-bold text-base sm:text-xl text-[#1E293B] dark:text-slate-100 leading-snug mb-1.5 sm:mb-2.5">
                    {service.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 sm:line-clamp-none mb-3.5 sm:mb-6">
                    {service.description}
                  </p>
                </div>

                <div className="pt-3 sm:pt-5 border-t border-slate-100 dark:border-[#22342E] space-y-3 sm:space-y-4">
                  <div className="flex items-baseline justify-between gap-4 tabular-nums">
                    <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                      <AnimatedNumber
                        value={service.durationMin}
                        durationMs={1350}
                      />{' '}
                      мин
                    </span>
                    <span className="text-base sm:text-lg font-display font-bold text-[#1E293B] dark:text-white">
                      <AnimatedNumber
                        value={service.priceMnt}
                        durationMs={1500}
                        format={formatMnt}
                      />
                    </span>
                  </div>

                  <motion.button
                    type="button"
                    onClick={() => onSelectServiceForBooking(service)}
                    whileHover={{
                      y: -2,
                      transition: { duration: 0.35, ease: GRACEFUL_EASE },
                    }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full min-h-[42px] sm:min-h-[48px] px-4 py-2 sm:py-2.5 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-[#0F9D76]/15 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white dark:hover:text-white shadow-sm shadow-[#0F9D76]/15 hover:shadow-[0_3px_12px_rgba(15,157,118,0.38)] rounded-xl transition-all text-center cursor-pointer"
                  >
                    <span className="sm:hidden">Цаг авах</span>
                    <span className="hidden sm:inline">
                      Энэ үйлчилгээгээр цаг авах
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </motion.button>
                </div>
              </motion.article>
            </StaggerWaveItem>
          ))}
        </StaggerWave>
      </div>
    </section>
  );
}

