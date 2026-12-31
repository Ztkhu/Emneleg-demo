import { useEffect, useMemo, useRef, useState } from 'react';
import { LogOut, WifiOff } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AddressSection } from './components/AddressSection';
import { AdminLockScreen } from './components/AdminLockScreen';
import { AuthModal } from './components/AuthModal';
import { BookingDetailModal } from './components/BookingDetailModal';
import { BookingModal } from './components/BookingModal';
import { DoctorsSection } from './components/DoctorsSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MobileBottomBar } from './components/MobileBottomBar';
import { GRACEFUL_EASE } from './components/MotionPrimitives';
import { MyBookingsSection } from './components/MyBookingsSection';
import { NotificationDrawer } from './components/NotificationDrawer';
import { NotificationPrompt } from './components/NotificationPrompt';
import { PromoBanner } from './components/PromoBanner';
import { PWAInstallModal } from './components/PWAInstallModal';
import { ReceptionDashboard } from './components/ReceptionDashboard';
import { ScheduleSection } from './components/ScheduleSection';
import { ServicesSection } from './components/ServicesSection';
import { ThemeSwitch } from './components/ThemeSwitch';
import {
  CLINIC_BACKDROP_IMAGE,
  createInitialAppointments,
  createInitialPromotions,
  DOCTORS,
  MEDICAL_SERVICES,
} from './data/clinicData';
import { useAuth } from './hooks/useAuth';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import {
  deleteServiceFromSupabase,
  fetchBusinessSettingsFromSupabase,
  fetchCustomerNotesFromSupabase,
  fetchServicesFromSupabase,
  toggleServiceActiveInSupabase,
  upsertBusinessSettingsToSupabase,
  upsertCustomerNoteToSupabase,
  upsertManyServicesToSupabase,
  upsertServiceToSupabase,
} from './lib/clinicAdminSync';
import { supabase } from './lib/supabase';
import {
  AnnouncementRow,
  BOOKING_CANCELLED_TAG,
  BOOKING_CONFIRMED_TAG,
  BOOKING_NOTES_TAG,
  BookingRow,
  deleteAnnouncementInSupabase,
  deleteBookingInSupabase,
  fetchAnnouncementsFromSupabase,
  fetchBookingConfirmationsFromSupabase,
  fetchBookingsFromSupabase,
  insertAnnouncementToSupabase,
  insertBookingConfirmationNotificationToSupabase,
  insertBookingsToSupabase,
  mapAnnouncementRowToPromotion,
  mapBookingRowToAppointment,
  parseBookingConfirmationAnnouncementRow,
  toggleAnnouncementInSupabase,
  updateBookingStatusInSupabase,
} from './lib/supabaseSync';
import {
  Appointment,
  AppointmentStatus,
  AuthUser,
  BookingPrefill,
  ClinicBusinessSettings,
  CustomerBookingNotification,
  CustomerNoteRecord,
  Doctor,
  MedicalService,
  PatientPage,
  PendingBookingDraft,
  Promotion,
  PromotionType,
} from './types';
import {
  DEFAULT_BUSINESS_SETTINGS,
  generateTimeSlotsFromSettings,
  isWeekdayClosed,
} from './utils/clinicSettingsUtils';
import { getUpcomingDays } from './utils/dateUtils';
import {
  getExistingPushSubscription,
  sendWebPushNotification,
  subscribeToPush,
  syncExistingPushSubscription,
} from './lib/webPush';
import {
  BrowserNotificationState,
  getBrowserNotificationPermission,
  playNotificationChime,
  showBrowserBookingConfirmationNotification,
  showBrowserPromoNotification,
} from './utils/notifications';

const STORAGE_KEY = 'tany_emneleg_appointments_v1';
const PROMOTIONS_STORAGE_KEY = 'tany_emneleg_promotions_v1';
const READ_PROMOTIONS_STORAGE_KEY = 'tany_emneleg_read_promotions_v1';
const MY_BOOKING_CODES_STORAGE_KEY = 'tany_emneleg_my_booking_codes_v1';
const BOOKING_NOTIFS_STORAGE_KEY = 'tany_emneleg_booking_notifs_v1';
const READ_BOOKING_NOTIFS_STORAGE_KEY = 'tany_emneleg_read_booking_notifs_v1';
const SEEN_BOOKING_CONFIRMS_KEY = 'tany_emneleg_seen_booking_confirms_v1';
const THEME_STORAGE_KEY = 'tany_emneleg_theme_v1';
const PENDING_BOOKING_STORAGE_KEY = 'tany_emneleg_pending_booking_v1';
const ADMIN_UNLOCK_STORAGE_KEY = 'tany_emneleg_admin_unlocked_v1';
const EMNELEG_SERVICES_STORAGE_KEY = 'emneleg_services_v1';
const EMNELEG_SETTINGS_STORAGE_KEY = 'emneleg_business_settings_v1';
const EMNELEG_CUSTOMER_NOTES_STORAGE_KEY = 'emneleg_customer_notes_v1';

function normalizePhone8(raw?: string | null): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('976') && digits.length >= 11) {
    return digits.slice(3, 11);
  }
  return digits.slice(-8);
}

function isAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) {
    return true;
  }
  return new URLSearchParams(window.location.search).get('admin') === 'true';
}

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

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminUrl());
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_UNLOCK_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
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

  const [promotions, setPromotions] = useState<Promotion[]>(() => {
    try {
      const saved = localStorage.getItem(PROMOTIONS_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved) as Promotion[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors and fall back to initial promotions
    }
    return createInitialPromotions();
  });

  const [readPromotionIds, setReadPromotionIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(READ_PROMOTIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [dismissedBannerPromoId, setDismissedBannerPromoId] = useState<
    string | null
  >(null);
  const [notificationPermission, setNotificationPermission] =
    useState<BrowserNotificationState>(() =>
      getBrowserNotificationPermission()
    );
  const [isPushSubscribed, setIsPushSubscribed] = useState(false);
  const [isSubscribingPush, setIsSubscribingPush] = useState(false);
  const [pushStatusMessage, setPushStatusMessage] = useState<string | null>(
    null
  );

  const currentUserPushRef =
    currentUser?.phone || currentUser?.id || currentUser?.email || null;

  useEffect(() => {
    const syncPermissionState = () => {
      setNotificationPermission(getBrowserNotificationPermission());
      void getExistingPushSubscription().then((sub) => {
        setIsPushSubscribed(Boolean(sub));
      });
    };
    syncPermissionState();
    window.addEventListener('focus', syncPermissionState);
    document.addEventListener('visibilitychange', syncPermissionState);
    return () => {
      window.removeEventListener('focus', syncPermissionState);
      document.removeEventListener('visibilitychange', syncPermissionState);
    };
  }, []);

  useEffect(() => {
    if (notificationPermission !== 'granted') {
      setIsPushSubscribed(false);
      return;
    }
    void getExistingPushSubscription().then((sub) => {
      const subscribed = Boolean(sub);
      setIsPushSubscribed(subscribed);
      if (subscribed && currentUserPushRef) {
        void syncExistingPushSubscription(currentUserPushRef);
      }
    });
  }, [notificationPermission, currentUserPushRef]);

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

  const [services, setServices] = useState<MedicalService[]>(() => {
    try {
      const saved = localStorage.getItem(EMNELEG_SERVICES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MedicalService[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return MEDICAL_SERVICES;
  });

  const [businessSettings, setBusinessSettings] =
    useState<ClinicBusinessSettings>(() => {
      try {
        const saved = localStorage.getItem(EMNELEG_SETTINGS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as ClinicBusinessSettings;
          if (parsed && typeof parsed.openingTime === 'string') {
            const merged = { ...DEFAULT_BUSINESS_SETTINGS, ...parsed };
            if (merged.lunchStart === '12:00' && merged.lunchEnd === '13:30') {
              merged.lunchEnd = '14:00';
            }
            return merged;
          }
        }
      } catch {
        // Ignore storage errors
      }
      return DEFAULT_BUSINESS_SETTINGS;
    });

  const [customerNotes, setCustomerNotes] = useState<
    Record<string, CustomerNoteRecord>
  >(() => {
    try {
      const saved = localStorage.getItem(EMNELEG_CUSTOMER_NOTES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, CustomerNoteRecord>;
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  const [notesTableMissing, setNotesTableMissing] = useState(false);
  const [servicesTableMissing, setServicesTableMissing] = useState(false);
  const [settingsTableMissing, setSettingsTableMissing] = useState(false);
  const servicesSeededInDbRef = useRef(false);
  const servicesRef = useRef<MedicalService[]>(services);
  servicesRef.current = services;

  const activeServices = useMemo(() => {
    const visible = services.filter((s) => s.isActive !== false);
    return visible.length > 0 ? visible : services;
  }, [services]);

  const timeSlots = useMemo(
    () => generateTimeSlotsFromSettings(businessSettings),
    [businessSettings]
  );

  const [myBookingCodes, setMyBookingCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(MY_BOOKING_CODES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [bookingNotifications, setBookingNotifications] = useState<
    CustomerBookingNotification[]
  >(() => {
    try {
      const saved = localStorage.getItem(BOOKING_NOTIFS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CustomerBookingNotification[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [readBookingNotificationIds, setReadBookingNotificationIds] = useState<
    string[]
  >(() => {
    try {
      const saved = localStorage.getItem(READ_BOOKING_NOTIFS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const isAdminRouteRef = useRef(isAdminRoute);
  isAdminRouteRef.current = isAdminRoute;

  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;

  const myBookingCodesRef = useRef<string[]>(myBookingCodes);
  myBookingCodesRef.current = myBookingCodes;

  const highlightedBookingCodeRef = useRef<string | null>(
    highlightedBookingCode
  );
  highlightedBookingCodeRef.current = highlightedBookingCode;

  const knownAnnouncementIdsRef = useRef<Set<string>>(
    new Set(promotions.map((p) => p.id))
  );
  const knownBookingCodesRef = useRef<Set<string>>(
    new Set(appointments.map((a) => a.code))
  );
  const knownBookingStatusRef = useRef<Map<string, AppointmentStatus>>(
    new Map(appointments.map((a) => [a.code, a.status]))
  );
  const seenConfirmationIdsRef = useRef<Set<string>>(
    (() => {
      try {
        const saved = localStorage.getItem(SEEN_BOOKING_CONFIRMS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as string[];
          if (Array.isArray(parsed)) return new Set(parsed);
        }
      } catch {
        // Ignore storage errors
      }
      return new Set<string>();
    })()
  );
  const bookingConfirmationsChannelRef = useRef<ReturnType<
    typeof supabase.channel
  > | null>(null);
  const initialAnnouncementsSyncedRef = useRef(false);
  const initialBookingsSyncedRef = useRef(false);
  const lastAnnouncementsSigRef = useRef('');
  const lastBookingsSigRef = useRef('');

  useEffect(() => {
    knownAnnouncementIdsRef.current = new Set(promotions.map((p) => p.id));
  }, [promotions]);

  useEffect(() => {
    knownBookingCodesRef.current = new Set(appointments.map((a) => a.code));
    for (const apt of appointments) {
      knownBookingStatusRef.current.set(apt.code, apt.status);
    }
  }, [appointments]);

  useEffect(() => {
    try {
      localStorage.setItem(
        MY_BOOKING_CODES_STORAGE_KEY,
        JSON.stringify(myBookingCodes)
      );
    } catch {
      // Ignore storage errors
    }
  }, [myBookingCodes]);

  useEffect(() => {
    try {
      localStorage.setItem(
        BOOKING_NOTIFS_STORAGE_KEY,
        JSON.stringify(bookingNotifications)
      );
    } catch {
      // Ignore storage errors
    }
  }, [bookingNotifications]);

  useEffect(() => {
    try {
      localStorage.setItem(
        READ_BOOKING_NOTIFS_STORAGE_KEY,
        JSON.stringify(readBookingNotificationIds)
      );
    } catch {
      // Ignore storage errors
    }
  }, [readBookingNotificationIds]);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(isAdminUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      if (isAdminUnlocked) {
        sessionStorage.setItem(ADMIN_UNLOCK_STORAGE_KEY, 'true');
      } else {
        sessionStorage.removeItem(ADMIN_UNLOCK_STORAGE_KEY);
      }
    } catch {
      // Ignore sessionStorage errors
    }
  }, [isAdminUnlocked]);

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
    try {
      localStorage.setItem(PROMOTIONS_STORAGE_KEY, JSON.stringify(promotions));
    } catch {
      // Ignore storage quota errors
    }
  }, [promotions]);

  useEffect(() => {
    try {
      localStorage.setItem(
        READ_PROMOTIONS_STORAGE_KEY,
        JSON.stringify(readPromotionIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [readPromotionIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        EMNELEG_SERVICES_STORAGE_KEY,
        JSON.stringify(services)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [services]);

  useEffect(() => {
    try {
      localStorage.setItem(
        EMNELEG_SETTINGS_STORAGE_KEY,
        JSON.stringify(businessSettings)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [businessSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(
        EMNELEG_CUSTOMER_NOTES_STORAGE_KEY,
        JSON.stringify(customerNotes)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customerNotes]);

  useEffect(() => {
    let active = true;
    const loadClinicAdminConfig = async () => {
      const [notesRes, servicesRes, settingsRes] = await Promise.all([
        fetchCustomerNotesFromSupabase(),
        fetchServicesFromSupabase(),
        fetchBusinessSettingsFromSupabase(),
      ]);
      if (!active) return;

      if (notesRes.tableMissing) {
        setNotesTableMissing(true);
      } else if (!notesRes.error && notesRes.data) {
        setNotesTableMissing(false);
        setCustomerNotes((prev) => ({ ...prev, ...notesRes.data }));
      }

      if (servicesRes.tableMissing) {
        setServicesTableMissing(true);
      } else if (!servicesRes.error && servicesRes.data) {
        setServicesTableMissing(false);
        if (servicesRes.data.length > 0) {
          servicesSeededInDbRef.current = true;
          servicesRef.current = servicesRes.data;
          setServices(servicesRes.data);
        }
      }

      if (settingsRes.tableMissing) {
        setSettingsTableMissing(true);
      } else if (!settingsRes.error && settingsRes.data) {
        setSettingsTableMissing(false);
        setBusinessSettings(settingsRes.data);
      }
    };
    void loadClinicAdminConfig();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const surfaceSupabaseLoadError = (errMsg: string) => {
      setToastMessage(`Supabase алдаа: ${errMsg}`);
    };

    const persistSeenConfirmation = (id: string) => {
      seenConfirmationIdsRef.current.add(id);
      try {
        const recent = Array.from(seenConfirmationIdsRef.current).slice(-100);
        localStorage.setItem(
          SEEN_BOOKING_CONFIRMS_KEY,
          JSON.stringify(recent)
        );
      } catch {
        // Ignore storage errors
      }
    };

    const isConfirmationForThisUser = (
      notif: Pick<
        CustomerBookingNotification,
        'bookingCode' | 'patientPhone' | 'patientEmail' | 'userId'
      >
    ): boolean => {
      if (notif.bookingCode && myBookingCodesRef.current.includes(notif.bookingCode)) {
        return true;
      }
      if (
        notif.bookingCode &&
        highlightedBookingCodeRef.current === notif.bookingCode
      ) {
        return true;
      }
      const user = currentUserRef.current;
      if (user) {
        if (user.id && notif.userId && user.id === notif.userId) return true;
        const userPhone8 = normalizePhone8(user.phone);
        const notifPhone8 = normalizePhone8(notif.patientPhone);
        if (userPhone8 && notifPhone8 && userPhone8 === notifPhone8) {
          return true;
        }
        if (
          user.email &&
          notif.patientEmail &&
          user.email.toLowerCase() === notif.patientEmail.toLowerCase()
        ) {
          return true;
        }
      }
      return false;
    };

    const isAppointmentForThisUser = (apt: Appointment): boolean =>
      isConfirmationForThisUser({
        bookingCode: apt.code,
        patientPhone: apt.patientPhone,
        patientEmail: apt.patientEmail,
        userId: apt.userId,
      });

    const deliverCustomerConfirmation = (
      notif: CustomerBookingNotification,
      options?: { silent?: boolean }
    ) => {
      setBookingNotifications((prev) =>
        prev.some((item) => item.id === notif.id)
          ? prev
          : [notif, ...prev].slice(0, 30)
      );

      if (seenConfirmationIdsRef.current.has(notif.id)) {
        return;
      }
      persistSeenConfirmation(notif.id);

      if (options?.silent || isAdminRouteRef.current) {
        return;
      }

      playNotificationChime();
      if (getBrowserNotificationPermission() === 'granted') {
        void showBrowserBookingConfirmationNotification(notif);
      }
      setToastMessage(
        notif.kind === 'cancelled'
          ? `Захиалга цуцлагдлаа: ${notif.bookingCode} (${notif.date} ${notif.time})`
          : `Захиалга баталгаажлаа: ${notif.bookingCode} (${notif.date} ${notif.time})`
      );
    };

    const syncAnnouncements = async (isInitialLoad: boolean) => {
      const annRes = await fetchAnnouncementsFromSupabase({
        activeOnly: !isAdminRouteRef.current,
      });

      if (!isMounted) return;

      if (annRes.error || annRes.data === null) {
        if (isInitialLoad && annRes.error) {
          surfaceSupabaseLoadError(annRes.error);
        }
        return;
      }

      const incomingRows = annRes.data;
      const nextSig = incomingRows
        .map(
          (p) =>
            `${p.id}:${p.isActive ? '1' : '0'}:${p.title}:${p.message}:${p.promoCode ?? ''}`
        )
        .join('|');

      if (!initialAnnouncementsSyncedRef.current) {
        initialAnnouncementsSyncedRef.current = true;
        knownAnnouncementIdsRef.current = new Set(incomingRows.map((p) => p.id));
        lastAnnouncementsSigRef.current = nextSig;
        setPromotions(incomingRows);
        return;
      }

      const newlyAdded = incomingRows.filter(
        (p) => !knownAnnouncementIdsRef.current.has(p.id)
      );
      for (const p of incomingRows) {
        knownAnnouncementIdsRef.current.add(p.id);
      }

      if (lastAnnouncementsSigRef.current !== nextSig) {
        lastAnnouncementsSigRef.current = nextSig;
        setPromotions(incomingRows);
      }

      const newestActive = newlyAdded.find((p) => p.isActive);
      if (newestActive && !isAdminRouteRef.current) {
        playNotificationChime();
        if (getBrowserNotificationPermission() === 'granted') {
          void showBrowserPromoNotification(newestActive);
        }
        setToastMessage(`Шинэ урамшуулал: ${newestActive.title}`);
      }
    };

    const syncConfirmations = async (isInitialLoad: boolean) => {
      const confRes = await fetchBookingConfirmationsFromSupabase();
      if (!isMounted || confRes.error || confRes.data === null) return;

      const mine = confRes.data.filter(isConfirmationForThisUser);
      if (mine.length === 0) {
        return;
      }

      const nowMs = Date.now();
      for (const notif of mine) {
        const createdMs = new Date(notif.createdAt).getTime();
        const isRecent = Number.isFinite(createdMs)
          ? nowMs - createdMs < 15 * 60 * 1000
          : false;
        const shouldBeSilent = isInitialLoad && !isRecent;
        deliverCustomerConfirmation(notif, { silent: shouldBeSilent });
      }
    };

    const syncBookings = async (isInitialLoad: boolean) => {
      const bookRes = await fetchBookingsFromSupabase(servicesRef.current);

      if (!isMounted) return;

      if (bookRes.error || bookRes.data === null) {
        if (isInitialLoad && bookRes.error) {
          surfaceSupabaseLoadError(bookRes.error);
        }
        return;
      }

      const incomingRows = bookRes.data;
      const nextSig = incomingRows
        .map((a) => `${a.id}:${a.code}:${a.status}:${a.notes}`)
        .join('|');

      if (!initialBookingsSyncedRef.current) {
        initialBookingsSyncedRef.current = true;
        knownBookingCodesRef.current = new Set(incomingRows.map((b) => b.code));
        knownBookingStatusRef.current = new Map(
          incomingRows.map((b) => [b.code, b.status])
        );
        lastBookingsSigRef.current = nextSig;
        setAppointments(incomingRows);
        return;
      }

      const newlyAdded = incomingRows.filter(
        (b) => !knownBookingCodesRef.current.has(b.code)
      );
      const newlyResolvedForCustomer = incomingRows.filter((b) => {
        const prevStatus = knownBookingStatusRef.current.get(b.code);
        return (
          prevStatus &&
          prevStatus !== b.status &&
          (b.status === 'Баталгаажсан' || b.status === 'Цуцлагдсан') &&
          isAppointmentForThisUser(b)
        );
      });

      for (const b of incomingRows) {
        knownBookingCodesRef.current.add(b.code);
        knownBookingStatusRef.current.set(b.code, b.status);
      }

      if (lastBookingsSigRef.current !== nextSig) {
        lastBookingsSigRef.current = nextSig;
        setAppointments((prev) => {
          const prevNotesByCode = new Map(
            prev.filter((p) => p.notes).map((p) => [p.code, p.notes])
          );
          return incomingRows.map((row) =>
            !row.notes && prevNotesByCode.has(row.code)
              ? { ...row, notes: prevNotesByCode.get(row.code) ?? '' }
              : row
          );
        });
      }

      if (newlyAdded.length > 0 && isAdminRouteRef.current) {
        const latest = newlyAdded[0];
        playNotificationChime();
        setToastMessage(
          `Шинэ захиалга ирлээ: ${latest.patientName} (${latest.date} ${latest.time})`
        );
      }

      if (newlyResolvedForCustomer.length > 0 && !isAdminRouteRef.current) {
        for (const apt of newlyResolvedForCustomer) {
          const doc = DOCTORS.find((d) => d.id === apt.doctorId);
          const srv = MEDICAL_SERVICES.find((s) => s.id === apt.serviceId);
          const kind: 'confirmed' | 'cancelled' =
            apt.status === 'Цуцлагдсан' ? 'cancelled' : 'confirmed';
          deliverCustomerConfirmation({
            id: `status-${apt.code}-${apt.status}-${apt.date}-${apt.time}`,
            kind,
            bookingCode: apt.code,
            patientName: apt.patientName,
            patientPhone: normalizePhone8(apt.patientPhone),
            patientEmail: apt.patientEmail,
            userId: apt.userId,
            serviceName: srv?.name ?? '',
            doctorName: doc?.name ?? 'Эмч',
            date: apt.date,
            time: apt.time,
            message:
              kind === 'cancelled'
                ? `Таны ${apt.code} дугаартай ${apt.date} ${apt.time} цагийн (${doc?.name ?? 'Эмч'}) захиалга цуцлагдлаа.`
                : `Таны ${apt.code} дугаартай ${apt.date} ${apt.time} цагийн (${doc?.name ?? 'Эмч'}) захиалга баталгаажлаа.`,
            createdAt: new Date().toISOString(),
          });
        }
      }
    };

    void Promise.all([
      syncAnnouncements(true),
      syncBookings(true),
      syncConfirmations(true),
    ]);

    const announcementsChannel = supabase
      .channel('public:announcements')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'announcements' },
        (payload) => {
          if (!payload.new) return;
          const rawRow = payload.new as AnnouncementRow;

          if (
            rawRow.tag === BOOKING_CONFIRMED_TAG ||
            rawRow.tag === BOOKING_CANCELLED_TAG
          ) {
            const parsedConfirm =
              parseBookingConfirmationAnnouncementRow(rawRow);
            if (parsedConfirm && isConfirmationForThisUser(parsedConfirm)) {
              deliverCustomerConfirmation(parsedConfirm);
            }
            return;
          }

          if (rawRow.tag === BOOKING_NOTES_TAG) {
            const bookingCode = rawRow.promo_code;
            const noteText = rawRow.message?.trim();
            if (bookingCode && noteText) {
              setAppointments((prev) =>
                prev.map((a) =>
                  a.code === bookingCode && !a.notes
                    ? { ...a, notes: noteText }
                    : a
                )
              );
            }
            return;
          }

          const incoming = mapAnnouncementRowToPromotion(rawRow);
          if (knownAnnouncementIdsRef.current.has(incoming.id)) {
            return;
          }
          knownAnnouncementIdsRef.current.add(incoming.id);
          setPromotions((prev) =>
            prev.some((p) => p.id === incoming.id)
              ? prev
              : [incoming, ...prev]
          );

          if (incoming.isActive && !isAdminRouteRef.current) {
            playNotificationChime();
            if (getBrowserNotificationPermission() === 'granted') {
              void showBrowserPromoNotification(incoming);
            }
            setToastMessage(`Шинэ урамшуулал: ${incoming.title}`);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'announcements' },
        (payload) => {
          if (!payload.new) return;
          const rawRow = payload.new as AnnouncementRow;
          if (
            rawRow.tag === BOOKING_CONFIRMED_TAG ||
            rawRow.tag === BOOKING_CANCELLED_TAG ||
            rawRow.tag === BOOKING_NOTES_TAG
          ) {
            return;
          }
          const updated = mapAnnouncementRowToPromotion(rawRow);
          knownAnnouncementIdsRef.current.add(updated.id);
          setPromotions((prev) => {
            if (!isAdminRouteRef.current && !updated.isActive) {
              return prev.filter((p) => p.id !== updated.id);
            }
            const exists = prev.some((p) => p.id === updated.id);
            if (!exists) return [updated, ...prev];
            return prev.map((p) => (p.id === updated.id ? updated : p));
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'announcements' },
        (payload) => {
          if (!payload.old) return;
          const deletedId = String(
            (payload.old as { id?: string | number }).id ?? ''
          );
          if (deletedId) {
            knownAnnouncementIdsRef.current.delete(deletedId);
            setPromotions((prev) => prev.filter((p) => p.id !== deletedId));
          }
        }
      )
      .subscribe();

    const bookingConfirmationsChannel = supabase
      .channel('public:booking-confirmations')
      .on('broadcast', { event: 'booking_confirmed' }, ({ payload }) => {
        if (!payload) return;
        const incoming = payload as CustomerBookingNotification;
        if (isConfirmationForThisUser(incoming)) {
          deliverCustomerConfirmation(incoming);
        }
      })
      .subscribe();
    bookingConfirmationsChannelRef.current = bookingConfirmationsChannel;

    const bookingsChannel = supabase
      .channel('public:bookings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            const incoming = mapBookingRowToAppointment(
              payload.new as BookingRow,
              servicesRef.current
            );
            knownBookingStatusRef.current.set(incoming.code, incoming.status);
            if (knownBookingCodesRef.current.has(incoming.code)) {
              setAppointments((prev) =>
                prev.map((a) =>
                  a.code === incoming.code
                    ? { ...incoming, notes: incoming.notes || a.notes }
                    : a
                )
              );
              return;
            }
            knownBookingCodesRef.current.add(incoming.code);
            setAppointments((prev) => {
              if (
                prev.some(
                  (a) => a.id === incoming.id || a.code === incoming.code
                )
              ) {
                return prev;
              }
              return [incoming, ...prev];
            });
            if (isAdminRouteRef.current) {
              playNotificationChime();
              setToastMessage(
                `Шинэ захиалга ирлээ: ${incoming.patientName} (${incoming.date} ${incoming.time})`
              );
            }
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = mapBookingRowToAppointment(
              payload.new as BookingRow,
              servicesRef.current
            );
            const prevStatus = knownBookingStatusRef.current.get(updated.code);
            knownBookingStatusRef.current.set(updated.code, updated.status);
            setAppointments((prev) =>
              prev.map((a) =>
                a.id === updated.id || a.code === updated.code
                  ? { ...updated, notes: updated.notes || a.notes }
                  : a
              )
            );
            if (
              prevStatus &&
              prevStatus !== updated.status &&
              (updated.status === 'Баталгаажсан' ||
                updated.status === 'Цуцлагдсан') &&
              isAppointmentForThisUser(updated) &&
              !isAdminRouteRef.current
            ) {
              const doc = DOCTORS.find((d) => d.id === updated.doctorId);
              const srv = MEDICAL_SERVICES.find(
                (s) => s.id === updated.serviceId
              );
              const kind: 'confirmed' | 'cancelled' =
                updated.status === 'Цуцлагдсан' ? 'cancelled' : 'confirmed';
              deliverCustomerConfirmation({
                id: `status-${updated.code}-${updated.status}-${updated.date}-${updated.time}`,
                kind,
                bookingCode: updated.code,
                patientName: updated.patientName,
                patientPhone: normalizePhone8(updated.patientPhone),
                patientEmail: updated.patientEmail,
                userId: updated.userId,
                serviceName: srv?.name ?? '',
                doctorName: doc?.name ?? 'Эмч',
                date: updated.date,
                time: updated.time,
                message:
                  kind === 'cancelled'
                    ? `Таны ${updated.code} дугаартай ${updated.date} ${updated.time} цагийн (${doc?.name ?? 'Эмч'}) захиалга цуцлагдлаа.`
                    : `Таны ${updated.code} дугаартай ${updated.date} ${updated.time} цагийн (${doc?.name ?? 'Эмч'}) захиалга баталгаажлаа.`,
                createdAt: new Date().toISOString(),
              });
            }
          } else if (payload.eventType === 'DELETE' && payload.old) {
            const deletedId = String(
              (payload.old as { id?: string | number }).id ?? ''
            );
            if (deletedId) {
              setAppointments((prev) =>
                prev.filter((a) => a.id !== deletedId)
              );
            }
          }
        }
      )
      .subscribe();

    // 5-second polling fallback so suspended mobile WebSockets never miss new alerts, confirmations, or bookings
    const pollTimer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      void syncAnnouncements(false);
      void syncBookings(false);
      void syncConfirmations(false);
    }, 5000);

    const handleVisibilityRefresh = () => {
      if (document.visibilityState === 'visible') {
        void syncAnnouncements(false);
        void syncBookings(false);
        void syncConfirmations(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityRefresh);

    return () => {
      isMounted = false;
      window.clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', handleVisibilityRefresh);
      bookingConfirmationsChannelRef.current = null;
      void supabase.removeChannel(announcementsChannel);
      void supabase.removeChannel(bookingConfirmationsChannel);
      void supabase.removeChannel(bookingsChannel);
    };
  }, []);

  useEffect(() => {
    let active = true;
    void fetchAnnouncementsFromSupabase({ activeOnly: !isAdminRoute }).then(
      ({ data, error }) => {
        if (!active || error || !data) return;
        knownAnnouncementIdsRef.current = new Set(data.map((p) => p.id));
        lastAnnouncementsSigRef.current = data
          .map(
            (p) =>
              `${p.id}:${p.isActive ? '1' : '0'}:${p.title}:${p.message}:${p.promoCode ?? ''}`
          )
          .join('|');
        setPromotions(data);
      }
    );
    return () => {
      active = false;
    };
  }, [isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;
    let active = true;
    void fetchBookingConfirmationsFromSupabase().then(({ data, error }) => {
      if (!active || error || !data) return;
      const userPhone8 = normalizePhone8(currentUser?.phone);
      const userEmail = currentUser?.email?.toLowerCase();
      const mine = data.filter((notif) => {
        if (notif.bookingCode && myBookingCodes.includes(notif.bookingCode)) {
          return true;
        }
        if (userPhone8 && normalizePhone8(notif.patientPhone) === userPhone8) {
          return true;
        }
        if (currentUser?.id && notif.userId === currentUser.id) return true;
        if (userEmail && notif.patientEmail?.toLowerCase() === userEmail) {
          return true;
        }
        return false;
      });
      if (mine.length > 0) {
        setBookingNotifications((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const merged = [...mine.filter((m) => !existingIds.has(m.id)), ...prev];
          return merged.slice(0, 30);
        });
      }
    });
    return () => {
      active = false;
    };
  }, [currentUser, isAdminRoute, myBookingCodes]);

  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (!e.newValue) return;
      if (e.key === STORAGE_KEY) {
        try {
          const parsed = JSON.parse(e.newValue) as Appointment[];
          if (Array.isArray(parsed)) {
            setAppointments(parsed);
          }
        } catch {
          // Ignore malformed storage payload
        }
      } else if (e.key === PROMOTIONS_STORAGE_KEY) {
        try {
          const parsed = JSON.parse(e.newValue) as Promotion[];
          if (Array.isArray(parsed)) {
            setPromotions(parsed);
          }
        } catch {
          // Ignore malformed storage payload
        }
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const { todayOpenCount, todayBookedCount } = useMemo(() => {
    const bookedToday = appointments.filter(
      (a) => a.date === todayDateStr && a.status !== 'Цуцлагдсан'
    ).length;
    if (isWeekdayClosed(todayDateStr, businessSettings)) {
      return {
        todayOpenCount: 0,
        todayBookedCount: bookedToday,
      };
    }
    const totalSlots = DOCTORS.length * timeSlots.length;
    return {
      todayOpenCount: Math.max(0, totalSlots - bookedToday),
      todayBookedCount: bookedToday,
    };
  }, [appointments, businessSettings, timeSlots.length, todayDateStr]);

  const activePromotions = useMemo(
    () => promotions.filter((p) => p.isActive),
    [promotions]
  );

  const unreadNotificationCount = useMemo(
    () =>
      activePromotions.filter((p) => !readPromotionIds.includes(p.id)).length +
      bookingNotifications.filter(
        (b) => !readBookingNotificationIds.includes(b.id)
      ).length,
    [
      activePromotions,
      readPromotionIds,
      bookingNotifications,
      readBookingNotificationIds,
    ]
  );

  const featuredPromo = activePromotions[0] ?? null;

  const navigateToAdmin = () => {
    if (!isAdminUrl()) {
      window.history.pushState({}, '', '/admin');
    }
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToHome = () => {
    if (isAdminUrl()) {
      window.history.pushState({}, '', '/');
    }
    setIsAdminRoute(false);
    setActivePage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitAdmin = () => {
    setIsAdminUnlocked(false);
    navigateToHome();
  };

  const handleSelectPage = (page: PatientPage) => {
    if (isAdminRoute) {
      window.history.pushState({}, '', '/');
      setIsAdminRoute(false);
    }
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
      promoCode?: string;
    },
    userOverride?: AuthUser | null
  ): Appointment[] => {
    const activeUser = userOverride ?? currentUser;
    const maxExistingNum = appointments.reduce((maxVal, apt) => {
      const m = apt.code.match(/(\d+)$/);
      const n = m ? Number(m[1]) : 0;
      return Number.isFinite(n) && n > maxVal ? n : maxVal;
    }, 100);
    const baseNum = Math.max(101 + appointments.length, maxExistingNum + 1);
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
      status: input.source === 'Онлайн' ? 'Хүлээгдэж буй' : 'Баталгаажсан',
      source: input.source,
      createdAt: new Date().toISOString(),
      userId: activeUser?.id,
      patientEmail: activeUser?.email,
      promoCode: input.promoCode,
    }));

    for (const item of createdList) {
      knownBookingCodesRef.current.add(item.code);
      knownBookingStatusRef.current.set(item.code, item.status);
    }
    setMyBookingCodes((prev) => {
      const next = new Set(prev);
      for (const item of createdList) {
        next.add(item.code);
      }
      return Array.from(next);
    });
    setAppointments((prev) => [...createdList, ...prev]);

    void insertBookingsToSupabase(createdList, servicesRef.current).then(
      ({ data, error }) => {
      if (!error && data && data.length > 0) {
        const byCode = new Map(data.map((row) => [row.code, row]));
        setAppointments((prev) =>
          prev.map((a) => byCode.get(a.code) ?? a)
        );
      } else if (error) {
        try {
          window.alert(`Supabase алдаа: ${error}`);
        } catch {
          // Ignore if alert is blocked
        }
        setToastMessage(`Supabase алдаа: ${error}`);
      }
    });

    if (createdList.length > 0) {
      setHighlightedBookingCode(createdList[0].code);
      const isPendingOnline = input.source === 'Онлайн';
      if (createdList.length === 1) {
        setToastMessage(
          isPendingOnline
            ? `Захиалгын хүсэлт (${createdList[0].code}) илгээгдлээ — Хүлээгдэж буй.`
            : `Захиалга ${createdList[0].code} амжилттай бүртгэгдлээ.`
        );
      } else {
        const codes = createdList.map((a) => a.code).join(', ');
        setToastMessage(
          isPendingOnline
            ? `${createdList.length} цагийн захиалгын хүсэлт (${codes}) илгээгдлээ — Хүлээгдэж буй.`
            : `${createdList.length} цагийн захиалга (${codes}) амжилттай бүртгэгдлээ.`
        );
      }
    }
    return createdList;
  };

  const handleScheduleBookSlot = (prefill: BookingPrefill) => {
    if (!currentUser) {
      const doctorId = prefill.doctorId ?? DOCTORS[0].id;
      const matchingService =
        activeServices.find((s) => s.doctorIds.includes(doctorId)) ??
        activeServices[0] ??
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
          promoCode: draft.promoCode,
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
        promoCode: draft.promoCode,
        promoTitle: draft.promoTitle,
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
      promoCode: draft.promoCode,
      promoTitle: draft.promoTitle,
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
    const targetApt = appointments.find((a) => a.id === appointmentId);
    if (targetApt && status === 'Баталгаажсан') {
      void handleConfirmAndNotifyBooking(targetApt);
      return;
    }

    if (targetApt) {
      knownBookingStatusRef.current.set(targetApt.code, status);
    }

    setAppointments((prev) =>
      prev.map((apt) => (apt.id === appointmentId ? { ...apt, status } : apt))
    );

    if (targetApt) {
      void (async () => {
        const { error } = await updateBookingStatusInSupabase(targetApt, status);
        if (error) {
          try {
            window.alert(`Supabase алдаа: ${error}`);
          } catch {
            // Ignore if alert is blocked
          }
          setToastMessage(`Supabase алдаа: ${error}`);
          return;
        }

        if (status === 'Цуцлагдсан') {
          const notifRes =
            await insertBookingConfirmationNotificationToSupabase(
              targetApt,
              'cancelled',
              servicesRef.current
            );
          if (notifRes.error || !notifRes.data) {
            const errMsg = notifRes.error || 'Мэдэгдэл илгээхэд алдаа гарлаа.';
            try {
              window.alert(`Supabase алдаа: ${errMsg}`);
            } catch {
              // Ignore if alert is blocked
            }
            setToastMessage(`Supabase алдаа: ${errMsg}`);
            return;
          }

          if (bookingConfirmationsChannelRef.current) {
            void bookingConfirmationsChannelRef.current.send({
              type: 'broadcast',
              event: 'booking_confirmed',
              payload: notifRes.data,
            });
          }

          setToastMessage(
            `${targetApt.code} захиалга цуцлагдаж, ${targetApt.patientName}-д мэдэгдэл илгээгдлээ.`
          );
        }
      })();
    }

    const labelMap: Record<AppointmentStatus, string> = {
      Баталгаажсан: 'Захиалга баталгаажлаа.',
      'Хүлээгдэж буй': 'Захиалга хүлээгдэж буй төлөвт орлоо.',
      Ирсэн: 'Үйлчлүүлэгч эмнэлэгт ирсэн гэж тэмдэглэгдлээ.',
      Цуцлагдсан: 'Захиалга цуцлагдаж, цаг чөлөөлөгдлөө.',
    };
    setToastMessage(labelMap[status]);
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    const targetApt = appointments.find((a) => a.id === appointmentId);
    if (!targetApt) return;

    const prevAppointments = appointments;
    knownBookingStatusRef.current.delete(targetApt.code);
    setAppointments((prev) => prev.filter((apt) => apt.id !== appointmentId));
    setInspectedAppointment((prev) =>
      prev && prev.id === appointmentId ? null : prev
    );

    const { error } = await deleteBookingInSupabase(targetApt);
    if (error) {
      setAppointments(prevAppointments);
      knownBookingStatusRef.current.set(targetApt.code, targetApt.status);
      setToastMessage(`Захиалга устгахад алдаа гарлаа: ${error}`);
      return;
    }

    setToastMessage(`${targetApt.code} захиалга устгагдлаа.`);
  };

  const handleConfirmAndNotifyBooking = async (apt: Appointment) => {
    knownBookingStatusRef.current.set(apt.code, 'Баталгаажсан');
    setAppointments((prev) =>
      prev.map((item) =>
        item.id === apt.id || item.code === apt.code
          ? { ...item, status: 'Баталгаажсан' }
          : item
      )
    );

    const statusRes = await updateBookingStatusInSupabase(apt, 'Баталгаажсан');
    if (statusRes.error) {
      try {
        window.alert(`Supabase алдаа: ${statusRes.error}`);
      } catch {
        // Ignore if alert is blocked
      }
      setToastMessage(`Supabase алдаа: ${statusRes.error}`);
      return;
    }

    const notifRes = await insertBookingConfirmationNotificationToSupabase(
      apt,
      'confirmed',
      servicesRef.current
    );
    if (notifRes.error || !notifRes.data) {
      const errMsg = notifRes.error || 'Мэдэгдэл илгээхэд алдаа гарлаа.';
      try {
        window.alert(`Supabase алдаа: ${errMsg}`);
      } catch {
        // Ignore if alert is blocked
      }
      setToastMessage(`Supabase алдаа: ${errMsg}`);
      return;
    }

    if (bookingConfirmationsChannelRef.current) {
      void bookingConfirmationsChannelRef.current.send({
        type: 'broadcast',
        event: 'booking_confirmed',
        payload: notifRes.data,
      });
    }

    // Best-effort background Web Push delivery when /api/send-push is deployed
    const targetRef =
      normalizePhone8(apt.patientPhone) || apt.userId || apt.patientEmail || undefined;
    void sendWebPushNotification({
      title: 'Захиалга баталгаажлаа! · Таны эмнэлэг',
      body: notifRes.data.message,
      url: '/',
      tag: `clinic-booking-confirm-${apt.code}`,
      user_ref: targetRef,
    });

    setToastMessage(
      `${apt.code} захиалга баталгаажиж, ${apt.patientName}-д мэдэгдэл илгээгдлээ!`
    );
  };

  const handleViewInSchedule = (appointment: Appointment) => {
    setIsBookingOpen(false);
    if (isAdminRoute) {
      window.history.pushState({}, '', '/');
      setIsAdminRoute(false);
    }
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

  const handleSaveCustomerNote = async (
    phoneKey: string,
    note: string
  ): Promise<boolean> => {
    const trimmed = note.trim();
    const record: CustomerNoteRecord = {
      phoneKey,
      note: trimmed,
      updatedAt: new Date().toISOString(),
    };
    setCustomerNotes((prev) => ({ ...prev, [phoneKey]: record }));

    const res = await upsertCustomerNoteToSupabase(phoneKey, trimmed);
    if (res.tableMissing) {
      setNotesTableMissing(true);
      setToastMessage('Дотоод тэмдэглэл хадгалагдлаа (дотоод санд).');
      return true;
    }
    if (res.error) {
      setToastMessage(`Тэмдэглэл хадгалахад алдаа гарлаа: ${res.error}`);
      return false;
    }
    setNotesTableMissing(false);
    if (res.data) {
      setCustomerNotes((prev) => ({ ...prev, [phoneKey]: res.data! }));
    }
    setToastMessage('Дотоод тэмдэглэл хадгалагдлаа.');
    return true;
  };

  const handleSaveService = async (
    service: MedicalService
  ): Promise<boolean> => {
    const current = servicesRef.current;
    const existingIdx = current.findIndex((s) => s.id === service.id);
    const nextList =
      existingIdx >= 0
        ? current.map((s) => (s.id === service.id ? service : s))
        : [...current, service];
    const sortOrder = existingIdx >= 0 ? existingIdx : nextList.length - 1;

    servicesRef.current = nextList;
    setServices(nextList);

    const res = !servicesSeededInDbRef.current
      ? await upsertManyServicesToSupabase(nextList)
      : await upsertServiceToSupabase(service, sortOrder);

    if (res.tableMissing) {
      setServicesTableMissing(true);
      setToastMessage('Үйлчилгээ хадгалагдлаа (дотоод санд).');
      return true;
    }
    if (res.error) {
      setToastMessage(`Үйлчилгээ хадгалахад алдаа гарлаа: ${res.error}`);
      return false;
    }
    servicesSeededInDbRef.current = true;
    setServicesTableMissing(false);
    setToastMessage(
      existingIdx >= 0
        ? 'Үйлчилгээний мэдээлэл шинэчлэгдлээ.'
        : 'Шинэ үйлчилгээ амжилттай нэмэгдлээ.'
    );
    return true;
  };

  const handleToggleServiceActive = async (
    serviceId: string,
    nextActive: boolean
  ): Promise<boolean> => {
    const current = servicesRef.current;
    const nextList = current.map((s) =>
      s.id === serviceId ? { ...s, isActive: nextActive } : s
    );

    servicesRef.current = nextList;
    setServices(nextList);

    const res = !servicesSeededInDbRef.current
      ? await upsertManyServicesToSupabase(nextList)
      : await toggleServiceActiveInSupabase(serviceId, nextActive);

    if (res.tableMissing) {
      setServicesTableMissing(true);
      setToastMessage(
        nextActive
          ? 'Үйлчилгээ идэвхтэй боллоо (дотоод санд).'
          : 'Үйлчилгээ түр нуугдлаа (дотоод санд).'
      );
      return true;
    }
    if (res.error) {
      setToastMessage(`Төлөв өөрчлөхөд алдаа гарлаа: ${res.error}`);
      return false;
    }
    servicesSeededInDbRef.current = true;
    setServicesTableMissing(false);
    setToastMessage(
      nextActive ? 'Үйлчилгээ идэвхтэй боллоо.' : 'Үйлчилгээ түр нуугдлаа.'
    );
    return true;
  };

  const handleDeleteService = async (serviceId: string): Promise<boolean> => {
    const current = servicesRef.current;
    if (current.length <= 1) {
      setToastMessage('Хамгийн багадаа 1 үйлчилгээ байх ёстой.');
      return false;
    }
    const nextList = current.filter((s) => s.id !== serviceId);
    servicesRef.current = nextList;
    setServices(nextList);

    const res = !servicesSeededInDbRef.current
      ? await upsertManyServicesToSupabase(nextList)
      : await deleteServiceFromSupabase(serviceId);

    if (res.tableMissing) {
      setServicesTableMissing(true);
      setToastMessage('Үйлчилгээ устгагдлаа (дотоод санд).');
      return true;
    }
    if (res.error) {
      setToastMessage(`Үйлчилгээ устгахад алдаа гарлаа: ${res.error}`);
      return false;
    }
    servicesSeededInDbRef.current = true;
    setServicesTableMissing(false);
    setToastMessage('Үйлчилгээ устгагдлаа.');
    return true;
  };

  const handleSaveBusinessSettings = async (
    settings: ClinicBusinessSettings
  ): Promise<boolean> => {
    setBusinessSettings(settings);
    const res = await upsertBusinessSettingsToSupabase(settings);
    if (res.tableMissing) {
      setSettingsTableMissing(true);
      setToastMessage('Ажлын цагийн хуваарь хадгалагдлаа (дотоод санд).');
      return true;
    }
    if (res.error) {
      setToastMessage(`Тохиргоо хадгалахад алдаа гарлаа: ${res.error}`);
      return false;
    }
    setSettingsTableMissing(false);
    if (res.data) {
      setBusinessSettings(res.data);
    }
    setToastMessage('Ажлын цагийн хуваарь амжилттай шинэчлэгдлээ.');
    return true;
  };

  const handleRequestPushPermission = async () => {
    setIsSubscribingPush(true);
    setPushStatusMessage(null);
    try {
      const res = await subscribeToPush(currentUserPushRef);
      setNotificationPermission(res.permission);
      setIsPushSubscribed(res.ok);
      setPushStatusMessage(res.message);

      if (res.ok || res.status === 'missing-vapid-key') {
        void showBrowserPromoNotification({
          id: 'permission-welcome',
          title: 'Мэдэгдэл амжилттай идэвхжлээ!',
          type: 'Чухал мэдээлэл',
          message:
            'Шинэ хямдрал, захиалгын хариу болон сануулгыг та цаг алдалгүй авах болно.',
        });
        setToastMessage(res.message.split('\n')[0]);
      } else if (res.status !== 'dismissed') {
        setToastMessage(res.message.split('\n')[0]);
      }
    } finally {
      setIsSubscribingPush(false);
    }
  };

  const handleSendTestNotification = async () => {
    const target = featuredPromo ?? {
      id: `test-${Date.now()}`,
      title: 'Амралтын өдрийн 20% хөнгөлөлт',
      type: 'Хөнгөлөлт' as const,
      message: 'Таны эмнэлгийн урамшууллын мэдэгдлийн туршилт амжилттай.',
      promoCode: 'VIP20',
    };

    const existingSub = await getExistingPushSubscription();
    if (existingSub?.endpoint) {
      const pushRes = await sendWebPushNotification({
        title: `Таны эмнэлэг · ${target.title}`,
        body: target.promoCode
          ? `${target.message} · Код: ${target.promoCode}`
          : target.message,
        url: '/',
        tag: `clinic-test-${Date.now()}`,
        endpoint: existingSub.endpoint,
      });

      if (pushRes.ok) {
        const msg = 'Background Web Push туршилтын мэдэгдэл амжилттай илгээгдлээ!';
        setPushStatusMessage(msg);
        setToastMessage(msg);
        return;
      }

      if ((pushRes.removed ?? 0) > 0) {
        setIsPushSubscribed(false);
        const msg =
          pushRes.error ||
          'Push бүртгэл хуучирсан тул устгагдлаа. Мэдэгдэл дахин асаана уу.';
        setPushStatusMessage(msg);
        setToastMessage(msg);
        return;
      }

      if (pushRes.error) {
        setPushStatusMessage(`Web Push алдаа: ${pushRes.error}`);
      }
      const fallbackSent = await showBrowserPromoNotification(target);
      if (fallbackSent) {
        setToastMessage(
          pushRes.error
            ? `Дотоод мэдэгдэл гарлаа. (Web Push: ${pushRes.error})`
            : 'Туршилтын мэдэгдэл илгээгдлээ.'
        );
      } else {
        setToastMessage(
          pushRes.error || 'Мэдэгдэл илгээхийн тулд эхлээд зөвшөөрөл олгоно уу.'
        );
      }
      return;
    }

    const sent = await showBrowserPromoNotification(target);
    if (sent) {
      setToastMessage('Туршилтын мэдэгдэл илгээгдлээ.');
    } else {
      setToastMessage('Мэдэгдэл илгээхийн тулд эхлээд зөвшөөрөл олгоно уу.');
    }
  };

  const handleCreatePromotion = async (input: {
    title: string;
    type: PromotionType;
    message: string;
    promoCode?: string;
    expiresAt?: string;
  }): Promise<boolean> => {
    const { data, error } = await insertAnnouncementToSupabase(input);
    if (error || !data) {
      const errMsg = error || 'Тодорхойгүй алдаа гарлаа.';
      try {
        window.alert(`Supabase алдаа: ${errMsg}`);
      } catch {
        // Ignore if alert is blocked in embedded preview
      }
      setToastMessage(`Supabase алдаа: ${errMsg}`);
      return false;
    }

    knownAnnouncementIdsRef.current.add(data.id);
    setPromotions((prev) =>
      prev.some((p) => p.id === data.id) ? prev : [data, ...prev]
    );
    if (getBrowserNotificationPermission() === 'granted') {
      void showBrowserPromoNotification(data);
    }
    if (data.isActive) {
      void sendWebPushNotification({
        title: `Таны эмнэлэг · ${data.title}`,
        body: data.promoCode
          ? `${data.message} · Код: ${data.promoCode}`
          : data.message,
        url: '/',
        tag: `clinic-promo-${data.id}`,
      });
    }
    setToastMessage('Supabase руу амжилттай илгээгдлээ!');
    return true;
  };

  const handleTogglePromotionActive = (promotionId: string) => {
    const target = promotions.find((p) => p.id === promotionId);
    if (!target) return;
    const nextIsActive = !target.isActive;
    setPromotions((prev) =>
      prev.map((p) =>
        p.id === promotionId ? { ...p, isActive: nextIsActive } : p
      )
    );
    void toggleAnnouncementInSupabase(promotionId, nextIsActive).then(
      ({ error }) => {
        if (error) {
          setPromotions((prev) =>
            prev.map((p) =>
              p.id === promotionId ? { ...p, isActive: target.isActive } : p
            )
          );
          try {
            window.alert(`Supabase алдаа: ${error}`);
          } catch {
            // Ignore if alert is blocked
          }
          setToastMessage(`Supabase алдаа: ${error}`);
          return;
        }
        setToastMessage('Урамшууллын төлөв шинэчлэгдлээ.');
      }
    );
  };

  const handleDeletePromotion = (promotionId: string) => {
    const previousList = promotions;
    knownAnnouncementIdsRef.current.delete(promotionId);
    setPromotions((prev) => prev.filter((p) => p.id !== promotionId));
    void deleteAnnouncementInSupabase(promotionId).then(({ error }) => {
      if (error) {
        knownAnnouncementIdsRef.current.add(promotionId);
        setPromotions(previousList);
        try {
          window.alert(`Supabase алдаа: ${error}`);
        } catch {
          // Ignore if alert is blocked
        }
        setToastMessage(`Supabase алдаа: ${error}`);
        return;
      }
      setToastMessage('Урамшуулал устгагдлаа.');
    });
  };

  const handleMarkAllNotificationsRead = () => {
    setReadPromotionIds((prev) => {
      const nextSet = new Set(prev);
      for (const p of activePromotions) {
        nextSet.add(p.id);
      }
      return Array.from(nextSet);
    });
    setReadBookingNotificationIds((prev) => {
      const nextSet = new Set(prev);
      for (const b of bookingNotifications) {
        nextSet.add(b.id);
      }
      return Array.from(nextSet);
    });
  };

  const handleUsePromotion = (promo: Promotion) => {
    setReadPromotionIds((prev) =>
      prev.includes(promo.id) ? prev : [...prev, promo.id]
    );
    setIsNotificationsOpen(false);
    handleOpenBooking({
      date: selectedScheduleDate,
      source: 'Онлайн',
      promoCode: promo.promoCode,
      promoTitle: promo.title,
    });
  };

  const handleViewBookingNotification = (
    notif: CustomerBookingNotification
  ) => {
    setReadBookingNotificationIds((prev) =>
      prev.includes(notif.id) ? prev : [...prev, notif.id]
    );
    setIsNotificationsOpen(false);
    setHighlightedBookingCode(notif.bookingCode);
    setActivePage('bookings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen flex flex-col overflow-x-clip rounded-none bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors">
      {/* Full-Bleed Clinic Background Photo + Subtle Readability Veil (non-home pages) */}
      {!(!isAdminRoute && activePage === 'home') && (
        <div
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[var(--bg-page)]"
          aria-hidden="true"
        >
          <img
            src={CLINIC_BACKDROP_IMAGE}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center scale-[1.01]"
          />
          <div className="absolute inset-0 bg-[#F6F8F7]/78 dark:bg-[#090C10]/84 backdrop-blur-[2px] transition-colors" />
        </div>
      )}

      <div
        className={`relative z-10 min-h-screen flex flex-col ${
          isAdminRoute ? 'pb-24 lg:pb-8' : 'pb-20 md:pb-0'
        }`}
      >
        {isMapsQuotaExceeded && (
          <div className="bg-amber-50 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-[0_2px_10px_rgba(245,158,11,0.14)]">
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

        {/* Live Toast Feedback */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key={toastMessage}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.95, ease: GRACEFUL_EASE }}
              role="status"
              aria-live="polite"
              className="fixed bottom-20 md:bottom-5 right-3.5 sm:right-5 left-3.5 sm:left-auto z-50 sm:max-w-sm bg-[#1E293B] dark:bg-[#171F23] text-white text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl shadow-[0_8px_28px_rgba(0,0,0,0.28)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {isAdminRoute ? (
          !isAdminUnlocked ? (
            <AdminLockScreen
              isDark={isDark}
              onToggleDark={() => setIsDark((prev) => !prev)}
              onUnlockSuccess={() => {
                setIsAdminUnlocked(true);
                setToastMessage('Ажилтны самбар нээгдлээ.');
              }}
              onNavigateHome={navigateToHome}
            />
          ) : (
            <>
              {/* Dedicated Staff Header Bar */}
              <header className="fixed top-0 inset-x-0 z-40 bg-white/92 dark:bg-[#111C18]/94 backdrop-blur-xl transition-colors">
                <div className="max-w-[1260px] mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white inline-flex items-center justify-center shrink-0 shadow-[0_2px_10px_rgba(15,157,118,0.35)]"
                      aria-hidden="true"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M6.5 2.5C6.5 1.94772 6.94772 1.5 7.5 1.5H8.5C9.05228 1.5 9.5 1.94772 9.5 2.5V6.5H13.5C14.0523 6.5 14.5 6.94772 14.5 7.5V8.5C14.5 9.05228 14.0523 9.5 13.5 9.5H9.5V13.5C9.5 14.0523 9.05228 14.5 8.5 14.5H7.5C6.94772 14.5 6.5 14.0523 6.5 13.5V9.5H2.5C1.94772 9.5 1.5 9.05228 1.5 8.5V7.5C1.5 6.94772 1.94772 6.5 2.5 6.5H6.5V2.5Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="text-sm sm:text-base font-bold text-[#1E293B] dark:text-slate-100 whitespace-nowrap">
                        Таны эмнэлэг
                      </p>
                      <p className="text-[11px] font-medium text-[#0B7D5D] dark:text-emerald-400 whitespace-nowrap">
                        <span className="sm:hidden">Удирдлага</span>
                        <span className="hidden sm:inline">Хүлээн авах самбар</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <ThemeSwitch
                      isDark={isDark}
                      onToggleDark={() => setIsDark((prev) => !prev)}
                    />
                    <button
                      type="button"
                      onClick={handleExitAdmin}
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-3 sm:px-4 text-xs sm:text-sm font-semibold rounded-xl bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md text-[#1E293B] dark:text-slate-100 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">
                        Гарах / Үндсэн сайт руу буцах
                      </span>
                      <span className="sm:hidden">Гарах</span>
                    </button>
                  </div>
                </div>
              </header>

              <main className="flex-1 pt-14 sm:pt-16">
                <motion.div
                  key="admin-reception"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.95, ease: GRACEFUL_EASE }}
                >
                  <ReceptionDashboard
                    todayDateStr={todayDateStr}
                    tomorrowDateStr={tomorrowDateStr}
                    appointments={appointments}
                    services={services}
                    timeSlots={timeSlots}
                    businessSettings={businessSettings}
                    customerNotes={customerNotes}
                    notesTableMissing={notesTableMissing}
                    servicesTableMissing={servicesTableMissing}
                    settingsTableMissing={settingsTableMissing}
                    promotions={promotions}
                    permissionState={notificationPermission}
                    onRequestPermission={() => {
                      void handleRequestPushPermission();
                    }}
                    onCreatePromotion={handleCreatePromotion}
                    onTogglePromotionActive={handleTogglePromotionActive}
                    onDeletePromotion={handleDeletePromotion}
                    onUpdateStatus={handleUpdateStatus}
                    onDeleteAppointment={handleDeleteAppointment}
                    onConfirmAndNotify={handleConfirmAndNotifyBooking}
                    onAddWalkInBooking={() =>
                      handleOpenBooking({
                        date: todayDateStr,
                        source: 'Утас / Хүлээн авах',
                      })
                    }
                    onInspectAppointment={(apt) => setInspectedAppointment(apt)}
                    onResetDemoData={handleResetDemoData}
                    onSaveCustomerNote={handleSaveCustomerNote}
                    onSaveService={handleSaveService}
                    onToggleServiceActive={handleToggleServiceActive}
                    onDeleteService={handleDeleteService}
                    onSaveBusinessSettings={handleSaveBusinessSettings}
                    onShowToast={(msg) => setToastMessage(msg)}
                  />
                </motion.div>
              </main>
            </>
          )
        ) : (
          <>
            <Header
              activePage={activePage}
              isDark={isDark}
              isInstalled={isInstalled}
              currentUser={currentUser}
              unreadNotificationCount={unreadNotificationCount}
              transparentOverHero={activePage === 'home'}
              onToggleDark={() => setIsDark((prev) => !prev)}
              onSelectPage={handleSelectPage}
              onOpenBooking={() =>
                handleOpenBooking({
                  date: selectedScheduleDate,
                  source: 'Онлайн',
                })
              }
              onOpenInstallModal={() => setIsInstallModalOpen(true)}
              onOpenAuthModal={() => {
                setPendingBookingDraft(null);
                setIsAuthModalOpen(true);
              }}
              onOpenNotifications={() => {
                setNotificationPermission(getBrowserNotificationPermission());
                setIsNotificationsOpen(true);
              }}
              onSignOut={handleSignOut}
            />

            <main className={`flex-1 ${activePage === 'home' ? '' : 'pt-14 sm:pt-16'}`}>
              {featuredPromo &&
                activePage === 'schedule' &&
                dismissedBannerPromoId !== featuredPromo.id && (
                  <PromoBanner
                    promotion={featuredPromo}
                    onUsePromotion={handleUsePromotion}
                    onDismiss={() => setDismissedBannerPromoId(featuredPromo.id)}
                  />
                )}

              <motion.div
                key={`patient-${activePage}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, ease: GRACEFUL_EASE }}
              >
                {activePage === 'home' && (
                  <HeroSection
                    todayOpenCount={todayOpenCount}
                    todayBookedCount={todayBookedCount}
                    isInstalled={isInstalled}
                    todayDateStr={todayDateStr}
                    appointments={appointments}
                    timeSlots={timeSlots}
                    promoBannerSlot={
                      featuredPromo &&
                      dismissedBannerPromoId !== featuredPromo.id ? (
                        <PromoBanner
                          promotion={featuredPromo}
                          onUsePromotion={handleUsePromotion}
                          onDismiss={() =>
                            setDismissedBannerPromoId(featuredPromo.id)
                          }
                        />
                      ) : undefined
                    }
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
                    onBookWithDoctor={handleBookWithDoctor}
                  />
                )}

                {activePage === 'services' && (
                  <ServicesSection
                    services={activeServices}
                    onSelectServiceForBooking={handleSelectServiceForBooking}
                  />
                )}

                {activePage === 'doctors' && (
                  <DoctorsSection
                    todayDateStr={todayDateStr}
                    appointments={appointments}
                    timeSlots={timeSlots}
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
                    timeSlots={timeSlots}
                    businessSettings={businessSettings}
                    highlightedBookingCode={highlightedBookingCode}
                    onBookSlot={handleScheduleBookSlot}
                    onInspectAppointment={(apt) => setInspectedAppointment(apt)}
                  />
                )}

                {activePage === 'bookings' && (
                  <MyBookingsSection
                    appointments={appointments}
                    services={services}
                    highlightedBookingCode={highlightedBookingCode}
                    currentUser={currentUser}
                    permissionState={notificationPermission}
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
              </motion.div>
            </main>

            <Footer
              onSelectPage={handleSelectPage}
              onOpenBooking={() =>
                handleOpenBooking({
                  date: selectedScheduleDate,
                  source: 'Онлайн',
                })
              }
              onOpenAdmin={navigateToAdmin}
            />

            <MobileBottomBar
              activePage={activePage}
              isInstalled={isInstalled}
              onSelectPage={handleSelectPage}
              onOpenBooking={() =>
                handleOpenBooking({
                  date: selectedScheduleDate,
                  source: 'Онлайн',
                })
              }
              onOpenInstallModal={() => setIsInstallModalOpen(true)}
            />
          </>
        )}

        <BookingModal
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          prefill={bookingPrefill}
          days={days}
          appointments={appointments}
          services={activeServices}
          timeSlots={timeSlots}
          businessSettings={businessSettings}
          currentUser={currentUser}
          onRequireAuthForBooking={handleRequireAuthForBooking}
          onConfirmBooking={handleConfirmBooking}
          onViewInSchedule={handleViewInSchedule}
          permissionState={notificationPermission}
          onPermissionUpdated={setNotificationPermission}
          onShowToast={(msg) => setToastMessage(msg)}
        />

        {!isAdminRoute && (
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => {
              setIsAuthModalOpen(false);
              setPendingBookingDraft(null);
            }}
            pendingDraft={pendingBookingDraft}
            services={activeServices}
            onPhoneAuth={authenticateWithPhone}
            onGmailAuth={authenticateWithGmail}
            onAuthSuccess={handleAuthSuccess}
          />
        )}

        <BookingDetailModal
          appointment={
            inspectedAppointment
              ? (appointments.find(
                  (a) =>
                    a.id === inspectedAppointment.id ||
                    a.code === inspectedAppointment.code
                ) ?? inspectedAppointment)
              : null
          }
          services={services}
          onClose={() => setInspectedAppointment(null)}
          allowAdminActions={isAdminRoute && isAdminUnlocked}
          onUpdateStatus={
            isAdminRoute && isAdminUnlocked ? handleUpdateStatus : undefined
          }
          onConfirmAndNotify={
            isAdminRoute && isAdminUnlocked
              ? handleConfirmAndNotifyBooking
              : undefined
          }
        />

        {!isAdminRoute && (
          <NotificationDrawer
            isOpen={isNotificationsOpen}
            onClose={() => setIsNotificationsOpen(false)}
            promotions={activePromotions}
            readIds={readPromotionIds}
            bookingNotifications={bookingNotifications}
            readBookingIds={readBookingNotificationIds}
            permissionState={notificationPermission}
            isPushSubscribed={isPushSubscribed}
            isSubscribingPush={isSubscribingPush}
            pushStatusMessage={pushStatusMessage}
            onRequestPermission={() => {
              void handleRequestPushPermission();
            }}
            onSendTestNotification={() => {
              void handleSendTestNotification();
            }}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onUsePromotion={handleUsePromotion}
            onViewBookingNotification={handleViewBookingNotification}
          />
        )}

        {!isAdminRoute && (
          <PWAInstallModal
            isOpen={isInstallModalOpen}
            onClose={() => setIsInstallModalOpen(false)}
            isInstallable={isInstallable}
            isInstalled={isInstalled}
            isIOS={isIOS}
            isAndroid={isAndroid}
            onTriggerNativeInstall={install}
          />
        )}

        {!isAdminRoute && (
          <NotificationPrompt
            permissionState={notificationPermission}
            userRef={currentUserPushRef}
            onPermissionUpdated={setNotificationPermission}
            onPushSubscribed={(subscribed, message) => {
              setIsPushSubscribed(subscribed);
              if (message) {
                setPushStatusMessage(message);
              }
            }}
            onShowToast={(msg) => setToastMessage(msg)}
            onOpenInstallGuide={() => setIsInstallModalOpen(true)}
          />
        )}
      </div>
    </div>
    </MotionConfig>
  );
}

