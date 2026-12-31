import { useEffect } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  CalendarCheck,
  CalendarPlus,
  Check,
  CheckCheck,
  CheckCircle2,
  Share,
  Sparkles,
  Tag,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CustomerBookingNotification,
  Promotion,
  PromotionType,
} from '../types';
import {
  BrowserNotificationState,
  formatShortPromoDate,
  getNotificationEnvironment,
} from '../utils/notifications';
import { IOS_HOME_SCREEN_HINT } from '../lib/webPush';
import { GRACEFUL_EASE } from './MotionPrimitives';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  promotions: Promotion[];
  readIds: string[];
  bookingNotifications: CustomerBookingNotification[];
  readBookingIds: string[];
  permissionState: BrowserNotificationState;
  isPushSubscribed?: boolean;
  isSubscribingPush?: boolean;
  pushStatusMessage?: string | null;
  onRequestPermission: () => void;
  onSendTestNotification: () => void;
  onMarkAllRead: () => void;
  onUsePromotion: (promo: Promotion) => void;
  onViewBookingNotification: (notif: CustomerBookingNotification) => void;
}

const TYPE_STYLE_MAP: Record<
  PromotionType,
  { textClass: string; icon: typeof Tag }
> = {
  Хөнгөлөлт: {
    textClass: 'text-[#0B7D5D] dark:text-emerald-400',
    icon: Tag,
  },
  'Шинэ үйлчилгээ': {
    textClass: 'text-sky-700 dark:text-sky-400',
    icon: Sparkles,
  },
  'Чухал мэдээлэл': {
    textClass: 'text-amber-700 dark:text-amber-400',
    icon: BellRing,
  },
};

