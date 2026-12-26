import { useState } from 'react';
import { ArrowLeft, KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { GRACEFUL_EASE } from './MotionPrimitives';
import { ThemeSwitch } from './ThemeSwitch';

export const ADMIN_DEMO_PIN = '1234';

interface AdminLockScreenProps {
  isDark: boolean;
  onToggleDark: () => void;
  onUnlockSuccess: () => void;
  onNavigateHome: () => void;
}

export function AdminLockScreen({
  isDark,
  onToggleDark,
  onUnlockSuccess,
  onNavigateHome,
}: AdminLockScreenProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleVerifyPin = (codeToCheck: string) => {
    const cleaned = codeToCheck.trim();
    if (cleaned.length < 4) {
      setError('4 оронтой PIN кодоо бүрэн оруулна уу.');
      return;
    }
    if (cleaned !== ADMIN_DEMO_PIN) {
      setError(`PIN код буруу байна. Туршилтын PIN: ${ADMIN_DEMO_PIN}`);
      return;
    }
    setError('');
    onUnlockSuccess();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerifyPin(pin);
  };

  const handleDigitTap = (digit: string) => {
    setError('');
    if (pin.length >= 4) return;
    const next = `${pin}${digit}`;
    setPin(next);
    if (next.length === 4) {
      handleVerifyPin(next);
    }
  };

  const handleBackspace = () => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimal Staff Gate Header */}
      <header className="fixed top-0 inset-x-0 z-40 bg-white/90 dark:bg-[#111C18]/92 backdrop-blur-xl">
        <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0F9D76] dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Үндсэн сайт руу буцах</span>
          </button>

          <ThemeSwitch isDark={isDark} onToggleDark={onToggleDark} />
        </div>
      </header>

      <div className="flex-1 pt-14 sm:pt-16 flex items-center justify-center px-3.5 sm:px-4 py-6 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.05, ease: GRACEFUL_EASE }}
          className="w-full max-w-md bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-3xl p-5 sm:p-8 shadow-[0_12px_36px_rgba(15,23,42,0.1)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.45)] space-y-4 sm:space-y-6"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(15,157,118,0.42)] mb-3 sm:mb-4">
              <LockKeyhole className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
            </div>
            <p className="text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
              Таны эмнэлэг · Дотоод систем
            </p>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] dark:text-white mt-0.5 sm:mt-1">
              Ажилтны нэвтрэх хэсэг
            </h1>
            <p className="hidden sm:block text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Хүлээн авах самбар болон цагийн бүртгэл рүү нэвтрэхийн тулд 4
              оронтой PIN кодоо оруулна уу.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="admin-pin-input"
                className="text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-200"
              >
                Нэвтрэх PIN код
              </label>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E6F7F1] dark:bg-emerald-950/60 text-[11px] font-bold text-[#0B7D5D] dark:text-emerald-300 tabular-nums">
                <KeyRound className="w-3 h-3 shrink-0" aria-hidden="true" />
                Туршилтын PIN: {ADMIN_DEMO_PIN}
              </span>
            </div>

            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              autoFocus
              value={pin}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                setPin(digits);
                setError('');
              }}
              placeholder="••••"
              className="w-full min-h-[48px] sm:min-h-[54px] px-4 py-2.5 sm:py-3 text-center font-mono text-2xl font-bold tracking-[0.55em] bg-[#F4F7F6] dark:bg-[#171F23] rounded-2xl text-[#1E293B] dark:text-white placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            />

            {error && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300 text-center"
              >
                {error}
              </div>
            )}

            {/* Quick Tap Numeric Keypad for Touch & Desktop */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigitTap(digit)}
                  className="h-11 sm:h-12 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] hover:bg-[#E6F7F1] dark:hover:bg-[#1D282C] text-base font-display font-bold text-[#1E293B] dark:text-slate-100 shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] transition-colors cursor-pointer tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPin('');
                  setError('');
                }}
                className="h-11 sm:h-12 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] hover:bg-slate-200/70 dark:hover:bg-[#1D282C] text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
              >
                Цэвэрлэх
              </button>
              <button
                type="button"
                onClick={() => handleDigitTap('0')}
                className="h-11 sm:h-12 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] hover:bg-[#E6F7F1] dark:hover:bg-[#1D282C] text-base font-display font-bold text-[#1E293B] dark:text-slate-100 shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] transition-colors cursor-pointer tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                className="h-11 sm:h-12 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300 shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
              >
                Устгах
              </button>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] sm:min-h-[50px] px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] hover:shadow-[0_6px_20px_rgba(5,150,105,0.4)] rounded-xl transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              Түгжээ тайлах
            </button>
          </form>

          <div className="pt-3 mt-1 rounded-xl bg-[#F4F7F6]/80 dark:bg-[#171F23]/75 px-3 py-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>Зөвхөн эмнэлгийн ажилтнууд нэвтэрнэ</span>
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
