import { useState } from 'react';
import {
  BellRing,
  Megaphone,
  PauseCircle,
  PlayCircle,
  Send,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { Promotion, PromotionType } from '../types';
import {
  BrowserNotificationState,
  formatShortPromoDate,
} from '../utils/notifications';
import { GlideIn } from './MotionPrimitives';

interface PromotionsAdminPanelProps {
  promotions: Promotion[];
  permissionState: BrowserNotificationState;
  onRequestPermission: () => void;
  onCreatePromotion: (input: {
    title: string;
    type: PromotionType;
    message: string;
    promoCode?: string;
    expiresAt?: string;
  }) => Promise<boolean>;
  onToggleActive: (promotionId: string) => void;
  onDeletePromotion: (promotionId: string) => void;
}

const PROMO_TYPES: PromotionType[] = [
  'Хөнгөлөлт',
  'Шинэ үйлчилгээ',
  'Чухал мэдээлэл',
];

export function PromotionsAdminPanel({
  promotions,
  permissionState,
  onRequestPermission,
  onCreatePromotion,
  onToggleActive,
  onDeletePromotion,
}: PromotionsAdminPanelProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<PromotionType>('Хөнгөлөлт');
  const [message, setMessage] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmedTitle = title.trim();
    const trimmedMessage = message.trim();

    if (trimmedTitle.length < 3) {
      setFormError('Урамшуулал эсвэл мэдэгдлийн гарчгийг оруулна уу.');
      return;
    }
    if (trimmedMessage.length < 6) {
      setFormError('Тайлбар хэсгийг дэлгэрэнгүй бичнэ үү.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      const ok = await onCreatePromotion({
        title: trimmedTitle,
        type,
        message: trimmedMessage,
        promoCode: promoCode.trim().toUpperCase() || undefined,
        expiresAt: expiresAt.trim() || undefined,
      });

      if (ok) {
        setTitle('');
        setMessage('');
        setPromoCode('');
        setExpiresAt('');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeCount = promotions.filter((p) => p.isActive).length;

  return (
    <GlideIn
      trigger="mount"
      duration={0.9}
      yOffset={22}
      scaleFrom={0.985}
    >
      <div
        id="admin-promotions-section"
        className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] overflow-hidden"
      >
        {/* Header */}
        <div className="px-3.5 sm:px-6 py-3.5 sm:py-5 bg-[#F4F7F6]/65 dark:bg-[#171F23]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white flex items-center justify-center shrink-0 shadow-[0_2px_10px_rgba(15,157,118,0.35)]">
              <Megaphone className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display font-bold text-base sm:text-xl text-[#1E293B] dark:text-slate-100">
                Урамшуулал ба Мэдэгдэл илгээх
              </h2>
              <p className="hidden sm:block text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Хэрэглэгчдийн хонхны цэс, үндсэн баннер болон push мэдэгдэл рүү
                шууд хүргэнэ
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              Нийт {promotions.length} · Идэвхтэй {activeCount}
            </span>
            {permissionState === 'default' && (
              <button
                type="button"
                onClick={onRequestPermission}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-300 text-xs font-semibold hover:bg-[#D2F2E5] dark:hover:bg-emerald-900/60 transition-colors cursor-pointer whitespace-nowrap"
              >
                Push зөвшөөрөл
              </button>
            )}
          </div>
        </div>

        {/* Two-Column Split: Composer (Left) + Sent List (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Composer Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 p-3.5 sm:p-6 space-y-3.5 sm:space-y-4"
          >
            {formError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300"
              >
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="promo-title"
                className="block text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Гарчиг *
              </label>
              <input
                id="promo-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setFormError('');
                }}
                placeholder="Амралтын өдрийн 20% хөнгөлөлт"
                className="w-full min-h-[46px] px-3.5 py-2.5 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
              />
            </div>

            <div>
              <span className="block text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5">
                Төрөл
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl">
                {PROMO_TYPES.map((item) => {
                  const active = type === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setType(item)}
                      className={`min-h-[40px] px-1.5 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-all cursor-pointer leading-tight break-words focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                        active
                          ? 'bg-emerald-600 text-white shadow-[0_4px_16px_rgba(5,150,105,0.3)]'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="promo-message"
                className="block text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Тайлбар *
              </label>
              <textarea
                id="promo-message"
                rows={3}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setFormError('');
                }}
                placeholder="Товч мэдээлэл..."
                className="w-full px-3.5 py-2.5 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="promo-code"
                  className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
                >
                  Урамшууллын код (заавал биш)
                </label>
                <input
                  id="promo-code"
                  type="text"
                  maxLength={18}
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="VIP20"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm sm:text-[15px] font-mono uppercase bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                />
              </div>

              <div>
                <label
                  htmlFor="promo-expiry"
                  className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
                >
                  Дуусах огноо (заавал биш)
                </label>
                <input
                  id="promo-expiry"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[42px] sm:min-h-[48px] px-4 sm:px-5 py-2 sm:py-2.5 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-xl transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isSubmitting ? 'Илгээж байна...' : 'Бүх хэрэглэгчдэд илгээх'}
              </span>
            </button>
          </form>

          {/* Sent Promotions List */}
          <div className="lg:col-span-7 p-3.5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-slate-100">
                Илгээсэн урамшуулал ба зарлалууд
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {promotions.length} бичлэг
              </span>
            </div>

            {promotions.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-2xl bg-[#F4F7F6] dark:bg-[#171F23]">
                <p className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                  Одоогоор урамшуулал илгээгээгүй байна
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Зүүн талын маягтаар шинэ урамшуулал үүсгэж илгээнэ үү.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-0.5">
                {promotions.map((promo) => {
                  const TypeIcon =
                    promo.type === 'Хөнгөлөлт'
                      ? Tag
                      : promo.type === 'Шинэ үйлчилгээ'
                        ? Sparkles
                        : BellRing;

                  return (
                    <div
                      key={promo.id}
                      className={`p-3.5 sm:p-4 rounded-xl transition-colors space-y-2.5 ${
                        promo.isActive
                          ? 'bg-[#F4F7F6]/90 dark:bg-[#171F23] shadow-[0_2px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.28)]'
                          : 'bg-[#F4F7F6]/50 dark:bg-[#171F23]/50 opacity-75'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-bold text-[#0B7D5D] dark:text-emerald-400">
                            <TypeIcon
                              className="w-3.5 h-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{promo.type}</span>
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">
                            ·
                          </span>
                          <span
                            className={`font-semibold ${
                              promo.isActive
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {promo.isActive ? 'Идэвхтэй' : 'Түр зогсоосон'}
                          </span>
                        </div>

                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatShortPromoDate(promo.createdAt)}
                        </span>
                      </div>

                      <div>
                        <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-white">
                          {promo.title}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                          {promo.message}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {promo.promoCode && (
                            <span>
                              Код:{' '}
                              <strong className="font-mono text-[#1E293B] dark:text-slate-100">
                                {promo.promoCode}
                              </strong>
                            </span>
                          )}
                          {promo.expiresAt && (
                            <span>
                              Дуусах: {formatShortPromoDate(promo.expiresAt)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleActive(promo.id)}
                            className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                              promo.isActive
                                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                                : 'bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-300 hover:bg-[#D2F2E5]'
                            }`}
                          >
                            {promo.isActive ? (
                              <>
                                <PauseCircle
                                  className="w-3.5 h-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="sm:hidden">Зогсоох</span>
                                <span className="hidden sm:inline">
                                  Идэвхгүй болгох
                                </span>
                              </>
                            ) : (
                              <>
                                <PlayCircle
                                  className="w-3.5 h-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>Идэвхжүүлэх</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeletePromotion(promo.id)}
                            aria-label={`${promo.title} устгах`}
                            className="min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <Trash2
                              className="w-3.5 h-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Устгах</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </GlideIn>
  );
}
