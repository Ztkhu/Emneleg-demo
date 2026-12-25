import {
  CheckCircle2,
  Download,
  MoreVertical,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GRACEFUL_EASE } from './MotionPrimitives';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  onTriggerNativeInstall: () => Promise<boolean>;
}

export function PWAInstallModal({
  isOpen,
  onClose,
  isInstallable,
  isInstalled,
  isIOS,
  isAndroid,
  onTriggerNativeInstall,
}: PWAInstallModalProps) {
  const handleNativeClick = async () => {
    const accepted = await onTriggerNativeInstall();
    if (accepted) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="pwa-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: GRACEFUL_EASE }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 38, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 1.15, ease: GRACEFUL_EASE }}
            className="bg-white dark:bg-[#131F1B] w-full sm:max-w-lg max-h-[92dvh] rounded-t-3xl sm:rounded-2xl shadow-2xl shadow-slate-950/25 dark:shadow-black/60 ring-1 ring-slate-900/10 dark:ring-white/10 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>

        {/* Sticky Modal Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200/80 dark:border-[#22342E] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <motion.img
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.15, delay: 0.15, ease: GRACEFUL_EASE }}
              src="/pwa-192x192.png"
              alt="Таны эмнэлэг апп икон"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl shadow-md shadow-[#0F9D76]/25 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                Гар утасны апп хувилбар
              </p>
              <h2
                id="pwa-install-title"
                className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100 leading-snug break-words"
              >
                Утсанд апп болгож суулгах
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-[#283B35] text-slate-500 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#1A2A24] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-3.5 sm:p-6 overflow-y-auto flex-1 space-y-3 sm:space-y-4">
          {/* App Value Banner */}
          <div className="p-3 sm:p-4 rounded-2xl bg-[#E6F7F1]/75 dark:bg-emerald-950/35 ring-1 ring-[#0F9D76]/20 flex items-start gap-2.5 sm:gap-3">
            <Smartphone
              className="w-5 h-5 text-[#0F9D76] dark:text-emerald-400 mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div className="text-xs sm:text-sm">
              <p className="font-bold text-[#1E293B] dark:text-white">
                App Store / Play Store орохгүйгээр хэдхэн секундэд суулгаарай
              </p>
              <p className="hidden sm:block text-slate-600 dark:text-slate-300 mt-1 text-xs sm:text-sm leading-relaxed">
                Нүүр дэлгэц дээр апп икон болон суулгаснаар эмчийн сул цаг
                шалгах, захиалгаа харах болон эмнэлгийн хаяг руу 1 товшилтоор
                орно.
              </p>
            </div>
          </div>

          {isInstalled && (
            <div className="p-3 sm:p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Таны төхөөрөмж дээр апп хэлбэрээр суусан байна.</span>
            </div>
          )}

          {isInstallable && !isInstalled && (
            <button
              type="button"
              onClick={() => {
                void handleNativeClick();
              }}
              className="w-full min-h-[44px] sm:min-h-[52px] px-4 sm:px-5 py-2.5 sm:py-3 inline-flex items-center justify-center gap-2 sm:gap-2.5 text-sm sm:text-base font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
              <span>Шууд суулгах (Install App)</span>
            </button>
          )}

          {/* Platform Guides */}
          <div className="space-y-2.5 sm:space-y-3">
            {/* Android Card */}
            <div
              className={`p-3.5 sm:p-5 rounded-2xl ring-1 transition-colors ${
                isAndroid
                  ? 'bg-[#E6F7F1]/55 dark:bg-emerald-950/30 ring-[#0F9D76]/45'
                  : 'bg-[#F4F7F5] dark:bg-[#0E1714] ring-slate-200/80 dark:ring-[#243630]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-white">
                  Android (Chrome / Samsung)
                </h3>
                {isAndroid && (
                  <span className="text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                    Таны төхөөрөмж
                  </span>
                )}
              </div>
              <ol className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-white dark:bg-[#172520] text-[#0B7D5D] dark:text-emerald-400 font-bold text-xs inline-flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    1
                  </span>
                  <span>
                    Хөтчийн баруун дээд буланд байрлах{' '}
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white dark:bg-[#172520] font-bold text-[#1E293B] dark:text-white ring-1 ring-slate-900/10 dark:ring-white/10">
                      <MoreVertical className="w-3.5 h-3.5" aria-hidden="true" />
                      цэс
                    </span>{' '}
                    товчийг дарна уу.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-white dark:bg-[#172520] text-[#0B7D5D] dark:text-emerald-400 font-bold text-xs inline-flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    2
                  </span>
                  <span>
                    Гарч ирэх жагсаалтаас{' '}
                    <strong className="text-[#1E293B] dark:text-white">
                      “Add to Home screen / Install app”
                    </strong>{' '}
                    сонголтыг дарж суулгана.
                  </span>
                </li>
              </ol>
            </div>

            {/* iOS Safari Card */}
            <div
              className={`p-3.5 sm:p-5 rounded-2xl ring-1 transition-colors ${
                isIOS
                  ? 'bg-[#E6F7F1]/55 dark:bg-emerald-950/30 ring-[#0F9D76]/45'
                  : 'bg-[#F4F7F5] dark:bg-[#0E1714] ring-slate-200/80 dark:ring-[#243630]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-white">
                  iPhone / iPad (Safari)
                </h3>
                {isIOS && (
                  <span className="text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                    Таны төхөөрөмж
                  </span>
                )}
              </div>
              <ol className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-white dark:bg-[#172520] text-[#0B7D5D] dark:text-emerald-400 font-bold text-xs inline-flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    1
                  </span>
                  <span>
                    Safari хөтчийн доод хэсгийн{' '}
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-[#172520] font-bold text-[#1E293B] dark:text-white ring-1 ring-slate-900/10 dark:ring-white/10">
                      <Share className="w-3.5 h-3.5" aria-hidden="true" />
                      Share (↑)
                    </span>{' '}
                    товчийг дарна уу.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-white dark:bg-[#172520] text-[#0B7D5D] dark:text-emerald-400 font-bold text-xs inline-flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    2
                  </span>
                  <span>
                    Доош гүйлгээд{' '}
                    <strong className="text-[#1E293B] dark:text-white">
                      “Add to Home Screen”
                    </strong>{' '}
                    дарж нүүр дэлгэц дээрээ апп икон болгон байрлуулна.
                  </span>
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-slate-200/80 dark:border-[#22342E] bg-white dark:bg-[#131F1B] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] sm:min-h-[48px] px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-[#1E293B] dark:text-slate-100 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-xl transition-colors cursor-pointer"
          >
            Ойлголоо, хаах
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