export function NotificationDrawer({
  isOpen,
  onClose,
  promotions,
  readIds,
  bookingNotifications,
  readBookingIds,
  permissionState,
  isPushSubscribed = false,
  isSubscribingPush = false,
  pushStatusMessage = null,
  onRequestPermission,
  onSendTestNotification,
  onMarkAllRead,
  onUsePromotion,
  onViewBookingNotification,
}: NotificationDrawerProps) {
  const unreadPromoCount = promotions.filter(
    (p) => !readIds.includes(p.id)
  ).length;
  const unreadBookingCount = bookingNotifications.filter(
    (b) => !readBookingIds.includes(b.id)
  ).length;
  const unreadCount = unreadPromoCount + unreadBookingCount;
  const notifEnv = getNotificationEnvironment();
  const showIOSGuide =
    notifEnv.isIOS &&
    !notifEnv.isStandalone &&
    notifEnv.supportsServiceWorker &&
    permissionState !== 'denied' &&
    permissionState !== 'granted';
  const showEnableButton =
    permissionState === 'default' &&
    notifEnv.isSupported &&
    (notifEnv.isStandalone || !notifEnv.isIOS);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="notification-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: GRACEFUL_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-start justify-center sm:justify-end p-0 sm:p-4 sm:pt-20 bg-slate-950/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notification-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 1.05, ease: GRACEFUL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[86dvh] bg-white/95 dark:bg-[#12181B]/95 backdrop-blur-xl rounded-t-3xl sm:rounded-2xl shadow-[0_18px_48px_rgba(15,23,42,0.22)] dark:shadow-[0_18px_52px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
              <span className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            {/* Header */}
            <div className="shrink-0 px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h2
                    id="notification-drawer-title"
                    className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100 leading-snug"
                  >
                    Мэдэгдэл ба Урамшуулал
                  </h2>
                  {unreadCount > 0 && (
                    <span className="text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
                      · {unreadCount} шинэ
                    </span>
                  )}
                </div>
                <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Эмнэлгийн хөнгөлөлт, шинэ үйлчилгээ ба зарлал
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    title="Бүгдийг уншсан болгох"
                    className="min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400 hover:bg-[#E6F7F1] dark:hover:bg-[#192823] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Уншсан</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Мэдэгдлийн цонх хаах"
                  className="w-10 h-10 rounded-xl bg-[#F4F7F6] dark:bg-[#1A2226] text-slate-500 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white hover:bg-[#E6F7F1] dark:hover:bg-[#222C31] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-3 sm:space-y-4">
              {/* PWA Browser Push Permission Opt-In Card */}
              <div className="p-3 sm:p-3.5 rounded-2xl bg-[#F4F7F6] dark:bg-[#171F23] space-y-2.5">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/70 text-[#0F9D76] dark:text-emerald-400 flex items-center justify-center shrink-0">
                      {permissionState === 'denied' ? (
                        <BellOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Bell className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-slate-100">
                        Урамшууллын мэдэгдэл
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {permissionState === 'granted'
                          ? isPushSubscribed
                            ? 'Web Push мэдэгдэл идэвхтэй байна. Апп хаалттай үед ч захиалга, урамшууллын мэдэгдэл ирнэ.'
                            : 'Төхөөрөмжийн мэдэгдэл идэвхтэй байна. Шинэ урамшуулал шууд ирнэ.'
                          : permissionState === 'denied'
                            ? 'Зөвшөөрөл хаалттай байна. Утасны Settings → Таны эмнэлэг → Notifications хэсгээс асаана уу.'
                            : showIOSGuide
                              ? IOS_HOME_SCREEN_HINT
                              : permissionState === 'unsupported'
                                ? 'Энэ хөтөч дээр шууд push мэдэгдэл дэмжигдэхгүй байна.'
                                : 'Шинэ хямдрал, захиалгын хариу болон сануулгыг цаг алдалгүй авахын тулд мэдэгдлээ асаана уу.'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-bold shrink-0 whitespace-nowrap ${
                      permissionState === 'granted'
                        ? 'bg-[#E6F7F1] dark:bg-emerald-950/80 text-[#0B7D5D] dark:text-emerald-300'
                        : permissionState === 'denied'
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {permissionState === 'granted'
                      ? 'Идэвхтэй'
                      : permissionState === 'denied'
                        ? 'Зөвшөөрөл хаалттай'
                        : showIOSGuide
                          ? 'Home Screen дээр суулгах шаардлагатай'
                          : 'Идэвхгүй'}
                  </span>
                </div>

                {showIOSGuide && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/90 dark:bg-[#12181B]/90 text-xs font-semibold text-[#1E293B] dark:text-slate-200 shadow-[0_2px_8px_rgba(15,23,42,0.05)]">
                    <Share
                      className="w-4 h-4 text-[#0B7D5D] dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Share (↑) → Add to Home Screen</span>
                  </div>
                )}

                {showEnableButton && (
                  <button
                    type="button"
                    disabled={isSubscribingPush}
                    onClick={onRequestPermission}
                    className="w-full min-h-[42px] sm:min-h-[46px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_3px_12px_rgba(15,157,118,0.38)] rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isSubscribingPush ? 'Идэвхжүүлж байна...' : 'Мэдэгдэл асаах'}
                    </span>
                  </button>
                )}

                {permissionState === 'granted' && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isPushSubscribed
                            ? 'Web Push идэвхтэй'
                            : 'Мэдэгдэл идэвхтэй'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={onSendTestNotification}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-white/90 dark:bg-[#12181B]/90 hover:bg-[#E6F7F1] dark:hover:bg-[#1E282D] shadow-[0_2px_8px_rgba(15,23,42,0.06)] rounded-xl transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                      >
                        Туршилтын мэдэгдэл илгээх
                      </button>
                    </div>
                    {!isPushSubscribed && notifEnv.isSupported && (
                      <button
                        type="button"
                        disabled={isSubscribingPush}
                        onClick={onRequestPermission}
                        className="w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-[#D2F2E5] dark:hover:bg-emerald-900/60 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {isSubscribingPush
                          ? 'Бүртгэж байна...'
                          : 'Background push холбох'}
                      </button>
                    )}
                  </div>
                )}

                {pushStatusMessage && (
                  <p
                    role={isPushSubscribed ? 'status' : 'alert'}
                    className={`whitespace-pre-line break-words text-[11px] sm:text-xs px-3 py-2.5 rounded-xl leading-relaxed ${
                      isPushSubscribed
                        ? 'text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1]/80 dark:bg-emerald-950/50'
                        : 'text-rose-800 dark:text-rose-200 bg-rose-50/90 dark:bg-rose-950/50'
                    }`}
                  >
                    {pushStatusMessage}
                  </p>
                )}
              </div>

              {/* Personal Booking Status Notifications */}
              {bookingNotifications.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#0B7D5D] dark:text-emerald-400">
                    Захиалгын мэдэгдэл
                  </p>
                  {bookingNotifications.map((notif) => {
                    const isUnread = !readBookingIds.includes(notif.id);
                    const isCancelled = notif.kind === 'cancelled';
                    return (
                      <article
                        key={notif.id}
                        className={`p-3.5 sm:p-4 rounded-2xl transition-colors space-y-2 shadow-[0_2px_12px_rgba(15,23,42,0.05)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.3)] ${
                          isCancelled
                            ? isUnread
                              ? 'bg-rose-50/90 dark:bg-rose-950/45'
                              : 'bg-[#F4F7F6] dark:bg-[#171F23]'
                            : isUnread
                              ? 'bg-[#E6F7F1]/85 dark:bg-emerald-950/45'
                              : 'bg-[#F4F7F6] dark:bg-[#171F23]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1.5 font-bold ${
                              isCancelled
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-[#0B7D5D] dark:text-emerald-400'
                            }`}
                          >
                            {isCancelled ? (
                              <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {isCancelled
                                ? 'Захиалга цуцлагдлаа'
                                : 'Захиалга баталгаажлаа'}
                            </span>
                          </span>
                          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 tabular-nums">
                            {isUnread && (
                              <span className="font-bold text-rose-600 dark:text-rose-400">
                                Шинэ
                              </span>
                            )}
                            <span>{formatShortPromoDate(notif.createdAt)}</span>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm text-[#1E293B] dark:text-slate-100 leading-relaxed">
                          {notif.message}
                        </p>
                        <button
                          type="button"
                          onClick={() => onViewBookingNotification(notif)}
                          className={`w-full min-h-[38px] px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                            isCancelled
                              ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-600 hover:text-white'
                              : 'text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white'
                          }`}
                        >
                          <CalendarCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Захиалга харах ({notif.bookingCode})</span>
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Active Promotions & Alerts List */}
              {promotions.length === 0 && bookingNotifications.length === 0 ? (
                <div className="py-10 px-4 text-center">
                  <p className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                    Одоогоор идэвхтэй урамшуулал байхгүй байна
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Шинэ хөнгөлөлт болон мэдээлэл ормогц энд харагдах болно.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {promotions.map((promo) => {
                    const isUnread = !readIds.includes(promo.id);
                    const meta = TYPE_STYLE_MAP[promo.type];
                    const TypeIcon = meta.icon;
                    return (
                      <article
                        key={promo.id}
                        className={`p-3.5 sm:p-4 rounded-2xl transition-colors space-y-2 sm:space-y-2.5 shadow-[0_2px_12px_rgba(15,23,42,0.05)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.3)] ${
                          isUnread
                            ? 'bg-[#E6F7F1]/80 dark:bg-emerald-950/40'
                            : 'bg-[#F4F7F6] dark:bg-[#171F23]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1.5 font-bold ${meta.textClass}`}
                          >
                            <TypeIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{promo.type}</span>
                          </span>

                          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 tabular-nums">
                            {isUnread && (
                              <span className="font-bold text-rose-600 dark:text-rose-400">
                                Шинэ
                              </span>
                            )}
                            <span>{formatShortPromoDate(promo.createdAt)}</span>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-white leading-snug">
                            {promo.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                            {promo.message}
                          </p>
                        </div>

                        {(promo.promoCode || promo.expiresAt) && (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {promo.promoCode && (
                              <span>
                                Код:{' '}
                                <strong className="font-mono text-[#0B7D5D] dark:text-emerald-300">
                                  {promo.promoCode}
                                </strong>
                              </span>
                            )}
                            {promo.expiresAt && (
                              <span>
                                Хүчинтэй: {formatShortPromoDate(promo.expiresAt)}
                              </span>
                            )}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => onUsePromotion(promo)}
                          className="w-full min-h-[40px] sm:min-h-[44px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.34)] rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-2"
                        >
                          <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span className="sm:hidden">Урамшуулал авах</span>
                          <span className="hidden sm:inline">
                            Урамшуулал ашиглан цаг захиалах
                          </span>
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
