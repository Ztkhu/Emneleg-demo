import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BellOff,
  CalendarDays,
  CheckCircle2,
  Clock,
  Share,
  Tag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DOCTORS,
  MEDICAL_SERVICES,
  SERVICE_CATEGORIES,
  TIME_SLOTS,
} from '../data/clinicData';
import {
  Appointment,
  AuthUser,
  BookingPrefill,
  ClinicBusinessSettings,
  MedicalService,
  PendingBookingDraft,
  ServiceCategory,
} from '../types';
import {
  DEFAULT_BUSINESS_SETTINGS,
  isWeekdayClosed,
} from '../utils/clinicSettingsUtils';
import {
  DayOption,
  formatMnt,
  formatMongolianDate,
  formatPhoneDisplay,
} from '../utils/dateUtils';
import {
  BrowserNotificationState,
  getNotificationEnvironment,
  showBrowserPromoNotification,
} from '../utils/notifications';
import { CompactCalendarDatePicker } from './CompactCalendarDatePicker';
import { AnimatedNumber, GRACEFUL_EASE } from './MotionPrimitives';
import { StatusLabel } from './StatusLabel';
import { TimeSlotChipGrid } from './TimeSlotChipGrid';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefill: BookingPrefill | null;
  days: DayOption[];
  appointments: Appointment[];
  services?: MedicalService[];
  timeSlots?: string[];
  businessSettings?: ClinicBusinessSettings;
  currentUser: AuthUser | null;
  onRequireAuthForBooking: (draft: PendingBookingDraft) => void;
  onConfirmBooking: (input: {
    serviceId: string;
    doctorId: string;
    date: string;
    times: string[];
    patientName: string;
    patientPhone: string;
    notes: string;
    source: 'Онлайн' | 'Утас / Хүлээн авах';
    promoCode?: string;
  }) => Appointment[];
  onViewInSchedule: (appointment: Appointment) => void;
  permissionState: BrowserNotificationState;
  onPermissionUpdated: (next: BrowserNotificationState) => void;
  onShowToast?: (message: string) => void;
}

