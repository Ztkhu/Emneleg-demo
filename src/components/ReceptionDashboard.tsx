import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BellRing,
  CalendarCheck2,
  CalendarClock,
  Check,
  Clock,
  FileSpreadsheet,
  LayoutDashboard,
  Megaphone,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Stethoscope,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { DOCTORS, MEDICAL_SERVICES, TIME_SLOTS } from '../data/clinicData';
import {
  Appointment,
  AppointmentStatus,
  ClinicBusinessSettings,
  CustomerNoteRecord,
  MedicalService,
  Promotion,
  PromotionType,
} from '../types';
import { formatMnt, formatPhoneDisplay } from '../utils/dateUtils';
import { BrowserNotificationState } from '../utils/notifications';
import { ClinicSettingsTab } from './admin/ClinicSettingsTab';
import { CustomersCrmTab } from './admin/CustomersCrmTab';
import { ReportsTab } from './admin/ReportsTab';
import {
  AnimatedNumber,
  GlideIn,
  GRACEFUL_EASE,
} from './MotionPrimitives';
import { PromotionsAdminPanel } from './PromotionsAdminPanel';
import { StatusLabel } from './StatusLabel';

export type AdminMenuId =
  | 'overview'
  | 'bookings'
  | 'customers'
  | 'promotions'
  | 'reports'
  | 'services'
  | 'hours';

interface AdminMenuItem {
  id: AdminMenuId;
  label: string;
  shortLabel: string;
  description: string;
  Icon: typeof LayoutDashboard;
  group: 'daily' | 'config';
  badge?: number;
}

interface ReceptionDashboardProps {
  todayDateStr: string;
  tomorrowDateStr: string;
  appointments: Appointment[];
  services?: MedicalService[];
  timeSlots?: string[];
  businessSettings: ClinicBusinessSettings;
  customerNotes: Record<string, CustomerNoteRecord>;
  notesTableMissing: boolean;
  servicesTableMissing: boolean;
  settingsTableMissing: boolean;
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
  onTogglePromotionActive: (promotionId: string) => void;
  onDeletePromotion: (promotionId: string) => void;
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus) => void;
  onDeleteAppointment?: (appointmentId: string) => Promise<void> | void;
  onConfirmAndNotify: (appointment: Appointment) => Promise<void> | void;
  onAddWalkInBooking: () => void;
  onInspectAppointment: (appointment: Appointment) => void;
  onResetDemoData: () => void;
  onSaveCustomerNote: (phoneKey: string, note: string) => Promise<boolean>;
  onSaveService: (service: MedicalService) => Promise<boolean>;
  onToggleServiceActive: (serviceId: string, nextActive: boolean) => Promise<boolean>;
  onDeleteService: (serviceId: string) => Promise<boolean>;
  onSaveBusinessSettings: (settings: ClinicBusinessSettings) => Promise<boolean>;
  onShowToast?: (message: string) => void;
}

