import { useEffect, useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { AddressSection } from './components/AddressSection';
import { AuthModal } from './components/AuthModal';
import { BookingDetailModal } from './components/BookingDetailModal';
import { BookingModal } from './components/BookingModal';
import { DoctorsSection } from './components/DoctorsSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MobileBottomBar } from './components/MobileBottomBar';
import { MyBookingsSection } from './components/MyBookingsSection';
import { PWAInstallModal } from './components/PWAInstallModal';
import { ReceptionDashboard } from './components/ReceptionDashboard';
import { ScheduleSection } from './components/ScheduleSection';
import { ServicesSection } from './components/ServicesSection';
import {
  CLINIC_BACKDROP_IMAGE,
  createInitialAppointments,
  DOCTORS,
  MEDICAL_SERVICES,
  TIME_SLOTS,
} from './data/clinicData';
import { useAuth } from './hooks/useAuth';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import {
  Appointment,
  AppointmentStatus,
  AuthUser,
  BookingPrefill,
  Doctor,
  MedicalService,
  PatientPage,
  PendingBookingDraft,
  ViewMode,
} from './types';
import { getUpcomingDays } from './utils/dateUtils';

const STORAGE_KEY = 'tany_emneleg_appointments_v1';
const THEME_STORAGE_KEY = 'tany_emneleg_theme_v1';
const PENDING_BOOKING_STORAGE_KEY = 'tany_emneleg_pending_booking_v1';

export default function App() {
  const days = useMemo(() => getUpcomingDays(7), []);
  const todayDateStr = days[0].dateStr;
  const tomorrowDateStr = days[1].dateStr;

  const { isInstallable, isInstalled, isIOS, isAndroid, install } =
    usePWAInstall();
  const isOnline = useOnlineStatus();
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const {
    user: currentUser,
    authenticateWithPhone,
    authenticateWithGmail,
    signOut,
  } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingBookingDraft, setPendingBookingDraft] =
    useState<PendingBookingDraft | null>(() => {
      try {
        const raw = sessionStorage.getItem(PENDING_BOOKING_STORAGE_KEY);
        if (raw) {
          return JSON.parse(raw) as PendingBookingDraft;
        }
      } catch {
        // Ignore sessionStorage errors
      }
      return null;
    });

  useEffect(() => {
    try {
      if (pendingBookingDraft) {
        sessionStorage.setItem(
          PENDING_BOOKING_STORAGE_KEY,
          JSON.stringify(pendingBookingDraft)
        );
      } else {
        sessionStorage.removeItem(PENDING_BOOKING_STORAGE_KEY);
      }
    } catch {
      // Ignore sessionStorage errors
    }
  }, [pendingBookingDraft]);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const [viewMode, setViewMode] = useState<ViewMode>('patient');
  const [activePage, setActivePage] = useState<PatientPage>('home');
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Appointment[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors and fall back to initial sample data
    }
    return createInitialAppointments();
  });

  const [selectedScheduleDate, setSelectedScheduleDate] =
    useState<string>(todayDateStr);
  const [selectedDoctorFilter, setSelectedDoctorFilter] =
    useState<string>('all');
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(
    null
  );
  const [inspectedAppointment, setInspectedAppointment] =
    useState<Appointment | null>(null);
  const [highlightedBookingCode, setHighlightedBookingCode] = useState<
    string | null
  >(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isMapsQuotaExceeded, setIsMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setIsMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch {
      // Ignore storage quota errors
    }
  }, [appointments]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const { todayOpenCount, todayBookedCount } = useMemo(() => {
    const totalSlots = DOCTORS.length * TIME_SLOTS.length;
    const bookedToday = appointments.filter(
      (a) => a.date === todayDateStr && a.status !== 'Цуцлагдсан'
    ).length;
    return {
      todayOpenCount: Math.max(0, totalSlots - bookedToday),
      todayBookedCount: bookedToday,
    };
  }, [appointments, todayDateStr]);

  const handleSelectPage = (page: PatientPage) => {
    setViewMode('patient');
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBooking = (prefill: BookingPrefill | null = null) => {
    setBookingPrefill(prefill);
    setIsBookingOpen(true);
  };

  const handleSelectServiceForBooking = (service: MedicalService) => {
    handleOpenBooking({
      serviceId: service.id,
      doctorId: service.doctorIds[0],
      date: selectedScheduleDate,
      source: 'Онлайн',
    });
  };

  const handleBookWithDoctor = (doctor: Doctor) => {
    setSelectedDoctorFilter(doctor.id);
    handleOpenBooking({
      doctorId: doctor.id,
      date: selectedScheduleDate,
      source: 'Онлайн',
    });
  };

  const handleConfirmBooking = (
    input: {
      serviceId: string;
      doctorId: string;
      date: string;
      times: string[];
      patientName: string;
      patientPhone: string;
      notes: string;
      source: 'Онлайн' | 'Утас / Хүлээн авах';
    },
    userOverride?: AuthUser | null
  ): Appointment[] => {
    const activeUser = userOverride ?? currentUser;
    const baseNum = 101 + appointments.length;
    const nowMs = Date.now();
    const createdList: Appointment[] = input.times.map((slot, idx) => ({
      id: `apt-${nowMs}-${idx}`,
      code: `TK-${new Date().getFullYear()}-${baseNum + idx}`,
      serviceId: input.serviceId,
      doctorId: input.doctorId,
      date: input.date,
      time: slot,
      patientName: input.patientName,
      patientPhone: input.patientPhone,
      notes: input.notes,
      status: 'Баталгаажсан',
      source: input.source,
      createdAt: new Date().toISOString(),
      userId: activeUser?.id,
      patientEmail: activeUser?.email,
    }));

    setAppointments((prev) => [...createdList, ...prev]);
    if (createdList.length > 0) {
      setHighlightedBookingCode(createdList[0].code);
      if (createdList.length === 1) {
        setToastMessage(
          `Захиалга ${createdList[0].code} амжилттай бүртгэгдлээ.`
        );
      } else {
        setToastMessage(
          `${createdList.length} цагийн захиалга (${createdList
            .map((a) => a.code)
            .join(', ')}) амжилттай бүртгэгдлээ.`
        );
      }
    }
    return createdList;
  };

  const handleScheduleBookSlot = (prefill: BookingPrefill) => {
    if (!currentUser) {
      const doctorId = prefill.doctorId ?? DOCTORS[0].id;
      const matchingService =
        MEDICAL_SERVICES.find((s) => s.doctorIds.includes(doctorId)) ??
        MEDICAL_SERVICES[0];
      const times =
        prefill.times && prefill.times.length > 0
          ? prefill.times
          : prefill.time
            ? [prefill.time]
            : [];
      setPendingBookingDraft({
        origin: 'schedule',
        serviceId: prefill.serviceId ?? matchingService.id,
        doctorId,
        date: prefill.date ?? selectedScheduleDate,
        times,
        patientName: '',
        patientPhone: '',
        notes: '',
        source: prefill.source ?? 'Онлайн',
      });
      setIsAuthModalOpen(true);
      return;
    }
    handleOpenBooking(prefill);
  };

  const handleRequireAuthForBooking = (draft: PendingBookingDraft) => {
    setPendingBookingDraft(draft);
    setIsBookingOpen(false);
    setIsAuthModalOpen(true);
  };

  const handleAuthSuccess = (signedInUser: AuthUser) => {
    setIsAuthModalOpen(false);
    const draft = pendingBookingDraft;
    if (!draft) {
      setToastMessage(`Тавтай морил, ${signedInUser.name}!`);
      return;
    }

    setPendingBookingDraft(null);
    const resolvedName = draft.patientName.trim() || signedInUser.name;
    const resolvedPhone = (
      draft.patientPhone.replace(/\D/g, '') ||
      signedInUser.phone?.replace(/\D/g, '') ||
      ''
    ).slice(0, 8);

    if (
      draft.origin === 'modal' &&
      resolvedName.length >= 2 &&
      resolvedPhone.length >= 8 &&
      draft.times.length > 0
    ) {
      const created = handleConfirmBooking(
        {
          serviceId: draft.serviceId,
          doctorId: draft.doctorId,
          date: draft.date,
          times: draft.times,
          patientName: resolvedName,
          patientPhone: resolvedPhone,
          notes: draft.notes,
          source: draft.source,
        },
        signedInUser
      );
      setBookingPrefill({
        serviceId: draft.serviceId,
        doctorId: draft.doctorId,
        date: draft.date,
        times: draft.times,
        patientName: resolvedName,
        patientPhone: resolvedPhone,
        notes: draft.notes,
        source: draft.source,
        initialStep: 4,
        confirmedAppointments: created,
      });
      setIsBookingOpen(true);
      return;
    }

    setToastMessage(`Амжилттай нэвтэрлээ, ${signedInUser.name}.`);
    setBookingPrefill({
      serviceId: draft.serviceId,
      doctorId: draft.doctorId,
      date: draft.date,
      times: draft.times,
      patientName: resolvedName,
      patientPhone: resolvedPhone,
      notes: draft.notes,
      source: draft.source,
      initialStep: 3,
    });
    setIsBookingOpen(true);
  };

  const handleSignOut = () => {
    signOut();
    setToastMessage('Та системээс гарлаа.');
  };

  const handleUpdateStatus = (
    appointmentId: string,
    status: AppointmentStatus
  ) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt))
    );
    const labelMap: Record<AppointmentStatus, string> = {
      Баталгаажсан: 'Захиалга баталгаажлаа.',
      'Хүлээгдэж буй': 'Захиалга хүлээгдэж буй төлөвт орлоо.',
      Ирсэн: 'Үйлчлүүлэгч эмнэлэгт ирсэн гэж тэмдэглэгдлээ.',
      Цуцлагдсан: 'Захиалга цуцлагдаж, цаг чөлөөлөгдлөө.',
    };
    setToastMessage(labelMap[status]);
  };

  const handleViewInSchedule = (appointment: Appointment) => {
    setIsBookingOpen(false);
    setViewMode('patient');
    setSelectedScheduleDate(appointment.date);
    setSelectedDoctorFilter(appointment.doctorId);
    setHighlightedBookingCode(appointment.code);
    setActivePage('schedule');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetDemoData = () => {
    const fresh = createInitialAppointments();
    setAppointments(fresh);
    setHighlightedBookingCode(null);
    setToastMessage(
      'Жишээ цагийн хуваарь болон захиалгын өгөгдөл сэргээгдлээ.'
    );
  };

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden text-[#1E293B] dark:text-slate-100 transition-colors">
      {/* Full-Bleed Clinic Background Photo + Subtle Readability Veil */}
      <div
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#E9F1ED] dark:bg-[#0B1310]"
        aria-hidden="true"
      >
        <img
          src={CLINIC_BACKDROP_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-[#F2F7F4]/68 dark:bg-[#09120F]/82 backdrop-blur-[2px] transition-colors" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col pb-24 md:pb-0">
        {isMapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner,
              visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {!isOnline && (
          <div
            role="status"
            className="bg-amber-500 text-white px-4 py-2 text-xs sm:text-sm font-semibold text-center flex items-center justify-center gap-2 shadow-sm"
          >
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Оффлайн горим — Хадгалсан цагийн хуваарь болон захиалга харагдаж
              байна
            </span>
          </div>
        )}

        <Header
          viewMode={viewMode}
          activePage={activePage}
          isDark={isDark}
          isInstalled={isInstalled}
          currentUser={currentUser}
          onToggleDark={() => setIsDark((prev) => !prev)}
          onSelectPage={handleSelectPage}
          onChangeViewMode={(mode) => {
            setViewMode(mode);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBooking={() =>
            handleOpenBooking({
              date: selectedScheduleDate,
              source:
                viewMode === 'reception' ? 'Утас / Хүлээн авах' : 'Онлайн',
            })
          }
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
          onOpenAuthModal={() => {
            setPendingBookingDraft(null);
            setIsAuthModalOpen(true);
          }}
          onSignOut={handleSignOut}
        />

        {/* Desktop Workspace Mode Switcher Bar (Hidden on mobile for uncluttered top chrome) */}
        <div className="hidden md:block bg-white/82 dark:bg-[#111C18]/85 backdrop-blur-md shadow-sm shadow-slate-900/5 dark:shadow-black/30 transition-colors">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Харагдах горим"
              className="inline-flex items-center gap-1 p-1 bg-white/90 dark:bg-[#172520]/90 shadow-sm shadow-slate-900/8 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 rounded-xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'patient'}
                onClick={() => setViewMode('patient')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'patient'
                    ? 'bg-[#0F9D76] text-white shadow-md shadow-[#0F9D76]/30'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                }`}
              >
                Үйлчлүүлэгч
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'reception'}
                onClick={() => setViewMode('reception')}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'reception'
                    ? 'bg-[#0F9D76] text-white shadow-md shadow-[#0F9D76]/30'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                }`}
              >
                Хүлээн авах самбар
              </button>
            </div>

            <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 tabular-nums">
              {viewMode === 'patient'
                ? `Өнөөдөр нийт ${todayOpenCount} сул цаг нээлттэй байна`
                : 'Хүлээн авах ажилтны шуурхай бүртгэл ба төлөв удирдлагын горим'}
            </p>
          </div>
        </div>

        {/* Live Toast Feedback */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-24 md:bottom-5 right-4 sm:right-5 left-4 sm:left-auto z-50 sm:max-w-sm bg-[#1E293B] dark:bg-[#192823] text-white text-sm px-4 py-3 rounded-xl shadow-lg border border-slate-700 dark:border-[#2A4038]"
          >
            {toastMessage}
          </div>
        )}

        <main className="flex-1">
          {viewMode === 'patient' ? (
            <>
              {activePage === 'home' && (
                <HeroSection
                  todayOpenCount={todayOpenCount}
                  todayBookedCount={todayBookedCount}
                  isInstalled={isInstalled}
                  onStartBooking={() =>
                    handleOpenBooking({
                      date: selectedScheduleDate,
                      source: 'Онлайн',
                    })
                  }
                  onScrollToSchedule={() => handleSelectPage('schedule')}
                  onNavigateServices={() => handleSelectPage('services')}
                  onNavigateDoctors={() => handleSelectPage('doctors')}
                  onNavigateBookings={() => handleSelectPage('bookings')}
                  onOpenInstallModal={() => setIsInstallModalOpen(true)}
                />
              )}

              {activePage === 'services' && (
                <ServicesSection
                  onSelectServiceForBooking={handleSelectServiceForBooking}
                />
              )}

              {activePage === 'doctors' && (
                <DoctorsSection
                  todayDateStr={todayDateStr}
                  appointments={appointments}
                  onBookWithDoctor={handleBookWithDoctor}
                />
              )}

              {activePage === 'schedule' && (
                <ScheduleSection
                  days={days}
                  selectedDate={selectedScheduleDate}
                  onSelectDate={setSelectedScheduleDate}
                  selectedDoctorFilter={selectedDoctorFilter}
                  onSelectDoctorFilter={setSelectedDoctorFilter}
                  appointments={appointments}
                  highlightedBookingCode={highlightedBookingCode}
                  onBookSlot={handleScheduleBookSlot}
                  onInspectAppointment={(apt) => setInspectedAppointment(apt)}
                />
              )}

              {activePage === 'bookings' && (
                <MyBookingsSection
                  appointments={appointments}
                  highlightedBookingCode={highlightedBookingCode}
                  currentUser={currentUser}
                  onInspectAppointment={(apt) => setInspectedAppointment(apt)}
                  onOpenBooking={() =>
                    handleOpenBooking({
                      date: selectedScheduleDate,
                      source: 'Онлайн',
                    })
                  }
                  onOpenSchedule={() => handleSelectPage('schedule')}
                  onOpenAuthModal={() => {
                    setPendingBookingDraft(null);
                    setIsAuthModalOpen(true);
                  }}
                />
              )}

              {activePage === 'address' && (
                <AddressSection
                  isDark={isDark}
                  onStartBooking={() =>
                    handleOpenBooking({
                      date: selectedScheduleDate,
                      source: 'Онлайн',
                    })
                  }
                />
              )}
            </>
          ) : (
            <ReceptionDashboard
              todayDateStr={todayDateStr}
              tomorrowDateStr={tomorrowDateStr}
              appointments={appointments}
              onUpdateStatus={handleUpdateStatus}
              onAddWalkInBooking={() =>
                handleOpenBooking({
                  date: todayDateStr,
                  source: 'Утас / Хүлээн авах',
                })
              }
              onInspectAppointment={(apt) => setInspectedAppointment(apt)}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>

        <Footer
          onSelectPage={handleSelectPage}
          onOpenBooking={() =>
            handleOpenBooking({
              date: selectedScheduleDate,
              source:
                viewMode === 'reception' ? 'Утас / Хүлээн авах' : 'Онлайн',
            })
          }
        />

        <MobileBottomBar
          viewMode={viewMode}
          activePage={activePage}
          isInstalled={isInstalled}
          onSelectPage={handleSelectPage}
          onOpenBooking={() =>
            handleOpenBooking({
              date: selectedScheduleDate,
              source:
                viewMode === 'reception' ? 'Утас / Хүлээн авах' : 'Онлайн',
            })
          }
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
        />

        <BookingModal
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          prefill={bookingPrefill}
          days={days}
          appointments={appointments}
          currentUser={currentUser}
          onRequireAuthForBooking={handleRequireAuthForBooking}
          onConfirmBooking={handleConfirmBooking}
          onViewInSchedule={handleViewInSchedule}
        />

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => {
            setIsAuthModalOpen(false);
            setPendingBookingDraft(null);
          }}
          pendingDraft={pendingBookingDraft}
          onPhoneAuth={authenticateWithPhone}
          onGmailAuth={authenticateWithGmail}
          onAuthSuccess={handleAuthSuccess}
        />

        <BookingDetailModal
          appointment={inspectedAppointment}
          onClose={() => setInspectedAppointment(null)}
          onUpdateStatus={handleUpdateStatus}
        />

        <PWAInstallModal
          isOpen={isInstallModalOpen}
          onClose={() => setIsInstallModalOpen(false)}
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          isAndroid={isAndroid}
          onTriggerNativeInstall={install}
        />
      </div>
    </div>
  );
}

