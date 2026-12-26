import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  KeyRound,
  Phone,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GRACEFUL_EASE } from './MotionPrimitives';
import { MEDICAL_SERVICES } from '../data/clinicData';
import {
  DEMO_GOOGLE_ACCOUNTS,
  DEMO_VERIFICATION_CODE,
  isValidEmail,
  isValidMongolianPhone,
  normalizeMongolianPhone,
} from '../hooks/useAuth';
import { AuthUser, MedicalService, PendingBookingDraft } from '../types';
import {
  formatCompactSelectedDate,
  formatPhoneDisplay,
} from '../utils/dateUtils';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  pendingDraft: PendingBookingDraft | null;
  services?: MedicalService[];
  onPhoneAuth: (input: { phone: string; name?: string }) => AuthUser;
  onGmailAuth: (input: {
    email: string;
    name?: string;
    phone?: string;
  }) => AuthUser;
  onAuthSuccess: (user: AuthUser) => void;
}

type AuthMode = 'login' | 'signup';
type AuthMethod = 'phone' | 'gmail';

function GoogleLogoIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function GmailLogoIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M3.5 19.25H6.5V11.2L2 7.82v9.93c0 .83.67 1.5 1.5 1.5z"
        fill="#4285F4"
      />
      <path
        d="M17.5 19.25h3c.83 0 1.5-.67 1.5-1.5V7.82l-4.5 3.38v8.05z"
        fill="#34A853"
      />
      <path
        d="M17.5 5.45v5.75L22 7.82V6.35c0-1.85-2.12-2.9-3.6-1.8l-.9.9z"
        fill="#FBBC04"
      />
      <path
        d="M6.5 11.2V5.45l5.5 4.13 5.5-4.13v5.75L12 15.32 6.5 11.2z"
        fill="#EA4335"
      />
      <path
        d="M2 6.35v1.47l4.5 3.38V5.45l-.9-.9C4.12 3.45 2 4.5 2 6.35z"
        fill="#C5221F"
      />
    </svg>
  );
}