export function BookingModal({
  isOpen,
  onClose,
  prefill,
  days,
  appointments,
  services = MEDICAL_SERVICES,
  timeSlots = TIME_SLOTS,
  businessSettings = DEFAULT_BUSINESS_SETTINGS,
  currentUser,
  onRequireAuthForBooking,
  onConfirmBooking,
  onViewInSchedule,
  permissionState,
  onPermissionUpdated,
  onShowToast,
}: BookingModalProps) {
  const serviceCatalog = services.length > 0 ? services : MEDICAL_SERVICES;
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [categoryFilter, setCategoryFilter] = useState<
    'Бүгд' | ServiceCategory
  >('Бүгд');
  const [serviceId, setServiceId] = useState<string>(serviceCatalog[0].id);
  const [doctorId, setDoctorId] = useState<string>(DOCTORS[0].id);
  const [date, setDate] = useState<string>(days[0]?.dateStr ?? '');
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | undefined>(
    undefined
  );
  const [appliedPromoTitle, setAppliedPromoTitle] = useState<
    string | undefined
  >(undefined);
  const [formError, setFormError] = useState('');
  const [confirmedAppointments, setConfirmedAppointments] = useState<
    Appointment[]
  >([]);
  const [justGrantedPush, setJustGrantedPush] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormError('');
    setCategoryFilter('Бүгд');
    setJustGrantedPush(false);

    const initialDate = prefill?.date ?? days[0]?.dateStr ?? '';
    setDate(initialDate);

    const initialTimes =
      prefill?.times && prefill.times.length > 0
        ? prefill.times
        : prefill?.time
          ? [prefill.time]
          : [];

    setPatientName(prefill?.patientName ?? currentUser?.name ?? '');
    setPatientPhone(prefill?.patientPhone ?? currentUser?.phone ?? '');
    setNotes(prefill?.notes ?? '');
    setAppliedPromoCode(prefill?.promoCode);
    setAppliedPromoTitle(prefill?.promoTitle);

    if (
      prefill?.confirmedAppointments &&
      prefill.confirmedAppointments.length > 0
    ) {
      if (prefill.serviceId) setServiceId(prefill.serviceId);
      if (prefill.doctorId) setDoctorId(prefill.doctorId);
      setSelectedTimes(initialTimes);
      setConfirmedAppointments(prefill.confirmedAppointments);
      setStep(4);
      return;
    }

    setConfirmedAppointments([]);

    if (prefill?.serviceId) {
      const srv = serviceCatalog.find((s) => s.id === prefill.serviceId);
      if (srv) {
        setServiceId(srv.id);
        setDoctorId(prefill.doctorId ?? srv.doctorIds[0] ?? DOCTORS[0].id);
      }
      setSelectedTimes(initialTimes);
      setStep(prefill.initialStep ?? 2);
    } else if (prefill?.doctorId && initialTimes.length > 0) {
      const doc = DOCTORS.find((d) => d.id === prefill.doctorId);
      const matchingService = serviceCatalog.find((s) =>
        s.doctorIds.includes(prefill.doctorId!)
      );
      setDoctorId(doc?.id ?? DOCTORS[0].id);
      if (matchingService) {
        setServiceId(matchingService.id);
      }
      setSelectedTimes(initialTimes);
      setStep(prefill.initialStep ?? 1);
    } else if (prefill?.doctorId) {
      const matchingService = serviceCatalog.find((s) =>
        s.doctorIds.includes(prefill.doctorId!)
      );
      setDoctorId(prefill.doctorId);
      if (matchingService) setServiceId(matchingService.id);
      setSelectedTimes([]);
      setStep(prefill.initialStep ?? 1);
    } else {
      setServiceId(serviceCatalog[0].id);
      setDoctorId(serviceCatalog[0].doctorIds[0] ?? DOCTORS[0].id);
      setSelectedTimes([]);
      setStep(prefill?.initialStep ?? 1);
    }
  }, [isOpen, prefill, days, currentUser, serviceCatalog]);

  const selectedService = useMemo(
    () =>
      serviceCatalog.find((s) => s.id === serviceId) ?? serviceCatalog[0],
    [serviceId, serviceCatalog]
  );

  const selectedDoctor = useMemo(
    () => DOCTORS.find((d) => d.id === doctorId) ?? DOCTORS[0],
    [doctorId]
  );

  const availableDoctorsForService = useMemo(() => {
    const matches = DOCTORS.filter((d) =>
      selectedService.doctorIds.includes(d.id)
    );
    return matches.length > 0 ? matches : DOCTORS;
  }, [selectedService]);

  const selectedDateClosed = useMemo(
    () => isWeekdayClosed(date, businessSettings),
    [date, businessSettings]
  );

  const bookedTimesForDoctorDate = useMemo(() => {
    return new Set(
      appointments
        .filter(
          (a) =>
            a.doctorId === doctorId &&
            a.date === date &&
            a.status !== 'Цуцлагдсан'
        )
        .map((a) => a.time)
    );
  }, [appointments, doctorId, date]);

  const filteredServices = useMemo(() => {
    if (categoryFilter === 'Бүгд') return serviceCatalog;
    return serviceCatalog.filter((s) => s.category === categoryFilter);
  }, [categoryFilter, serviceCatalog]);

  const handleSelectService = (srvId: string) => {
    setServiceId(srvId);
    const srv = serviceCatalog.find((s) => s.id === srvId);
    if (srv && !srv.doctorIds.includes(doctorId)) {
      setDoctorId(srv.doctorIds[0] ?? DOCTORS[0].id);
      setSelectedTimes([]);
    }
  };

  const handleSelectDoctor = (docId: string) => {
    setDoctorId(docId);
    const bookedForNextDoctor = new Set(
      appointments
        .filter(
          (a) =>
            a.doctorId === docId &&
            a.date === date &&
            a.status !== 'Цуцлагдсан'
        )
        .map((a) => a.time)
    );
    setSelectedTimes((prev) =>
      prev.filter((slot) => !bookedForNextDoctor.has(slot))
    );
  };

  const handleSelectDate = (nextDate: string) => {
    setDate(nextDate);
    if (isWeekdayClosed(nextDate, businessSettings)) {
      setSelectedTimes([]);
      return;
    }
    const bookedForNextDate = new Set(
      appointments
        .filter(
          (a) =>
            a.doctorId === doctorId &&
            a.date === nextDate &&
            a.status !== 'Цуцлагдсан'
        )
        .map((a) => a.time)
    );
    setSelectedTimes((prev) =>
      prev.filter((slot) => !bookedForNextDate.has(slot))
    );
  };

  const handleToggleTime = (slot: string) => {
    setFormError('');
    setSelectedTimes((prev) => {
      if (prev.includes(slot)) {
        return prev.filter((t) => t !== slot);
      }
      return [...prev, slot].sort(
        (a, b) => timeSlots.indexOf(a) - timeSlots.indexOf(b)
      );
    });
  };

  const handleProceedToStep3 = () => {
    if (selectedDateClosed) {
      setFormError('Энэ өдөр эмнэлэг амарна. Өөр ажлын өдөр сонгоно уу.');
      return;
    }
    const validTimes = selectedTimes.filter(
      (t) => !bookedTimesForDoctorDate.has(t)
    );
    if (validTimes.length === 0) {
      setFormError('Та эхлээд боломжит сул цагаас сонгоно уу.');
      return;
    }
    setSelectedTimes(validTimes);
    setFormError('');
    setStep(3);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = patientName.trim();
    const digitsOnly = patientPhone.replace(/\D/g, '');
    const validTimes = selectedTimes.filter(
      (t) => !bookedTimesForDoctorDate.has(t)
    );

    if (validTimes.length === 0) {
      setFormError('Сонгосон цаг захиалагдсан байна. Өөр цаг сонгоно уу.');
      setStep(2);
      return;
    }

    if (!currentUser && prefill?.source !== 'Утас / Хүлээн авах') {
      setFormError('');
      onRequireAuthForBooking({
        origin: 'modal',
        serviceId: selectedService.id,
        doctorId: selectedDoctor.id,
        date,
        times: validTimes,
        patientName: cleanedName,
        patientPhone: digitsOnly,
        notes: notes.trim(),
        source: prefill?.source ?? 'Онлайн',
        promoCode: appliedPromoCode,
        promoTitle: appliedPromoTitle,
      });
      return;
    }

    if (cleanedName.length < 2) {
      setFormError('Үйлчлүүлэгчийн овог, нэрийг зөв оруулна уу.');
      return;
    }
    if (digitsOnly.length < 8) {
      setFormError('8 оронтой утасны дугаар оруулна уу (ж.нь: 99112233).');
      return;
    }

    setFormError('');
    const createdList = onConfirmBooking({
      serviceId: selectedService.id,
      doctorId: selectedDoctor.id,
      date,
      times: validTimes,
      patientName: cleanedName,
      patientPhone: digitsOnly,
      notes: notes.trim(),
      source: prefill?.source ?? 'Онлайн',
      promoCode: appliedPromoCode,
    });
    setConfirmedAppointments(createdList);
    setStep(4);
  };

  const handleResetNewBooking = () => {
    setConfirmedAppointments([]);
    setJustGrantedPush(false);
    setPatientName('');
    setPatientPhone('');
    setNotes('');
    setSelectedTimes([]);
    setFormError('');
    setStep(1);
  };

  // Call Notification.requestPermission() directly inside click handler for iOS gesture compliance
  const handleEnableBookingNotifications = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      onPermissionUpdated('unsupported');
      return;
    }
    try {
      const resultOrPromise = Notification.requestPermission((cbResult) => {
        if (cbResult) {
          onPermissionUpdated(cbResult);
        }
      });
      if (resultOrPromise && typeof resultOrPromise.then === 'function') {
        void resultOrPromise.then((result) => {
          onPermissionUpdated(result);
          if (result === 'granted') {
            setJustGrantedPush(true);
            onShowToast?.('Мэдэгдэл амжилттай идэвхжлээ!');
            void showBrowserPromoNotification({
              id: 'booking-permission-welcome',
              title: 'Мэдэгдэл амжилттай идэвхжлээ!',
              type: 'Чухал мэдээлэл',
              message:
                'Таны захиалгын баталгаажуулалт болон сануулга шууд ирэх болно.',
            });
          } else if (result === 'denied') {
            onShowToast?.(
              'Мэдэгдэл хаалттай байна. Утасны Settings → Таны эмнэлэг → Notifications хэсгээс асаана уу.'
            );
          }
        });
      }
    } catch {
      onPermissionUpdated(Notification.permission);
    }
  };

  const notifEnv = getNotificationEnvironment();
  const showBookingPushOptIn =
    permissionState === 'default' &&
    notifEnv.isSupported &&
    (notifEnv.isStandalone || !notifEnv.isIOS);
  const showBookingIOSGuide =
    notifEnv.isIOS &&
    !notifEnv.isStandalone &&
    notifEnv.supportsServiceWorker &&
    permissionState !== 'denied' &&
    permissionState !== 'granted';

  const stepsMeta = [
    { num: 1, label: 'Үйлчилгээ' },
    { num: 2, label: 'Эмч ба Цаг' },
    { num: 3, label: 'Мэдээлэл' },
    { num: 4, label: 'Баталгаажуулалт' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="booking-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: GRACEFUL_EASE }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.96 }}
            transition={{ duration: 1.15, ease: GRACEFUL_EASE }}
            className="bg-white/95 dark:bg-[#12181B]/95 backdrop-blur-xl w-full max-w-2xl max-h-[92dvh] rounded-t-3xl sm:rounded-2xl shadow-[0_18px_48px_rgba(15,23,42,0.22)] dark:shadow-[0_18px_52px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden"
          >
        {/* Modal Header */}
        <div className="shrink-0 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-[#0B7D5D] dark:text-emerald-400">
              Таны эмнэлэг
            </p>
            <h2
              id="booking-modal-title"
              className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100 leading-snug break-words"
            >
              {prefill?.source === 'Утас / Хүлээн авах'
                ? 'Шууд цаг бүртгэх (Хүлээн авах)'
                : 'Онлайн цаг захиалах'}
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

        {/* 4-Step Progress Bar */}
        <div className="shrink-0 px-3.5 sm:px-6 py-2.5 sm:py-3 bg-[#F4F7F6] dark:bg-[#171F23]">
          <div className="grid grid-cols-4 gap-2">
            {stepsMeta.map((s) => {
              const isCurrent = step === s.num;
              const isDone = step > s.num;
              return (
                <div key={s.num} className="flex flex-col gap-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      isCurrent || isDone
                        ? 'bg-gradient-to-r from-[#14B88A] to-[#0B7D5D]'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                  <span
                    className={`text-[10px] sm:text-xs font-medium leading-tight break-words ${
                      isCurrent
                        ? 'text-[#0B7D5D] dark:text-emerald-400'
                        : isDone
                          ? 'text-[#1E293B] dark:text-slate-200'
                          : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {s.num}. {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-3.5 sm:p-7 overflow-y-auto flex-1 overscroll-contain">
          {(appliedPromoCode || appliedPromoTitle) && step < 4 && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#E6F7F1]/90 dark:bg-emerald-950/50 shadow-[0_2px_10px_rgba(5,150,105,0.08)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B7D5D] dark:text-emerald-300">
                <Tag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Урамшуулал: {appliedPromoTitle ?? 'Хөнгөлөлтийн эрх'}
                </span>
              </span>
              {appliedPromoCode && (
                <span className="font-mono font-bold text-[#0B7D5D] dark:text-emerald-300">
                  Код: {appliedPromoCode}
                </span>
              )}
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mb-5 px-4 py-3.5 rounded-xl bg-rose-50/95 dark:bg-rose-950/55 shadow-[0_2px_10px_rgba(225,29,72,0.08)] text-sm font-medium text-rose-700 dark:text-rose-300"
            >
              {formError}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* STEP 1: Select Service */}
            {step === 1 && (
              <motion.div
                key="booking-step-1"
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.75, ease: GRACEFUL_EASE }}
              >
              <h3 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white mb-2.5 sm:mb-1">
                Үйлчилгээ сонгох
              </h3>
              <p className="hidden sm:block text-sm text-slate-600 dark:text-slate-300 mb-5">
                Үйлчилгээгээ сонгосноор хугацаа болон жишиг төлбөр автоматаар
                тооцогдоно.
              </p>

              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1 sm:pb-0 mb-3.5 sm:mb-5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('Бүгд')}
                  className={`min-h-[40px] px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    categoryFilter === 'Бүгд'
                      ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.34)]'
                      : 'bg-slate-100 dark:bg-[#192823] text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                  }`}
                >
                  Бүгд
                </button>
                {SERVICE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`min-h-[40px] px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      categoryFilter === cat
                        ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.34)]'
                        : 'bg-slate-100 dark:bg-[#192823] text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                {filteredServices.map((srv) => {
                  const selected = srv.id === serviceId;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => handleSelectService(srv.id)}
                      className={`w-full text-left p-3.5 sm:p-5 rounded-xl transition-all cursor-pointer flex items-start justify-between gap-3 sm:gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                        selected
                          ? 'bg-[#E6F7F1] dark:bg-emerald-950/55 shadow-[0_4px_16px_rgba(5,150,105,0.16)]'
                          : 'bg-[#F4F7F6] dark:bg-[#171F23] shadow-[0_2px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.28)] hover:bg-[#EAF3F0] dark:hover:bg-[#1E272C]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                          {srv.category}
                        </p>
                        <p className="font-bold text-sm sm:text-base text-[#1E293B] dark:text-white mt-0.5">
                          {srv.name}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 leading-relaxed break-words">
                          {srv.description}
                        </p>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <p className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-white">
                          {formatMnt(srv.priceMnt)}
                        </p>
                        <p className="text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                          {srv.durationMin} мин
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 2: Doctor, Date & Time */}
          {step === 2 && (
            <motion.div
              key="booking-step-2"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.75, ease: GRACEFUL_EASE }}
              className="space-y-4 sm:space-y-5"
            >
              <div className="p-3 sm:p-3.5 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-xs sm:text-sm">
                <div className="min-w-0">
                  <span className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
                    Сонгосон үйлчилгээ
                  </span>
                  <span className="font-semibold text-[#1E293B] dark:text-slate-100 break-words">
                    {selectedService.name}
                  </span>
                </div>
                <span className="font-semibold text-[#0B7D5D] dark:text-emerald-400 tabular-nums whitespace-nowrap shrink-0">
                  {selectedService.durationMin} мин ·{' '}
                  {formatMnt(selectedService.priceMnt)}
                </span>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-slate-100 mb-2">
                  Эмч сонгох
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                  {availableDoctorsForService.map((doc) => {
                    const active = doc.id === doctorId;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => handleSelectDoctor(doc.id)}
                        className={`p-2.5 sm:p-3 rounded-xl text-left transition-all cursor-pointer flex items-center gap-2.5 sm:gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                          active
                            ? 'bg-[#E6F7F1] dark:bg-emerald-950/55 shadow-[0_4px_14px_rgba(5,150,105,0.16)]'
                            : 'bg-[#F4F7F6] dark:bg-[#171F23] shadow-[0_2px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.28)] hover:bg-[#EAF3F0] dark:hover:bg-[#1E272C]'
                        }`}
                      >
                        <img
                          src={doc.imageUrl}
                          alt={doc.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover object-top shrink-0 bg-[#E6F7F1] dark:bg-[#1C2D27]"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                            {doc.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug break-words">
                            {doc.specialty} · {doc.room}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-[#F8FAF9] dark:bg-[#161D21] shadow-[inset_0_1px_4px_rgba(15,23,42,0.03)] p-3 sm:p-4 space-y-3.5 sm:space-y-4">
                <CompactCalendarDatePicker
                  selectedDate={date}
                  onSelectDate={(nextDate) => {
                    handleSelectDate(nextDate);
                    setFormError('');
                  }}
                  getOpenCountForDay={(dStr) => {
                    if (isWeekdayClosed(dStr, businessSettings)) return 0;
                    const booked = appointments.filter(
                      (a) =>
                        a.doctorId === doctorId &&
                        a.date === dStr &&
                        a.status !== 'Цуцлагдсан'
                    ).length;
                    return Math.max(0, timeSlots.length - booked);
                  }}
                />

                <div className="pt-2 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-slate-100">
                      Цаг сонгох
                    </label>
                    <span className="text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400 tabular-nums">
                      {formatMongolianDate(date)}
                    </span>
                  </div>

                  <TimeSlotChipGrid
                    selectedTimes={selectedTimes}
                    onToggleTime={handleToggleTime}
                    isSlotBooked={(slot) => bookedTimesForDoctorDate.has(slot)}
                    timeSlots={timeSlots}
                    isDayClosed={selectedDateClosed}
                  />

                  {selectedTimes.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                        Сонгосон ({selectedTimes.length} цаг):{' '}
                        {selectedTimes.join(', ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedTimes([])}
                        className="font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                      >
                        Цэвэрлэх
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Patient Info */}
          {step === 3 && (
            <motion.form
              key="booking-step-3"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.75, ease: GRACEFUL_EASE }}
              id="patient-info-form"
              onSubmit={handleSubmitBooking}
              className="space-y-3.5 sm:space-y-4"
            >
              <div className="p-3 sm:p-4 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] text-xs sm:text-sm space-y-1">
                <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                  {selectedService.name}
                </p>
                <p className="text-slate-600 dark:text-slate-300 tabular-nums">
                  {selectedDoctor.name} ({selectedDoctor.room}) ·{' '}
                  {formatMongolianDate(date)} · {selectedTimes.join(', ')}
                </p>
                <p className="text-xs font-medium text-[#0B7D5D] dark:text-emerald-400 tabular-nums">
                  {selectedService.durationMin * selectedTimes.length} мин ·{' '}
                  {formatMnt(selectedService.priceMnt * selectedTimes.length)}
                  {selectedTimes.length > 1
                    ? ` (${selectedTimes.length} цаг)`
                    : ''}
                </p>
              </div>

              <div>
                <label
                  htmlFor="patient-name"
                  className="block text-xs sm:text-sm font-medium text-[#1E293B] dark:text-slate-200 mb-1.5"
                >
                  Үйлчлүүлэгчийн овог, нэр *
                </label>
                <input
                  id="patient-name"
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Жишээ нь: Б. Алтанцэцэг"
                  className="w-full min-h-[44px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                />
              </div>

              <div>
                <label
                  htmlFor="patient-phone"
                  className="block text-xs sm:text-sm font-medium text-[#1E293B] dark:text-slate-200 mb-1.5"
                >
                  Холбоо барих утасны дугаар *
                </label>
                <input
                  id="patient-phone"
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="Жишээ нь: 9911-2233"
                  className="w-full min-h-[44px] sm:min-h-[48px] px-3.5 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="patient-notes"
                  className="block text-xs sm:text-sm font-medium text-[#1E293B] dark:text-slate-200 mb-1.5"
                >
                  Шинж тэмдэг / Тэмдэглэл
                </label>
                <textarea
                  id="patient-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Жишээ нь: Сүүлийн 3 хоног хоолой хөндүүрлэж байгаа..."
                  className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 resize-none"
                />
              </div>
            </motion.form>
          )}

          {/* STEP 4: Confirmation Screen */}
          {step === 4 && confirmedAppointments.length > 0 && (
            <motion.div
              key="booking-step-4"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.95, ease: GRACEFUL_EASE }}
              className="py-1 sm:py-2"
            >
              <div className="flex flex-col items-center text-center mb-4 sm:mb-6">
                <motion.div
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1.0, delay: 0.15, ease: GRACEFUL_EASE }}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mb-2.5 sm:mb-3 ${
                    confirmedAppointments[0].status === 'Хүлээгдэж буй'
                      ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400'
                      : 'bg-[#E6F7F1] dark:bg-emerald-950/70 text-[#0F9D76] dark:text-emerald-400'
                  }`}
                >
                  {confirmedAppointments[0].status === 'Хүлээгдэж буй' ? (
                    <Clock className="w-6 h-6" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6" />
                  )}
                </motion.div>
                <div className="mb-2">
                  <StatusLabel status={confirmedAppointments[0].status} />
                </div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#1E293B] dark:text-slate-100">
                  {confirmedAppointments[0].status === 'Хүлээгдэж буй'
                    ? confirmedAppointments.length > 1
                      ? `Таны ${confirmedAppointments.length} цагийн хүсэлт илгээгдлээ`
                      : 'Таны цагийн хүсэлт илгээгдлээ'
                    : confirmedAppointments.length > 1
                      ? `Таны ${confirmedAppointments.length} цаг амжилттай баталгаажлаа`
                      : 'Таны цаг амжилттай баталгаажлаа'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md">
                  {confirmedAppointments[0].status === 'Хүлээгдэж буй'
                    ? 'Таны захиалга хүлээгдэж байна. Админ баталгаажуулах эсвэл цуцлах үед танд мэдэгдэл ирнэ.'
                    : 'Захиалга эмнэлгийн нэгдсэн хуваарьт шууд бүртгэгдлээ.'}
                </p>
              </div>

              <div className="bg-[#F4F7F6] dark:bg-[#171F23] rounded-2xl p-3.5 sm:p-6 space-y-3 sm:space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Захиалгын код
                    </p>
                    <p className="font-mono text-lg sm:text-xl font-bold text-[#0B7D5D] dark:text-emerald-400 tabular-nums mt-0.5 break-words">
                      {confirmedAppointments.map((a) => a.code).join(', ')}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Эмнэлэг
                    </p>
                    <p className="font-display font-bold text-base text-[#1E293B] dark:text-white mt-0.5">
                      Таны эмнэлэг
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Үйлчилгээ
                    </dt>
                    <dd className="font-medium text-[#1E293B] dark:text-slate-100 mt-0.5">
                      {selectedService.name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Эмч ба Өрөө
                    </dt>
                    <dd className="font-medium text-[#1E293B] dark:text-slate-100 mt-0.5">
                      {selectedDoctor.name} · {selectedDoctor.room}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Өдөр, цаг
                    </dt>
                    <dd className="font-medium text-[#1E293B] dark:text-slate-100 mt-0.5 tabular-nums">
                      {formatMongolianDate(confirmedAppointments[0].date)} ·{' '}
                      {confirmedAppointments.map((a) => a.time).join(', ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Хугацаа ба Нийт төлбөр
                    </dt>
                    <dd className="font-medium text-[#1E293B] dark:text-slate-100 mt-0.5 tabular-nums">
                      <AnimatedNumber
                        value={
                          selectedService.durationMin *
                          confirmedAppointments.length
                        }
                        durationMs={1400}
                      />{' '}
                      мин ·{' '}
                      <AnimatedNumber
                        value={
                          selectedService.priceMnt *
                          confirmedAppointments.length
                        }
                        durationMs={1550}
                        format={formatMnt}
                      />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Үйлчлүүлэгч
                    </dt>
                    <dd className="font-medium text-[#1E293B] dark:text-slate-100 mt-0.5">
                      {confirmedAppointments[0].patientName} ·{' '}
                      <span className="tabular-nums">
                        {formatPhoneDisplay(
                          confirmedAppointments[0].patientPhone
                        )}
                      </span>
                    </dd>
                  </div>
                  {confirmedAppointments[0].promoCode && (
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        Урамшууллын код
                      </dt>
                      <dd className="font-mono font-bold text-[#0B7D5D] dark:text-emerald-400 mt-0.5">
                        {confirmedAppointments[0].promoCode}
                      </dd>
                    </div>
                  )}
                  {confirmedAppointments[0].notes && (
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        Тэмдэглэл
                      </dt>
                      <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                        {confirmedAppointments[0].notes}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {(showBookingPushOptIn ||
                justGrantedPush ||
                showBookingIOSGuide ||
                permissionState === 'denied') && (
                <div className="mt-3.5 sm:mt-4 p-3.5 sm:p-4 rounded-2xl bg-[#E6F7F1]/80 dark:bg-emerald-950/40">
                  {justGrantedPush ? (
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Мэдэгдэл амжилттай идэвхжлээ!</span>
                    </div>
                  ) : showBookingPushOptIn ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-white dark:bg-[#172520] text-[#0B7D5D] dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-xs">
                          <Bell className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white">
                            Захиалгын баталгаажуулалтыг мэдэгдлээр авах уу?
                          </p>
                          <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            Цагийн сануулга болон хариуг утсандаа шууд авна.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleEnableBookingNotifications}
                        className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.36)] rounded-xl transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Мэдэгдэл асаах</span>
                      </button>
                    </div>
                  ) : showBookingIOSGuide ? (
                    <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                      <Share
                        className="w-4 h-4 text-[#0B7D5D] dark:text-emerald-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <p className="leading-relaxed">
                        Мэдэгдэл хүлээн авахын тулд доорх Share (Дээшээ сум)
                        товч дээр дараад &apos;Add to Home Screen&apos; сонгож
                        апп-аа утсан дээрээ суулгана уу.
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                      <BellOff
                        className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <p className="leading-relaxed">
                        Мэдэгдэл хаалттай байна. Утасны Settings → Таны эмнэлэг →
                        Notifications хэсгээс асаана уу.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
          </AnimatePresence>
        </div>

        {/* Modal Sticky Footer */}
        <div className="shrink-0 px-3.5 sm:px-6 py-3 sm:py-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-[#F4F7F6]/80 dark:bg-[#171F23]/85 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          {step === 1 && (
            <>
              <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {selectedService.durationMin} мин ·{' '}
                {formatMnt(selectedService.priceMnt)}
              </span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[42px] sm:min-h-[48px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Үргэлжлүүлэх</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[42px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white bg-slate-100 dark:bg-[#192823] sm:bg-transparent rounded-xl cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Буцах</span>
              </button>
              <button
                type="button"
                onClick={handleProceedToStep3}
                className="min-h-[42px] sm:min-h-[48px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">
                  {selectedTimes.length > 1
                    ? `Үргэлжлүүлэх (${selectedTimes.length})`
                    : 'Үргэлжлүүлэх'}
                </span>
                <span className="hidden sm:inline">
                  {selectedTimes.length > 1
                    ? `Мэдээлэл оруулах (${selectedTimes.length} цаг)`
                    : 'Мэдээлэл оруулах'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <button
                type="button"
                onClick={() => {
                  setFormError('');
                  setStep(2);
                }}
                className="min-h-[42px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white bg-slate-100 dark:bg-[#192823] sm:bg-transparent rounded-xl cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="sm:hidden">Буцах</span>
                <span className="hidden sm:inline">Цаг өөрчлөх</span>
              </button>
              <button
                type="submit"
                form="patient-info-form"
                className="min-h-[42px] sm:min-h-[48px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">
                  {selectedTimes.length > 1
                    ? `Баталгаажуулах (${selectedTimes.length})`
                    : 'Баталгаажуулах'}
                </span>
                <span className="hidden sm:inline">
                  {selectedTimes.length > 1
                    ? `Захиалга баталгаажуулах (${selectedTimes.length} цаг)`
                    : 'Захиалга баталгаажуулах'}
                </span>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              </button>
            </>
          )}

          {step === 4 && confirmedAppointments.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleResetNewBooking}
                className="min-h-[42px] sm:min-h-[48px] flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-[#0F9D76] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-[#0F9D76]/15 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white rounded-xl transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">Шинэ цаг</span>
                <span className="hidden sm:inline">Шинэ захиалга хийх</span>
              </button>
              <button
                type="button"
                onClick={() => onViewInSchedule(confirmedAppointments[0])}
                className="min-h-[42px] sm:min-h-[48px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer whitespace-nowrap"
              >
                <CalendarDays className="w-4 h-4 shrink-0" />
                <span className="sm:hidden">Хуваарь</span>
                <span className="hidden sm:inline">Хуваарь дээр харах</span>
              </button>
            </>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
