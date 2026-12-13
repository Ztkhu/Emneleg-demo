import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MEDICAL_SERVICES, SERVICE_CATEGORIES } from '../data/clinicData';
import { MedicalService, ServiceCategory } from '../types';
import { formatMnt } from '../utils/dateUtils';

interface ServicesSectionProps {
  onSelectServiceForBooking: (service: MedicalService) => void;
}

export function ServicesSection({
  onSelectServiceForBooking,
}: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'Бүгд' | ServiceCategory
  >('Бүгд');

  const filteredServices =
    selectedCategory === 'Бүгд'
      ? MEDICAL_SERVICES
      : MEDICAL_SERVICES.filter((s) => s.category === selectedCategory);

  return (
    <section id="services" className="py-6 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5 sm:space-y-8">
        <div className="bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-400 mb-1.5 sm:mb-2">
              Эмчилгээ, оношилгооны чиглэл
            </p>
            <h1
              className="font-display font-bold text-[#1E293B] dark:text-slate-100 tracking-tight text-2xl sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Үйлчилгээний жагсаалт ба жишиг үнэ
            </h1>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-md">
            Та өөрт хэрэгтэй үйлчилгээгээ сонгон шууд тухайн чиглэлийн эмч болон
            боломжит цагийг харж захиалаарай.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Үйлчилгээний ангилал"
          className="flex flex-wrap items-center gap-2 p-2 bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md shadow-md shadow-slate-900/6 dark:shadow-black/35 ring-1 ring-slate-900/5 dark:ring-white/10 rounded-2xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'Бүгд'}
            onClick={() => setSelectedCategory('Бүгд')}
            className={`min-h-[48px] px-4 py-2 text-sm font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'Бүгд'
                ? 'bg-[#0F9D76] text-white shadow-md shadow-[#0F9D76]/30'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white hover:bg-white dark:hover:bg-[#1C2D27] hover:shadow-sm'
            }`}
          >
            Бүгд ({MEDICAL_SERVICES.length})
          </button>
          {SERVICE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[48px] px-4 py-2 text-sm font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0F9D76] text-white shadow-md shadow-[#0F9D76]/30'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white hover:bg-white dark:hover:bg-[#1C2D27] hover:shadow-sm'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredServices.map((service) => (
            <article
              key={service.id}
              className="bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl p-4 sm:p-7 flex flex-col justify-between shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 hover:shadow-xl hover:shadow-[#0F9D76]/12 hover:ring-[#0F9D76]/40 transition-all"
            >
              <div>
                <p className="text-xs font-bold text-[#0B7D5D] dark:text-emerald-400 mb-2">
                  {service.category}
                </p>
                <h2 className="font-display font-bold text-lg sm:text-xl text-[#1E293B] dark:text-slate-100 leading-snug mb-2.5">
                  {service.name}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5 sm:mb-6">
                  {service.description}
                </p>
              </div>

              <div className="pt-4 sm:pt-5 border-t border-slate-100 dark:border-[#22342E] space-y-3.5 sm:space-y-4">
                <div className="flex items-baseline justify-between gap-4 tabular-nums">
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    Хугацаа: {service.durationMin} мин
                  </span>
                  <span className="text-lg font-display font-bold text-[#1E293B] dark:text-white">
                    {formatMnt(service.priceMnt)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectServiceForBooking(service)}
                  className="w-full min-h-[48px] px-4 py-2.5 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-[#0F9D76]/15 hover:bg-[#0F9D76] dark:hover:bg-[#0F9D76] hover:text-white dark:hover:text-white shadow-sm shadow-[#0F9D76]/15 hover:shadow-md hover:shadow-[#0F9D76]/30 rounded-xl transition-all text-center cursor-pointer"
                >
                  <span>Энэ үйлчилгээгээр цаг авах</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
