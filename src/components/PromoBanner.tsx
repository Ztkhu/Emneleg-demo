import { ArrowRight, BellRing, Sparkles, Tag, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Promotion } from '../types';
import { formatShortPromoDate } from '../utils/notifications';
import { GlideIn, GRACEFUL_EASE } from './MotionPrimitives';

interface PromoBannerProps {
  promotion: Promotion;
  onUsePromotion: (promo: Promotion) => void;
  onDismiss?: () => void;
}

export function PromoBanner({
  promotion,
  onUsePromotion,
  onDismiss,
}: PromoBannerProps) {
  const Icon =
    promotion.type === 'Хөнгөлөлт'
      ? Tag
      : promotion.type === 'Шинэ үйлчилгээ'
        ? Sparkles
        : BellRing;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-3.5 sm:pt-5">
      <GlideIn
        trigger="mount"
        duration={1.0}
        yOffset={20}
        scaleFrom={0.98}
        className="relative bg-white/92 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl p-3.5 sm:px-6 sm:py-4 shadow-md shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-[#0F9D76]/30 dark:ring-emerald-400/25 flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3.5"
      >
        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 pr-7 md:pr-0">
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white flex items-center justify-center shrink-0 shadow-[0_2px_10px_rgba(15,157,118,0.34)]">
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs">
              <span className="font-bold text-[#0B7D5D] dark:text-emerald-400">
                {promotion.type}
              </span>
              {promotion.promoCode && (
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  · Код:{' '}
                  <strong className="font-mono text-[#1E293B] dark:text-slate-100">
                    {promotion.promoCode}
                  </strong>
                </span>
              )}
              {promotion.expiresAt && (
                <span className="hidden sm:inline text-slate-500 dark:text-slate-400 tabular-nums">
                  · Хүчинтэй: {formatShortPromoDate(promotion.expiresAt)}
                </span>
              )}
            </div>

            <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-white mt-0.5 break-words">
              {promotion.title}
            </p>
            <p className="hidden sm:block text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed break-words">
              {promotion.message}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            onClick={() => onUsePromotion(promotion)}
            whileHover={{
              y: -1,
              transition: { duration: 0.3, ease: GRACEFUL_EASE },
            }}
            whileTap={{ scale: 0.98 }}
            className="w-full md:w-auto min-h-[40px] sm:min-h-[44px] px-4 py-2 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_14px_rgba(15,157,118,0.48)] rounded-xl transition-all whitespace-nowrap cursor-pointer"
          >
            <span className="sm:hidden">Урамшуулал авах</span>
            <span className="hidden sm:inline">
              Урамшуулал ашиглан цаг захиалах
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </motion.button>

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Урамшууллын зар хаах"
              className="absolute top-2.5 right-2.5 md:static w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#192823] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </GlideIn>
    </div>
  );
}