export function AuthModal({
  isOpen,
  onClose,
  pendingDraft,
  services = MEDICAL_SERVICES,
  onPhoneAuth,
  onGmailAuth,
  onAuthSuccess,
}: AuthModalProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [method, setMethod] = useState<AuthMethod>('phone');

  // Phone flow state
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [phoneStep, setPhoneStep] = useState<'input' | 'verify'>('input');
  const [otpInput, setOtpInput] = useState('');

  // Gmail flow state
  const [showCustomGmail, setShowCustomGmail] = useState(false);
  const [gmailEmail, setGmailEmail] = useState('');
  const [gmailName, setGmailName] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setPhoneStep('input');
    setOtpInput('');
    setShowCustomGmail(false);
    setGmailEmail('');
    setGmailName(pendingDraft?.patientName ?? '');
    setNameInput(pendingDraft?.patientName ?? '');
    setPhoneInput(pendingDraft?.patientPhone ?? '');
  }, [isOpen, pendingDraft]);

  const pendingService = pendingDraft
    ? services.find((s) => s.id === pendingDraft.serviceId)
    : null;

  const normalizedPhone = normalizeMongolianPhone(phoneInput);

  const handleRequestPhoneCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidMongolianPhone(phoneInput)) {
      setErrorMsg(
        '8 оронтой Монгол утасны дугаар оруулна уу (ж.нь: 8811 2233 эсвэл +976 88112233).'
      );
      return;
    }
    if (authMode === 'signup' && nameInput.trim().length < 2) {
      setErrorMsg('Бүртгүүлэхийн тулд овог, нэрээ оруулна уу.');
      return;
    }
    setErrorMsg('');
    setOtpInput('');
    setPhoneStep('verify');
  };

  const completePhoneVerification = (codeToCheck: string) => {
    const cleaned = codeToCheck.trim();
    if (cleaned.length < 4) {
      setErrorMsg('4 оронтой баталгаажуулах кодоо оруулна уу.');
      return;
    }
    if (cleaned !== DEMO_VERIFICATION_CODE) {
      setErrorMsg(
        `Код буруу байна. Туршилтын код: ${DEMO_VERIFICATION_CODE}`
      );
      return;
    }
    setErrorMsg('');
    const signedIn = onPhoneAuth({
      phone: normalizedPhone,
      name: nameInput.trim() || undefined,
    });
    onAuthSuccess(signedIn);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completePhoneVerification(otpInput);
  };

  const handleQuickDemoVerify = () => {
    setOtpInput(DEMO_VERIFICATION_CODE);
    completePhoneVerification(DEMO_VERIFICATION_CODE);
  };

  const handleDemoGooglePick = (acc: {
    name: string;
    email: string;
    phone?: string;
  }) => {
    setErrorMsg('');
    const signedIn = onGmailAuth({
      email: acc.email,
      name: acc.name,
      phone: acc.phone,
    });
    onAuthSuccess(signedIn);
  };

  const handleCustomGmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = gmailEmail.trim();
    if (!isValidEmail(cleanedEmail)) {
      setErrorMsg('Зөв Gmail эсвэл имэйл хаяг оруулна уу.');
      return;
    }
    if (authMode === 'signup' && gmailName.trim().length < 2) {
      setErrorMsg('Бүртгүүлэхийн тулд овог, нэрээ оруулна уу.');
      return;
    }
    setErrorMsg('');
    const signedIn = onGmailAuth({
      email: cleanedEmail,
      name: gmailName.trim() || undefined,
    });
    onAuthSuccess(signedIn);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: GRACEFUL_EASE }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 38, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 1.15, ease: GRACEFUL_EASE }}
            className="bg-white/95 dark:bg-[#12181B]/95 backdrop-blur-xl w-full max-w-md max-h-[92dvh] rounded-t-3xl sm:rounded-2xl shadow-[0_18px_48px_rgba(15,23,42,0.22)] dark:shadow-[0_18px_52px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden"
          >
        {/* Header */}
        <div className="shrink-0 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400">
              Таны эмнэлэг · Хэрэглэгчийн эрх
            </p>
            <h2
              id="auth-modal-title"
              className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white leading-snug break-words"
            >
              Нэвтрэх / Бүртгүүлэх
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="w-10 h-10 rounded-xl bg-[#F4F7F6] dark:bg-[#1A2226] text-slate-500 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white hover:bg-[#E6F7F1] dark:hover:bg-[#222C31] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-6 space-y-3.5 sm:space-y-4 overflow-y-auto flex-1 overscroll-contain">
          {/* Pending Booking Preservation Banner */}
          {pendingDraft && (
            <div
              role="status"
              className="p-3 sm:p-3.5 rounded-2xl bg-[#E6F7F1]/90 dark:bg-emerald-950/50 space-y-1.5 sm:space-y-2"
            >
              <div className="flex items-start gap-2.5">
                <CalendarCheck2
                  className="w-4 h-4 sm:w-5 sm:h-5 text-[#0F9D76] dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-200 leading-relaxed">
                  <span className="sm:hidden">
                    Цагаа баталгаажуулахын тулд нэвтэрнэ үү.
                  </span>
                  <span className="hidden sm:inline">
                    Захиалгаа баталгаажуулахын тулд утасны дугаар эсвэл Gmail-ээр
                    нэвтэрнэ үү. Таны сонгосон цаг хадгалагдсан.
                  </span>
                </p>
              </div>
              <div className="pl-7 text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums space-y-0.5">
                <p>
                  {formatCompactSelectedDate(pendingDraft.date)} ·{' '}
                  <span className="font-bold text-[#1E293B] dark:text-white">
                    {pendingDraft.times.join(', ')}
                  </span>
                </p>
                {pendingService && (
                  <p className="text-slate-600 dark:text-slate-400 break-words leading-snug">
                    {pendingService.name}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Mode Toggle: Sign In vs Sign Up */}
          <div
            role="tablist"
            aria-label="Горим сонгох"
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              onClick={() => {
                setAuthMode('login');
                setErrorMsg('');
              }}
              className={`min-h-[40px] sm:min-h-[42px] px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white dark:bg-[#192A24] text-[#0B7D5D] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
              }`}
            >
              Нэвтрэх
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'signup'}
              onClick={() => {
                setAuthMode('signup');
                setErrorMsg('');
              }}
              className={`min-h-[40px] sm:min-h-[42px] px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                authMode === 'signup'
                  ? 'bg-white dark:bg-[#192A24] text-[#0B7D5D] dark:text-emerald-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Бүртгүүлэх</span>
            </button>
          </div>

          {/* Auth Method Selector: Phone vs Gmail */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMethod('phone');
                setErrorMsg('');
              }}
              className={`min-h-[42px] sm:min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                method === 'phone'
                  ? 'bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-300 shadow-[0_2px_10px_rgba(5,150,105,0.14)]'
                  : 'bg-[#F4F7F6] dark:bg-[#171F23] text-slate-600 dark:text-slate-300 hover:bg-[#EAF3F0] dark:hover:bg-[#1E272C]'
              }`}
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Утасны дугаар</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMethod('gmail');
                setErrorMsg('');
              }}
              className={`min-h-[42px] sm:min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                method === 'gmail'
                  ? 'bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#1E293B] dark:text-white shadow-[0_2px_10px_rgba(5,150,105,0.14)]'
                  : 'bg-[#F4F7F6] dark:bg-[#171F23] text-slate-600 dark:text-slate-300 hover:bg-[#EAF3F0] dark:hover:bg-[#1E272C]'
              }`}
            >
              <GmailLogoIcon />
              <span>Gmail</span>
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-rose-50/95 dark:bg-rose-950/55 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300"
            >
              {errorMsg}
            </div>
          )}

          {/* METHOD 1: Phone Number Sign-In / Sign-Up */}
          {method === 'phone' && (
            <>
              {phoneStep === 'input' ? (
                <form onSubmit={handleRequestPhoneCode} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="block text-sm font-medium text-[#1E293B] dark:text-slate-200 mb-1.5"
                    >
                      Утасны дугаар *
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => {
                        setPhoneInput(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Жишээ нь: 8811-2233"
                      className="w-full min-h-[44px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-phone-name"
                      className="block text-xs sm:text-sm font-medium text-[#1E293B] dark:text-slate-200 mb-1.5"
                    >
                      {authMode === 'signup'
                        ? 'Таны овог, нэр *'
                        : 'Таны нэр (шинэ хэрэглэгч бол)'}
                    </label>
                    <input
                      id="auth-phone-name"
                      type="text"
                      required={authMode === 'signup'}
                      value={nameInput}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Жишээ нь: Б. Алтанцэцэг"
                      className="w-full min-h-[44px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[44px] sm:min-h-[50px] px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer"
                  >
                    Баталгаажуулах код авах
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifySubmit} className="space-y-3.5">
                  <div className="p-3 sm:p-3.5 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="min-w-0">
                      <p className="text-slate-500 dark:text-slate-400">
                        Код илгээсэн дугаар
                      </p>
                      <p className="font-bold text-[#1E293B] dark:text-white tabular-nums mt-0.5">
                        +976 {formatPhoneDisplay(normalizedPhone)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneStep('input');
                        setErrorMsg('');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400 hover:underline shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Өөрчлөх</span>
                    </button>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                      <label
                        htmlFor="auth-otp"
                        className="text-xs sm:text-sm font-medium text-[#1E293B] dark:text-slate-200"
                      >
                        4 оронтой код
                      </label>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7F1] dark:bg-emerald-950/60 text-[11px] font-bold text-[#0B7D5D] dark:text-emerald-300 tabular-nums">
                        <KeyRound className="w-3 h-3" aria-hidden="true" />
                        Туршилтын код: {DEMO_VERIFICATION_CODE}
                      </span>
                    </div>
                    <input
                      id="auth-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      autoFocus
                      value={otpInput}
                      onChange={(e) => {
                        setOtpInput(e.target.value.replace(/\D/g, ''));
                        setErrorMsg('');
                      }}
                      placeholder="1234"
                      className="w-full min-h-[46px] sm:min-h-[50px] px-4 py-2 text-center font-mono text-xl font-bold tracking-[0.35em] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[44px] sm:min-h-[50px] px-4 sm:px-5 py-2.5 sm:py-3 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {authMode === 'signup'
                        ? 'Баталгаажуулж бүртгүүлэх'
                        : 'Баталгаажуулж нэвтрэх'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleQuickDemoVerify}
                    className="w-full min-h-[42px] sm:min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-[#0F9D76]/15 hover:bg-[#D2F2E5] dark:hover:bg-[#0F9D76]/25 rounded-xl transition-colors cursor-pointer"
                  >
                    Туршилтын код ({DEMO_VERIFICATION_CODE})-оор шууд нэвтрэх
                  </button>
                </form>
              )}
            </>
          )}

          {/* METHOD 2: Gmail / Google Sign-In */}
          {method === 'gmail' && (
            <div className="space-y-3.5">
              {!showCustomGmail ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleDemoGooglePick(DEMO_GOOGLE_ACCOUNTS[0])}
                    className="w-full min-h-[44px] sm:min-h-[52px] px-4 py-2.5 sm:py-3 rounded-xl bg-white dark:bg-[#171F23] hover:bg-[#F4F7F6] dark:hover:bg-[#1E272C] shadow-[0_2px_12px_rgba(15,23,42,0.08)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.32)] flex items-center justify-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                  >
                    <GoogleLogoIcon />
                    <span>Google-ээр үргэлжлүүлэх</span>
                  </button>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Хурдан сонгох (Туршилтын бүртгэл):
                    </p>
                    <div className="space-y-2">
                      {DEMO_GOOGLE_ACCOUNTS.map((acc) => (
                        <button
                          key={acc.email}
                          type="button"
                          onClick={() => handleDemoGooglePick(acc)}
                          className="w-full p-2.5 sm:p-3 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] hover:bg-[#E6F7F1] dark:hover:bg-[#1E272C] shadow-[0_1px_6px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                        >
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-[#E6F7F1] dark:bg-emerald-950/70 text-[#0B7D5D] dark:text-emerald-300 font-bold text-sm flex items-center justify-center shrink-0">
                              {acc.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#1E293B] dark:text-white leading-snug break-words">
                                {acc.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 break-all leading-snug">
                                {acc.email}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-[#0F9D76] dark:text-emerald-400 shrink-0">
                            Сонгох
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowCustomGmail(true);
                      setErrorMsg('');
                    }}
                    className="w-full min-h-[42px] sm:min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B7D5D] dark:hover:text-emerald-300 bg-slate-100/80 dark:bg-[#192823] rounded-xl transition-colors cursor-pointer"
                  >
                    Өөр Gmail хаягаар {authMode === 'signup' ? 'бүртгүүлэх' : 'нэвтрэх'}
                  </button>
                </>
              ) : (
                <form onSubmit={handleCustomGmailSubmit} className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Gmail хаягаа оруулах
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCustomGmail(false);
                        setErrorMsg('');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Жагсаалт руу</span>
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-gmail-email"
                      className="block text-xs sm:text-sm font-medium text-[#1E293B] dark:text-slate-200 mb-1.5"
                    >
                      Gmail хаяг *
                    </label>
                    <input
                      id="auth-gmail-email"
                      type="email"
                      required
                      value={gmailEmail}
                      onChange={(e) => {
                        setGmailEmail(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="name@gmail.com"
                      className="w-full min-h-[44px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-gmail-name"
                      className="block text-xs sm:text-sm font-medium text-[#1E293B] dark:text-slate-200 mb-1.5"
                    >
                      {authMode === 'signup'
                        ? 'Таны овог, нэр *'
                        : 'Таны нэр (заавал биш)'}
                    </label>
                    <input
                      id="auth-gmail-name"
                      type="text"
                      required={authMode === 'signup'}
                      value={gmailName}
                      onChange={(e) => {
                        setGmailName(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Жишээ нь: Б. Тэмүүлэн"
                      className="w-full min-h-[44px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[44px] sm:min-h-[50px] px-4 sm:px-5 py-2.5 sm:py-3 inline-flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer"
                  >
                    <GoogleLogoIcon />
                    <span>
                      {authMode === 'signup'
                        ? 'Gmail-ээр бүртгүүлэх'
                        : 'Gmail-ээр нэвтрэх'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          )}

          <p className="pt-2 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck
              className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span>
              Таны нэвтрэлт болон сонгосон цагийн мэдээлэл аюулгүй хадгалагдана.
            </span>
          </p>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