export function ReceptionDashboard({
  todayDateStr,
  tomorrowDateStr,
  appointments,
  services = MEDICAL_SERVICES,
  timeSlots = TIME_SLOTS,
  businessSettings,
  customerNotes,
  notesTableMissing,
  servicesTableMissing,
  settingsTableMissing,
  promotions,
  permissionState,
  onRequestPermission,
  onCreatePromotion,
  onTogglePromotionActive,
  onDeletePromotion,
  onUpdateStatus,
  onDeleteAppointment,
  onConfirmAndNotify,
  onAddWalkInBooking,
  onInspectAppointment,
  onResetDemoData,
  onSaveCustomerNote,
  onSaveService,
  onToggleServiceActive,
  onDeleteService,
  onSaveBusinessSettings,
  onShowToast,
}: ReceptionDashboardProps) {
  const [activeMenu, setActiveMenu] = useState<AdminMenuId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Booking list filters
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'tomorrow'>(
    'today'
  );
  const [statusFilter, setStatusFilter] = useState<
    'Бүгд' | AppointmentStatus
  >('Бүгд');
  const [doctorFilter, setDoctorFilter] = useState<string>('all');
  const [notifyingId, setNotifyingId] = useState<string | null>(null);
  const [recentlyNotifiedIds, setRecentlyNotifiedIds] = useState<string[]>([]);
  const [confirmDeleteBookingId, setConfirmDeleteBookingId] = useState<
    string | null
  >(null);

  const serviceMap = useMemo(
    () => new Map(services.map((s) => [s.id, s])),
    [services]
  );

  const handleConfirmClick = async (apt: Appointment) => {
    setNotifyingId(apt.id);
    try {
      await onConfirmAndNotify(apt);
      setRecentlyNotifiedIds((prev) =>
        prev.includes(apt.id) ? prev : [...prev, apt.id]
      );
      window.setTimeout(() => {
        setRecentlyNotifiedIds((prev) => prev.filter((id) => id !== apt.id));
      }, 3500);
    } finally {
      setNotifyingId((curr) => (curr === apt.id ? null : curr));
    }
  };

  // Overview KPI Cards (Calculated dynamically from bookings)
  const kpiStats = useMemo(() => {
    const currentMonthPrefix = todayDateStr.slice(0, 7);
    const todayApts = appointments.filter(
      (a) => a.date === todayDateStr && a.status !== 'Цуцлагдсан'
    );
    const pendingList = appointments
      .filter((a) => a.status === 'Хүлээгдэж буй')
      .slice()
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      });

    let monthlyRevenue = 0;
    const serviceCounts = new Map<string, number>();

    for (const apt of appointments) {
      if (apt.status === 'Цуцлагдсан') continue;

      serviceCounts.set(
        apt.serviceId,
        (serviceCounts.get(apt.serviceId) ?? 0) + 1
      );

      if (
        apt.date.startsWith(currentMonthPrefix) &&
        (apt.status === 'Баталгаажсан' || apt.status === 'Ирсэн')
      ) {
        monthlyRevenue += serviceMap.get(apt.serviceId)?.priceMnt ?? 0;
      }
    }

    let topServiceName = 'Мэдээлэлгүй';
    let topServiceCount = 0;
    for (const [srvId, count] of serviceCounts.entries()) {
      if (count > topServiceCount) {
        topServiceCount = count;
        topServiceName = serviceMap.get(srvId)?.name ?? srvId;
      }
    }

    const totalSlots = DOCTORS.length * timeSlots.length;
    const openSlotsToday = Math.max(0, totalSlots - todayApts.length);

    return {
      todayCount: todayApts.length,
      totalPending: pendingList.length,
      pendingList,
      monthlyRevenue,
      topServiceName,
      topServiceCount,
      openSlotsToday,
    };
  }, [appointments, todayDateStr, serviceMap, timeSlots.length]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments
      .filter((apt) => {
        if (dateFilter === 'today' && apt.date !== todayDateStr) return false;
        if (dateFilter === 'tomorrow' && apt.date !== tomorrowDateStr)
          return false;
        if (statusFilter !== 'Бүгд' && apt.status !== statusFilter)
          return false;
        if (doctorFilter !== 'all' && apt.doctorId !== doctorFilter)
          return false;
        if (!q) return true;
        const doc = DOCTORS.find((d) => d.id === apt.doctorId);
        const srv = serviceMap.get(apt.serviceId);
        return (
          apt.code.toLowerCase().includes(q) ||
          apt.patientName.toLowerCase().includes(q) ||
          apt.patientPhone.includes(q) ||
          (doc?.name.toLowerCase().includes(q) ?? false) ||
          (srv?.name.toLowerCase().includes(q) ?? false)
        );
      })
      .slice()
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      });
  }, [
    appointments,
    searchQuery,
    dateFilter,
    statusFilter,
    doctorFilter,
    todayDateStr,
    tomorrowDateStr,
    serviceMap,
  ]);

  const statusCounts = useMemo(() => {
    const counts: Record<'Бүгд' | AppointmentStatus, number> = {
      Бүгд: 0,
      'Хүлээгдэж буй': 0,
      Баталгаажсан: 0,
      Ирсэн: 0,
      Цуцлагдсан: 0,
    };
    for (const apt of appointments) {
      if (dateFilter === 'today' && apt.date !== todayDateStr) continue;
      if (dateFilter === 'tomorrow' && apt.date !== tomorrowDateStr) continue;
      if (doctorFilter !== 'all' && apt.doctorId !== doctorFilter) continue;
      counts['Бүгд'] += 1;
      counts[apt.status] = (counts[apt.status] ?? 0) + 1;
    }
    return counts;
  }, [appointments, dateFilter, doctorFilter, todayDateStr, tomorrowDateStr]);

  const statusTabs: Array<'Бүгд' | AppointmentStatus> = [
    'Бүгд',
    'Хүлээгдэж буй',
    'Баталгаажсан',
    'Ирсэн',
    'Цуцлагдсан',
  ];

  const menuItems: AdminMenuItem[] = [
    {
      id: 'overview',
      label: 'Тойм',
      shortLabel: 'Тойм',
      description: 'Өнөөдрийн үзүүлэлт ба шуурхай үйлдэл',
      Icon: LayoutDashboard,
      group: 'daily',
    },
    {
      id: 'bookings',
      label: 'Захиалгууд',
      shortLabel: 'Захиалга',
      description: 'Цаг захиалга шүүх, баталгаажуулах ба төлөв солих',
      Icon: CalendarCheck2,
      group: 'daily',
      badge: kpiStats.totalPending > 0 ? kpiStats.totalPending : undefined,
    },
    {
      id: 'customers',
      label: 'Үйлчлүүлэгчид',
      shortLabel: 'Харилцагч',
      description: 'Утасны дугаараар нэгтгэсэн сан ба дотоод тэмдэглэл',
      Icon: Users,
      group: 'daily',
    },
    {
      id: 'promotions',
      label: 'Урамшуулал',
      shortLabel: 'Мэдэгдэл',
      description: 'Хөнгөлөлт ба push мэдэгдэл илгээх',
      Icon: Megaphone,
      group: 'daily',
    },
    {
      id: 'reports',
      label: 'Тайлан',
      shortLabel: 'Тайлан',
      description: 'Орлогын тооцоо ба Excel / CSV татах',
      Icon: FileSpreadsheet,
      group: 'config',
    },
    {
      id: 'services',
      label: 'Үйлчилгээ, үнэ',
      shortLabel: 'Үйлчилгээ',
      description: 'Үйлчилгээ нэмэх, үнэ засах, нуух ба устгах',
      Icon: Stethoscope,
      group: 'config',
    },
    {
      id: 'hours',
      label: 'Ажлын цаг',
      shortLabel: 'Цаг',
      description: 'Нээх/хаах цаг, цайны завсарлага ба амрах өдрүүд',
      Icon: Clock,
      group: 'config',
    },
  ];

  const activeItem =
    menuItems.find((item) => item.id === activeMenu) ?? menuItems[0];
  const dailyItems = menuItems.filter((item) => item.group === 'daily');
  const configItems = menuItems.filter((item) => item.group === 'config');

  const navigateMenu = (id: AdminMenuId) => {
    setActiveMenu(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToPending = () => {
    setDateFilter('all');
    setStatusFilter('Хүлээгдэж буй');
    navigateMenu('bookings');
  };

  const activeServicesCount = services.filter((s) => s.isActive !== false).length;
  const activePromosCount = promotions.filter((p) => p.isActive).length;

  const renderMenuButton = (item: AdminMenuItem, onClick: () => void) => {
    const active = activeMenu === item.id;
    const Icon = item.Icon;
    return (
      <button
        key={item.id}
        type="button"
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-between gap-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
          active
            ? 'bg-emerald-600 text-white shadow-[0_4px_16px_rgba(5,150,105,0.3)]'
            : 'text-slate-700 dark:text-slate-200 hover:bg-[#F4F7F6] dark:hover:bg-[#171F23]'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="leading-snug text-left">{item.label}</span>
        </span>
        {item.badge !== undefined && (
          <span
            className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full leading-none tabular-nums shrink-0 ${
              active ? 'bg-white/25 text-white' : 'bg-amber-500 text-white'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <section className="py-3.5 sm:py-6 lg:py-8">
      <div className="max-w-[1260px] mx-auto px-3.5 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start">
          {/* Desktop Sticky Sidebar Menu */}
          <aside
            aria-label="Удирдлагын цэс"
            className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-20 bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl p-3.5 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] space-y-5"
          >
            <div className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Өдөр тутмын ажил
              </p>
              {dailyItems.map((item) =>
                renderMenuButton(item, () => navigateMenu(item.id))
              )}
            </div>

            <div className="space-y-1 pt-2">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Тайлан ба тохиргоо
              </p>
              {configItems.map((item) =>
                renderMenuButton(item, () => navigateMenu(item.id))
              )}
            </div>

            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={onAddWalkInBooking}
                className="w-full min-h-[42px] px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-xl transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Шууд цаг бүртгэх</span>
              </button>
              <button
                type="button"
                onClick={onResetDemoData}
                className="w-full min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-[#F4F7F6] dark:bg-[#171F23] hover:bg-slate-200/70 dark:hover:bg-[#1F2A2F] rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Жишээ өгөгдөл сэргээх</span>
              </button>
            </div>
          </aside>

          {/* Main Active Page Area */}
          <div className="flex-1 min-w-0 w-full space-y-4 sm:space-y-5">
            {/* Clean Active Section Header Bar */}
            <GlideIn trigger="mount" duration={0.85} yOffset={16}>
              <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl px-3.5 sm:px-5 py-3 sm:py-4 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(true)}
                    aria-label="Удирдлагын цэс нээх"
                    className="lg:hidden min-h-[42px] px-3 rounded-xl bg-[#F4F7F6] dark:bg-[#171F23] text-[#1E293B] dark:text-slate-100 inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                  >
                    <Menu className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Цэс</span>
                  </button>

                  <div className="min-w-0">
                    <h1 className="font-display font-bold text-base sm:text-xl text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                      {activeItem.label}
                    </h1>
                    <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 leading-snug mt-0.5 break-words">
                      {activeItem.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {(activeMenu === 'overview' || activeMenu === 'bookings') && (
                    <button
                      type="button"
                      onClick={onAddWalkInBooking}
                      className="min-h-[40px] sm:min-h-[42px] px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] rounded-xl transition-all inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    >
                      <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">Шууд цаг бүртгэх</span>
                      <span className="sm:hidden">Цаг нэмэх</span>
                    </button>
                  )}
                </div>
              </div>
            </GlideIn>

            {/* 1. ТОЙМ (Clean Overview Page — No clutter!) */}
            {activeMenu === 'overview' && (
              <div className="space-y-4 sm:space-y-5">
                <GlideIn trigger="mount" duration={0.9} yOffset={20}>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {/* KPI 1: Өнөөдрийн үзлэг */}
                    <button
                      type="button"
                      onClick={() => {
                        setDateFilter('today');
                        setStatusFilter('Бүгд');
                        navigateMenu('bookings');
                      }}
                      className="text-left bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] dark:hover:shadow-[0_6px_22px_rgba(0,0,0,0.45)] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Өнөөдрийн үзлэг
                        </p>
                        <span className="w-8 h-8 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                          <CalendarClock className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-2.5 text-2xl sm:text-3xl font-display font-bold text-[#1E293B] dark:text-white tabular-nums">
                        <AnimatedNumber value={kpiStats.todayCount} durationMs={1000} />
                      </p>
                      <p className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {kpiStats.openSlotsToday} сул цаг байна
                      </p>
                    </button>

                    {/* KPI 2: Хүлээгдэж буй */}
                    <button
                      type="button"
                      onClick={handleJumpToPending}
                      className={`text-left rounded-2xl p-4 sm:p-5 backdrop-blur-md transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                        kpiStats.totalPending > 0
                          ? 'bg-amber-50/92 dark:bg-amber-950/35 shadow-[0_4px_18px_rgba(245,158,11,0.16)] dark:shadow-[0_4px_20px_rgba(245,158,11,0.14)] hover:shadow-[0_6px_22px_rgba(245,158,11,0.24)]'
                          : 'bg-white/90 dark:bg-[#12181B]/85 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-xs font-semibold ${
                            kpiStats.totalPending > 0
                              ? 'text-amber-800 dark:text-amber-300'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          Хүлээгдэж буй
                        </p>
                        <span
                          className={`w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 ${
                            kpiStats.totalPending > 0
                              ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                              : 'bg-slate-100 dark:bg-[#1B2B25] text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <BellRing className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                      <p
                        className={`mt-2.5 text-2xl sm:text-3xl font-display font-bold tabular-nums ${
                          kpiStats.totalPending > 0
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-[#1E293B] dark:text-white'
                        }`}
                      >
                        <AnimatedNumber value={kpiStats.totalPending} durationMs={1050} />
                      </p>
                      <p
                        className={`mt-1 text-[11px] sm:text-xs ${
                          kpiStats.totalPending > 0
                            ? 'text-amber-800/80 dark:text-amber-200/80 font-medium'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {kpiStats.totalPending > 0
                          ? 'Шалгаж баталгаажуулах →'
                          : 'Хүлээгдэж буй захиалгагүй'}
                      </p>
                    </button>

                    {/* KPI 3: Нийт орлого (Энэ сар) */}
                    <button
                      type="button"
                      onClick={() => navigateMenu('reports')}
                      className="text-left bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] dark:hover:shadow-[0_6px_22px_rgba(0,0,0,0.45)] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Нийт орлого (Энэ сар)
                        </p>
                        <span className="w-8 h-8 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                          <Wallet className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-2.5 text-lg sm:text-2xl xl:text-3xl font-display font-bold text-[#0B7D5D] dark:text-emerald-400 tabular-nums break-words">
                        <AnimatedNumber
                          value={kpiStats.monthlyRevenue}
                          durationMs={1150}
                          format={formatMnt}
                        />
                      </p>
                      <p className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                        Дэлгэрэнгүй тайлан →
                      </p>
                    </button>

                    {/* KPI 4: Эрэлттэй үйлчилгээ */}
                    <button
                      type="button"
                      onClick={() => navigateMenu('services')}
                      className="text-left bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] dark:hover:shadow-[0_6px_22px_rgba(0,0,0,0.45)] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Эрэлттэй үйлчилгээ
                        </p>
                        <span className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 inline-flex items-center justify-center shrink-0">
                          <TrendingUp className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                      <p
                        title={kpiStats.topServiceName}
                        className="mt-2.5 text-sm sm:text-base font-display font-bold text-[#1E293B] dark:text-white leading-snug break-words min-h-[2.5rem] sm:min-h-[2.75rem]"
                      >
                        {kpiStats.topServiceName}
                      </p>
                      <p className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {kpiStats.topServiceCount > 0
                          ? `Нийт ${kpiStats.topServiceCount} удаа захиалсан`
                          : 'Захиалгын түүхгүй'}
                      </p>
                    </button>
                  </div>
                </GlideIn>

                {/* Pending Bookings Quick Action Queue (Only shown when pending bookings exist) */}
                {kpiStats.pendingList.length > 0 && (
                  <GlideIn trigger="mount" delay={0.06} duration={0.9} yOffset={20}>
                    <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_4px_18px_rgba(245,158,11,0.12)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.38)] overflow-hidden">
                      <div className="px-4 sm:px-5 py-3.5 bg-amber-50/75 dark:bg-amber-950/30 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <BellRing
                            className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0"
                            aria-hidden="true"
                          />
                          <h2 className="font-display font-bold text-sm sm:text-base text-amber-900 dark:text-amber-200 leading-snug break-words">
                            Баталгаажуулалт хүлээж буй ({kpiStats.pendingList.length})
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={handleJumpToPending}
                          className="text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Бүгдийг харах →
                        </button>
                      </div>
                      <div className="p-2 sm:p-2.5 space-y-2">
                        {kpiStats.pendingList.slice(0, 4).map((apt) => {
                          const srv = serviceMap.get(apt.serviceId);
                          return (
                            <div
                              key={apt.id}
                              className="p-3 sm:px-4 rounded-xl bg-[#F4F7F6]/70 dark:bg-[#171F23]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                            >
                              <button
                                type="button"
                                onClick={() => onInspectAppointment(apt)}
                                className="text-left min-w-0 cursor-pointer"
                              >
                                <p className="text-sm font-semibold text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                                  {apt.patientName}{' '}
                                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                                    · {formatPhoneDisplay(apt.patientPhone)}
                                  </span>
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug break-words mt-0.5 tabular-nums">
                                  {apt.date} {apt.time} · {srv?.name ?? apt.serviceId}
                                </p>
                              </button>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={notifyingId === apt.id}
                                  onClick={() => void handleConfirmClick(apt)}
                                  className="flex-1 sm:flex-initial min-h-[38px] px-3.5 text-xs font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] rounded-xl cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
                                >
                                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>
                                    {notifyingId === apt.id
                                      ? 'Илгээж...'
                                      : 'Баталгаажуулах'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateStatus(apt.id, 'Цуцлагдсан')
                                  }
                                  className="min-h-[38px] px-3 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-600 hover:text-white rounded-xl transition-colors cursor-pointer"
                                >
                                  Цуцлах
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </GlideIn>
                )}

                {/* Quick Navigation Grid to Separate Admin Modules */}
                <GlideIn trigger="mount" delay={0.12} duration={0.9} yOffset={20}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {[
                      {
                        id: 'bookings' as AdminMenuId,
                        title: 'Захиалгын удирдлага',
                        meta: `Нийт ${appointments.length} захиалга`,
                        Icon: CalendarCheck2,
                      },
                      {
                        id: 'services' as AdminMenuId,
                        title: 'Үйлчилгээ, үнэ',
                        meta: `${activeServicesCount} / ${services.length} идэвхтэй үйлчилгээ`,
                        Icon: Stethoscope,
                      },
                      {
                        id: 'hours' as AdminMenuId,
                        title: 'Ажлын цагийн хуваарь',
                        meta: `${businessSettings.openingTime} – ${businessSettings.closingTime} · ${businessSettings.slotIntervalMin} мин`,
                        Icon: Clock,
                      },
                      {
                        id: 'promotions' as AdminMenuId,
                        title: 'Урамшуулал ба мэдэгдэл',
                        meta: `${activePromosCount} идэвхтэй мэдэгдэл`,
                        Icon: Megaphone,
                      },
                    ].map((card) => {
                      const Icon = card.Icon;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => navigateMenu(card.id)}
                          className="group text-left bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] dark:hover:shadow-[0_6px_22px_rgba(0,0,0,0.45)] transition-all flex items-center justify-between gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-400 inline-flex items-center justify-center shrink-0">
                              <Icon className="w-5 h-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                                {card.title}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug break-words mt-0.5 tabular-nums">
                                {card.meta}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="w-4 h-4 text-slate-400 group-hover:text-[#0B7D5D] dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </GlideIn>
              </div>
            )}

            {/* 2. ЗАХИАЛГУУД (Dedicated Bookings Page) */}
            {activeMenu === 'bookings' && (
              <div className="space-y-4">
                <GlideIn trigger="mount" duration={0.85} yOffset={18}>
                  <div
                    id="admin-bookings-toolbar"
                    className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] p-3.5 sm:p-5 space-y-3 sm:space-y-4"
                  >
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 sm:gap-3">
                      {/* Date Filter */}
                      <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 sm:gap-1.5 p-1 bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl w-full sm:w-fit">
                        <button
                          type="button"
                          onClick={() => setDateFilter('today')}
                          className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                            dateFilter === 'today'
                              ? 'bg-white dark:bg-[#1B2C26] text-[#1E293B] dark:text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                          }`}
                        >
                          Өнөөдөр
                        </button>
                        <button
                          type="button"
                          onClick={() => setDateFilter('tomorrow')}
                          className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                            dateFilter === 'tomorrow'
                              ? 'bg-white dark:bg-[#1B2C26] text-[#1E293B] dark:text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                          }`}
                        >
                          Маргааш
                        </button>
                        <button
                          type="button"
                          onClick={() => setDateFilter('all')}
                          className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                            dateFilter === 'all'
                              ? 'bg-white dark:bg-[#1B2C26] text-[#1E293B] dark:text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                          }`}
                        >
                          Бүх өдөр
                        </button>
                      </div>

                      {/* Search & Doctor Select */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5">
                        <select
                          aria-label="Эмчээр шүүх"
                          value={doctorFilter}
                          onChange={(e) => setDoctorFilter(e.target.value)}
                          className="min-h-[42px] px-3.5 py-2 text-xs sm:text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                        >
                          <option value="all">Бүх эмч нар</option>
                          {DOCTORS.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>

                        <div className="relative w-full sm:w-60">
                          <Search
                            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Код, нэр, утас..."
                            aria-label="Үйлчлүүлэгч хайх"
                            className="w-full min-h-[42px] pl-9 pr-4 py-2 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Status Compact Filter Strip */}
                    <div className="pt-1">
                      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none sm:flex-wrap pb-0.5">
                        {statusTabs.map((tab) => {
                          const active = statusFilter === tab;
                          const count = statusCounts[tab] ?? 0;
                          return (
                            <button
                              key={tab}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setStatusFilter(tab)}
                              className={`h-8 px-3 inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                                active
                                  ? 'bg-emerald-600 text-white shadow-[0_4px_16px_rgba(5,150,105,0.3)]'
                                  : 'bg-[#F4F7F6] dark:bg-[#171F23] text-slate-600 dark:text-slate-300 hover:bg-[#E6F7F1] dark:hover:bg-[#1D282C] hover:text-[#0F172A] dark:hover:text-white'
                              }`}
                            >
                              <span>{tab}</span>
                              <span
                                className={`tabular-nums text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none ${
                                  active
                                    ? 'bg-white/22 text-white'
                                    : 'bg-white/80 dark:bg-[#222C31] text-slate-500 dark:text-slate-300'
                                }`}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </GlideIn>

                <GlideIn trigger="mount" delay={0.08} duration={0.9} yOffset={20}>
                  <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] overflow-hidden">
                    {filteredAppointments.length === 0 ? (
                      <div className="p-8 sm:p-12 text-center">
                        <p className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
                          Сонгосон шүүлтүүрт тохирох цаг захиалга олдсонгүй
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          Та өдөр эсвэл төлөвийн шүүлтүүрийг өөрчлөх эсвэл шинэ
                          захиалга бүртгэнэ үү.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setStatusFilter('Бүгд');
                              setDateFilter('all');
                              setDoctorFilter('all');
                              setSearchQuery('');
                            }}
                            className="min-h-[42px] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-xl cursor-pointer"
                          >
                            Шүүлтүүр цэвэрлэх
                          </button>
                          <button
                            type="button"
                            onClick={onAddWalkInBooking}
                            className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] rounded-xl cursor-pointer"
                          >
                            Шууд цаг бүртгэх
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Mobile Vertical Cards */}
                        <div className="md:hidden p-2.5 space-y-2.5">
                          {filteredAppointments.map((apt) => {
                            const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                            const srv = serviceMap.get(apt.serviceId);
                            return (
                              <div key={apt.id} className="p-3.5 rounded-xl bg-[#F4F7F6]/75 dark:bg-[#171F23]/85 space-y-2.5">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <button
                                      type="button"
                                      onClick={() => onInspectAppointment(apt)}
                                      className="font-mono text-xs font-bold text-[#0B7D5D] dark:text-emerald-400 hover:underline cursor-pointer"
                                    >
                                      {apt.code}
                                    </button>
                                    <p className="font-display font-bold text-sm text-[#1E293B] dark:text-slate-100 tabular-nums mt-0.5">
                                      {apt.time} ·{' '}
                                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        {apt.date}
                                      </span>
                                    </p>
                                  </div>
                                  <StatusLabel status={apt.status} compact />
                                </div>

                                <div className="text-xs space-y-0.5">
                                  <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                                    {apt.patientName}{' '}
                                    <span className="font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                                      ({formatPhoneDisplay(apt.patientPhone)})
                                    </span>
                                  </p>
                                  <p className="text-slate-600 dark:text-slate-300 break-words">
                                    {srv?.name ?? apt.serviceId} ·{' '}
                                    <span className="font-semibold">
                                      {doc?.name}
                                    </span>{' '}
                                    ·{' '}
                                    <span className="font-bold tabular-nums">
                                      {srv ? formatMnt(srv.priceMnt) : '—'}
                                    </span>
                                  </p>
                                  {apt.notes?.trim() && (
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-[#0E1714] rounded-lg px-2 py-1 leading-relaxed break-words">
                                      Тэмдэглэл: {apt.notes}
                                    </p>
                                  )}
                                </div>

                                {confirmDeleteBookingId === apt.id ? (
                                  <div className="flex items-center gap-2 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (onDeleteAppointment) {
                                          void onDeleteAppointment(apt.id);
                                        }
                                        setConfirmDeleteBookingId(null);
                                      }}
                                      className="flex-1 min-h-[40px] px-3 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer inline-flex items-center justify-center gap-1.5"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                      <span>Тийм, устгах</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteBookingId(null)}
                                      className="flex-1 min-h-[40px] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#192823] rounded-xl cursor-pointer"
                                    >
                                      Болих
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex flex-wrap gap-2 pt-0.5">
                                    {(apt.status === 'Хүлээгдэж буй' ||
                                      apt.status === 'Баталгаажсан') && (
                                      <button
                                        type="button"
                                        disabled={notifyingId === apt.id}
                                        onClick={() => void handleConfirmClick(apt)}
                                        className={`flex-1 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1 disabled:opacity-60 ${
                                          recentlyNotifiedIds.includes(apt.id)
                                            ? 'bg-[#0B7D5D] text-white'
                                            : apt.status === 'Хүлээгдэж буй'
                                              ? 'text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D]'
                                              : 'text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60'
                                        }`}
                                      >
                                        {recentlyNotifiedIds.includes(apt.id) ? (
                                          <>
                                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                            <span>Мэдэгдсэн</span>
                                          </>
                                        ) : (
                                          <>
                                            <BellRing className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                            <span>
                                              {notifyingId === apt.id
                                                ? 'Илгээж байна...'
                                                : 'Баталгаажуулах'}
                                            </span>
                                          </>
                                        )}
                                      </button>
                                    )}
                                    {(apt.status === 'Баталгаажсан' ||
                                      apt.status === 'Хүлээгдэж буй') && (
                                      <button
                                        type="button"
                                        onClick={() => onUpdateStatus(apt.id, 'Ирсэн')}
                                        className="flex-1 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 rounded-xl cursor-pointer whitespace-nowrap"
                                      >
                                        Ирсэн
                                      </button>
                                    )}
                                    {apt.status !== 'Цуцлагдсан' && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onUpdateStatus(apt.id, 'Цуцлагдсан')
                                        }
                                        className="flex-1 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 rounded-xl cursor-pointer whitespace-nowrap"
                                      >
                                        Цуцлах
                                      </button>
                                    )}
                                    {apt.status === 'Цуцлагдсан' && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onUpdateStatus(apt.id, 'Баталгаажсан')
                                        }
                                        className="flex-1 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200/80 dark:hover:bg-[#22352E] rounded-xl cursor-pointer whitespace-nowrap"
                                      >
                                        Сэргээх
                                      </button>
                                    )}
                                    {onDeleteAppointment && (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteBookingId(apt.id)}
                                        aria-label={`${apt.code} захиалга устгах`}
                                        className="min-h-[40px] px-3 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-600 hover:text-white rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                                      >
                                        <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                        {apt.status === 'Цуцлагдсан' && (
                                          <span>Устгах</span>
                                        )}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full min-w-[780px] text-left border-collapse">
                            <thead>
                              <tr className="bg-[#F4F7F6] dark:bg-[#171F23] text-xs font-semibold text-slate-500 dark:text-slate-400">
                                <th className="py-3.5 px-4">Код</th>
                                <th className="py-3.5 px-4">Огноо, цаг</th>
                                <th className="py-3.5 px-4">Үйлчлүүлэгч</th>
                                <th className="py-3.5 px-4">Үйлчилгээ</th>
                                <th className="py-3.5 px-4">Эмч</th>
                                <th className="py-3.5 px-4 text-right">Төлбөр</th>
                                <th className="py-3.5 px-4">Төлөв</th>
                                <th className="py-3.5 px-4 text-right">
                                  Шуурхай үйлдэл
                                </th>
                              </tr>
                            </thead>
                            <tbody className="text-sm [&>tr:nth-child(even)]:bg-[#F4F7F6]/45 dark:[&>tr:nth-child(even)]:bg-[#171F23]/45">
                              {filteredAppointments.map((apt) => {
                                const doc = DOCTORS.find(
                                  (d) => d.id === apt.doctorId
                                );
                                const srv = serviceMap.get(apt.serviceId);
                                return (
                                  <tr
                                    key={apt.id}
                                    className="hover:bg-slate-50/80 dark:hover:bg-[#192823] transition-colors"
                                  >
                                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400 whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={() => onInspectAppointment(apt)}
                                        className="hover:underline cursor-pointer"
                                      >
                                        {apt.code}
                                      </button>
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                                      <span className="font-medium text-[#1E293B] dark:text-slate-100">
                                        {apt.time}
                                      </span>
                                      <span className="text-slate-400 dark:text-slate-500 mx-1.5">
                                        ·
                                      </span>
                                      <span className="text-xs text-slate-500 dark:text-slate-400">
                                        {apt.date}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                      <p className="font-medium text-[#1E293B] dark:text-slate-100">
                                        {apt.patientName}
                                      </p>
                                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                        {formatPhoneDisplay(apt.patientPhone)} ·{' '}
                                        {apt.source}
                                      </p>
                                    </td>
                                    <td className="py-3.5 px-4 max-w-[220px] text-slate-700 dark:text-slate-300">
                                      <p className="truncate">
                                        {srv?.name ?? apt.serviceId}
                                      </p>
                                      {apt.notes?.trim() && (
                                        <p
                                          title={apt.notes}
                                          className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5"
                                        >
                                          Тэмдэглэл: {apt.notes}
                                        </p>
                                      )}
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-700 dark:text-slate-300">
                                      {doc?.name}
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap text-right font-medium text-[#1E293B] dark:text-slate-100 tabular-nums">
                                      {srv ? formatMnt(srv.priceMnt) : '—'}
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                      <StatusLabel status={apt.status} compact />
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                                      {confirmDeleteBookingId === apt.id ? (
                                        <div className="inline-flex items-center justify-end gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (onDeleteAppointment) {
                                                void onDeleteAppointment(apt.id);
                                              }
                                              setConfirmDeleteBookingId(null);
                                            }}
                                            className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                                          >
                                            Устгах
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteBookingId(null)}
                                            className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] rounded-lg cursor-pointer"
                                          >
                                            Болих
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="inline-flex items-center justify-end gap-1.5">
                                          {(apt.status === 'Хүлээгдэж буй' ||
                                            apt.status === 'Баталгаажсан') && (
                                            <button
                                              type="button"
                                              disabled={notifyingId === apt.id}
                                              onClick={() => {
                                                void handleConfirmClick(apt);
                                              }}
                                              title="Захиалгыг баталгаажуулж үйлчлүүлэгчид мэдэгдэл илгээх"
                                              className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer inline-flex items-center gap-1 disabled:opacity-60 ${
                                                recentlyNotifiedIds.includes(apt.id)
                                                  ? 'bg-[#0B7D5D] text-white'
                                                  : apt.status === 'Хүлээгдэж буй'
                                                    ? 'text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] shadow-xs hover:from-[#17C997] hover:to-[#0D8E6A]'
                                                    : 'text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white'
                                              }`}
                                            >
                                              {recentlyNotifiedIds.includes(
                                                apt.id
                                              ) ? (
                                                <>
                                                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                  <span>Мэдэгдсэн</span>
                                                </>
                                              ) : (
                                                <>
                                                  <BellRing className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                  <span>
                                                    {notifyingId === apt.id
                                                      ? 'Илгээж байна...'
                                                      : 'Баталгаажуулах'}
                                                  </span>
                                                </>
                                              )}
                                            </button>
                                          )}
                                          {(apt.status === 'Баталгаажсан' ||
                                            apt.status === 'Хүлээгдэж буй') && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onUpdateStatus(apt.id, 'Ирсэн')
                                              }
                                              className="px-2.5 py-1 text-xs font-medium text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-600 hover:text-white rounded-lg transition-colors cursor-pointer"
                                            >
                                              Ирсэн
                                            </button>
                                          )}
                                          {apt.status !== 'Цуцлагдсан' && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onUpdateStatus(apt.id, 'Цуцлагдсан')
                                              }
                                              className="px-2.5 py-1 text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-600 hover:text-white rounded-lg transition-colors cursor-pointer"
                                            >
                                              Цуцлах
                                            </button>
                                          )}
                                          {apt.status === 'Цуцлагдсан' && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onUpdateStatus(apt.id, 'Баталгаажсан')
                                              }
                                              className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-lg transition-colors cursor-pointer"
                                            >
                                              Сэргээх
                                            </button>
                                          )}
                                          {onDeleteAppointment && (
                                            <button
                                              type="button"
                                              onClick={() => setConfirmDeleteBookingId(apt.id)}
                                              title="Устгах"
                                              aria-label={`${apt.code} захиалга устгах`}
                                              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                                            >
                                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                            </button>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>
                </GlideIn>
              </div>
            )}

            {/* 3. ҮЙЛЧЛҮҮЛЭГЧИД (Mini CRM) */}
            {activeMenu === 'customers' && (
              <CustomersCrmTab
                appointments={appointments}
                services={services}
                customerNotes={customerNotes}
                notesTableMissing={notesTableMissing}
                onSaveCustomerNote={onSaveCustomerNote}
              />
            )}

            {/* 4. УРАМШУУЛАЛ (Dedicated Promotions & Alerts Page) */}
            {activeMenu === 'promotions' && (
              <PromotionsAdminPanel
                promotions={promotions}
                permissionState={permissionState}
                onRequestPermission={onRequestPermission}
                onCreatePromotion={onCreatePromotion}
                onToggleActive={onTogglePromotionActive}
                onDeletePromotion={onDeletePromotion}
              />
            )}

            {/* 5. ТАЙЛАН (Reports & CSV/Excel Export) */}
            {activeMenu === 'reports' && (
              <ReportsTab
                todayDateStr={todayDateStr}
                appointments={appointments}
                services={services}
                onInspectAppointment={onInspectAppointment}
                onShowToast={onShowToast}
              />
            )}

            {/* 6. ҮЙЛЧИЛГЭЭ, ҮНЭ (Dedicated Mobile-Friendly Services Page) */}
            {activeMenu === 'services' && (
              <ClinicSettingsTab
                section="services"
                services={services}
                businessSettings={businessSettings}
                servicesTableMissing={servicesTableMissing}
                settingsTableMissing={settingsTableMissing}
                onSaveService={onSaveService}
                onToggleServiceActive={onToggleServiceActive}
                onDeleteService={onDeleteService}
                onSaveBusinessSettings={onSaveBusinessSettings}
              />
            )}

            {/* 7. АЖЛЫН ЦАГ (Dedicated Clinic Hours Page) */}
            {activeMenu === 'hours' && (
              <ClinicSettingsTab
                section="hours"
                services={services}
                businessSettings={businessSettings}
                servicesTableMissing={servicesTableMissing}
                settingsTableMissing={settingsTableMissing}
                onSaveService={onSaveService}
                onToggleServiceActive={onToggleServiceActive}
                onDeleteService={onDeleteService}
                onSaveBusinessSettings={onSaveBusinessSettings}
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Admin Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.button
              type="button"
              aria-label="Цэс хаах"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] cursor-pointer"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Удирдлагын цэс"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: GRACEFUL_EASE }}
              className="relative z-10 w-[82vw] max-w-[300px] h-full bg-white/95 dark:bg-[#12181B]/95 backdrop-blur-xl shadow-[8px_0_32px_rgba(15,23,42,0.12)] dark:shadow-[8px_0_36px_rgba(0,0,0,0.55)] flex flex-col p-4 overflow-y-auto"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-3">
                <div>
                  <p className="font-display font-bold text-base text-[#1E293B] dark:text-slate-100">
                    Удирдлагын цэс
                  </p>
                  <p className="text-[11px] text-[#0B7D5D] dark:text-emerald-400">
                    Таны эмнэлэг
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Хаах"
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#1A2A24] text-slate-600 dark:text-slate-200 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1 flex-1">
                <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                  Өдөр тутмын ажил
                </p>
                {dailyItems.map((item) =>
                  renderMenuButton(item, () => navigateMenu(item.id))
                )}

                <p className="px-3 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                  Тайлан ба тохиргоо
                </p>
                {configItems.map((item) =>
                  renderMenuButton(item, () => navigateMenu(item.id))
                )}
              </div>

              <div className="pt-4 mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onAddWalkInBooking();
                  }}
                  className="w-full min-h-[42px] px-4 text-xs font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Шууд цаг бүртгэх</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onResetDemoData();
                  }}
                  className="w-full min-h-[40px] px-4 text-xs font-medium text-slate-600 dark:text-slate-300 bg-[#F4F7F5] dark:bg-[#182621] rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Жишээ өгөгдөл сэргээх</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Удирдлагын доод цэс"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/92 dark:bg-[#12181B]/90 backdrop-blur-xl shadow-[0_-4px_20px_rgba(15,23,42,0.07)] dark:shadow-[0_-4px_22px_rgba(0,0,0,0.45)] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'overview' as const, label: 'Тойм', Icon: LayoutDashboard },
            {
              id: 'bookings' as const,
              label: 'Захиалга',
              Icon: CalendarCheck2,
              badge: kpiStats.totalPending > 0 ? kpiStats.totalPending : undefined,
            },
            { id: 'services' as const, label: 'Үйлчилгээ', Icon: Stethoscope },
          ].map((item) => {
            const active = activeMenu === item.id;
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateMenu(item.id)}
                className={`relative min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0B7D5D] dark:text-emerald-400 bg-[#E6F7F1]/80 dark:bg-emerald-950/50'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center leading-none tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-semibold leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              ['customers', 'promotions', 'reports', 'hours'].includes(activeMenu)
                ? 'text-[#0B7D5D] dark:text-emerald-400 bg-[#E6F7F1]/80 dark:bg-emerald-950/50'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold leading-none">Цэс</span>
          </button>
        </div>
      </nav>
    </section>
  );
}
