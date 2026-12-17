import { useEffect, useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  PlusSquare,
  Share,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BrowserNotificationState,
  dismissNotificationPromptFor24h,
  getNotificationEnvironment,
  isNotificationPromptDismissed,
  NotificationEnvironment,
  showBrowserPromoNotification,
} from '../utils/notifications';
import { GRACEFUL_EASE } from './MotionPrimitives';

interface NotificationPromptProps {
  permissionState: BrowserNotificationState;
  onPermissionUpdated: (next: BrowserNotificationState) => void;
  onShowToast?: (message: string) => void;
  onOpenInstallGuide?: () => void;
}

export function NotificationPrompt({
  permissionState,
  onPermissionUpdated,
  onShowToast,
  onOpenInstallGuide,
}: NotificationPromptProps) {
  const [env, setEnv] = useState<NotificationEnvironment>(() =>
    getNotificationEnvironment()
  );
  const [isDismissed, setIsDismissed] = useState<boolean>(() =>
    isNotificationPromptDismissed()
  );
  const [isRequesting, setIsRequesting] = useState(false);
  const [justGranted, setJustGranted] = useState(false);

  useEffect(() => {
    setEnv(getNotificationEnvironment());
  }, [permissionState]);

  useEffect(() => {
    if (!justGranted) return;
    const timer = window.setTimeout(() => {
      setJustGranted(false);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [justGranted]);

  const handleDismiss = () => {
    dismissNotificationPromptFor24h();
    setIsDismissed(true);
  };

  // Synchronous user-gesture call to Notification.requestPermission() required by iOS Safari
  const handleEnableNotificationsClick = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      onPermissionUpdated('unsupported');
      return;
    }

    setIsRequesting(true);
    try {
      const resultOrPromise = Notification.requestPermission((cbResult) => {
        // Fallback for older callback-style WebKit implementations
        if (cbResult) {
          onPermissionUpdated(cbResult);
        }
      });

      if (resultOrPromise && typeof resultOrPromise.then === 'function') {
        void resultOrPromise
          .then((result) => {
            onPermissionUpdated(result);
            if (result === 'granted') {
              setJustGranted(true);
              onShowToast?.('Мэдэгдэл амжилттай идэвхжлээ!');
              void showBrowserPromoNotification({
                id: 'permission-welcome',
                title: 'Мэдэгдэл амжилттай идэвхжлээ!',
                type: 'Чухал мэдээлэл',
                message:
                  'Шинэ хямдрал, захиалгын хариу болон сануулгыг цаг алдалгүй авах болно.',
              });
            } else if (result === 'denied') {
              onShowToast?.(
                'Мэдэгдэл хаалттай байна. Хөтчийн эсвэл утасны Settings хэсгээс асаана уу.'
              );
            }
          })
          .finally(() => {
            setIsRequesting(false);
          });
      } else {
        setIsRequesting(false);
      }
    } catch {
      setIsRequesting(false);
      onPermissionUpdated(Notification.permission);
    }
  };

  const isIOSNonStandalone = env.isIOS && !env.isStandalone;
  const canPromptDirectPermission =
    env.isSupported &&
    permissionState === 'default' &&
    (env.isStandalone || !env.isIOS);
  const canShowIOSInstallGuide =
    isIOSNonStandalone &&
    env.supportsServiceWorker &&
    permissionState !== 'denied' &&
    permissionState !== 'granted';

  const shouldShowPrompt =
    justGranted ||
    (!isDismissed &&
      permissionState !== 'denied' &&
      (canPromptDirectPermission || canShowIOSInstallGuide));

  return (
    <AnimatePresence>
      {shouldShowPrompt && (
        <motion.aside
          key={justGranted ? 'notif-prompt-success' : 'notif-prompt-card'}
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.95, ease: GRACEFUL_EASE }}
          role="region"
          aria-label="Мэдэгдлийн сануулга"
          className="fixed bottom-[76px] md:bottom-5 left-3.5 sm:left-5 right-3.5 sm:right-auto sm:w-[390px] z-40"
        >
          <div className="bg-white/95 dark:bg-[#131F1B]/95 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 shadow-xl shadow-slate-900/15 dark:shadow-black/55 ring-1 ring-slate-900/10 dark:ring-white/10">
            {justGranted ? (
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/70 text-[#0F9D76] dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                    Мэдэгдэл амжилттай идэвхжлээ!
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Захиалга болон урамшууллын мэдээлэл шууд ирнэ.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#14B88A]/15 to-[#0B7D5D]/15 dark:from-[#14B88A]/20 dark:to-[#0B7D5D]/20 text-[#0B7D5D] dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    {canShowIOSInstallGuide ? (
                      <Share className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <BellRing className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                        {canShowIOSInstallGuide
                          ? 'iPhone / iPad мэдэгдэл идэвхжүүлэх'
                          : 'Мэдэгдэл асаах'}
                      </p>
                      <button
                        type="button"
                        onClick={handleDismiss}
                        aria-label="Мэдэгдлийн сануулга хаах"
                        className="w-7 h-7 -mr-1 -mt-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1D2D27] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {canShowIOSInstallGuide
                        ? "Мэдэгдэл хүлээн авахын тулд доорх Share (Дээшээ сум) товч дээр дараад 'Add to Home Screen' сонгож апп-аа утсан дээрээ суулгана уу."
                        : 'Шинэ хямдрал, захиалгын хариу болон сануулгыг цаг алдалгүй авахын тулд мэдэгдлээ асаана уу.'}
                    </p>
                  </div>
                </div>

                {canShowIOSInstallGuide ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F4F7F5] dark:bg-[#0E1714] border border-slate-200/80 dark:border-[#243630] text-[11px] sm:text-xs font-semibold text-[#1E293B] dark:text-slate-200">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-[#172520] ring-1 ring-slate-900/8 dark:ring-white/10 text-[#0B7D5D] dark:text-emerald-400 shrink-0">
                        <Share className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Share (↑)</span>
                      </span>
                      <span className="text-slate-400">→</span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-[#172520] ring-1 ring-slate-900/8 dark:ring-white/10 truncate">
                        <PlusSquare
                          className="w-3.5 h-3.5 text-[#0F9D76] dark:text-emerald-400 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">Add to Home Screen</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {onOpenInstallGuide && (
                        <button
                          type="button"
                          onClick={onOpenInstallGuide}
                          className="flex-1 min-h-[40px] px-3 py-2 text-xs font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.34)] rounded-xl transition-all cursor-pointer whitespace-nowrap"
                        >
                          Дэлгэрэнгүй заавар
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleDismiss}
                        className="min-h-[40px] px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Дараа
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isRequesting}
                      onClick={handleEnableNotificationsClick}
                      className="flex-1 min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_12px_rgba(15,157,118,0.38)] rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-60 whitespace-nowrap"
                    >
                      <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Мэдэгдэл асаах</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="min-h-[42px] px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Дараа
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
