import { useMemo, useState } from 'react';
import { BellRing, Check, Megaphone, Plus, RotateCcw, Search } from 'lucide-react';
import { DOCTORS, MEDICAL_SERVICES, TIME_SLOTS } from '../data/clinicData';
import {
  Appointment,
  AppointmentStatus,
  Promotion,
  PromotionType,
} from '../types';
import { formatMnt, formatPhoneDisplay } from '../utils/dateUtils';
import { BrowserNotificationState } from '../utils/notifications';
import { PromotionsAdminPanel } from './PromotionsAdminPanel';
import { StatusLabel } from './StatusLabel';
import {
  AnimatedNumber,
  GlideIn,
  StaggerWave,
  StaggerWaveItem,
} from './MotionPrimitives';

interface ReceptionDashboardProps {
  todayDateStr: string;
  tomorrowDateStr: string;
  appointments: Appointment[];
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
  onConfirmAndNotify: (appointment: Appointment) => Promise<void> | void;
  onAddWalkInBooking: () => void;
  onInspectAppointment: (appointment: Appointment) => void;
  onResetDemoData: () => void;
}

export function ReceptionDashboard({
  todayDateStr,
  tomorrowDateStr,
  appointments,
  promotions,
  permissionState,
  onRequestPermission,
  onCreatePromotion,
  onTogglePromotionActive,
  onDeletePromotion,
  onUpdateStatus,
  onConfirmAndNotify,
  onAddWalkInBooking,
  onInspectAppointment,
  onResetDemoData,
}: ReceptionDashboardProps) {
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

  const todayStats = useMemo(() => {
    const todayApts = appointments.filter((a) => a.date === todayDateStr);
    const activeToday = todayApts.filter((a) => a.status !== 'Цуцлагдсан');
    const totalSlots = DOCTORS.length * TIME_SLOTS.length;
    return {
      total: activeToday.length,
      confirmed: todayApts.filter((a) => a.status === 'Баталгаажсан').length,
      pending: todayApts.filter((a) => a.status === 'Хүлээгдэж буй').length,
      arrived: todayApts.filter((a) => a.status === 'Ирсэн').length,
      openSlots: Math.max(0, totalSlots - activeToday.length),
    };
  }, [appointments, todayDateStr]);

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
        const srv = MEDICAL_SERVICES.find((s) => s.id === apt.serviceId);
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
  ]);

  const statusTabs: Array<'Бүгд' | AppointmentStatus> = [
    'Бүгд',
    'Баталгаажсан',
    'Хүлээгдэж буй',
    'Ирсэн',
    'Цуцлагдсан',
  ];

  return (
    <section className="py-4 sm:py-10">
      <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 space-y-4 sm:space-y-6">
        {/* Top Reception Header */}
        <GlideIn trigger="mount" duration={1.1} yOffset={28}>
          <div className="bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md rounded-2xl p-3.5 sm:p-6 shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <div>
              <p className="text-[11px] sm:text-sm font-medium text-[#0B7D5D] dark:text-emerald-400">
                Хүлээн авах хэсэг · Удирдлага
              </p>
              <h1 className="font-display font-bold text-xl sm:text-3xl text-[#1E293B] dark:text-slate-100 mt-0.5 sm:mt-1">
                Өдрийн цаг захиалгын бүртгэл
              </h1>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('admin-promotions-section')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="min-h-[40px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-[#D2F2E5] dark:hover:bg-emerald-900/60 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Megaphone className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Урамшуулал</span>
                <span className="hidden sm:inline">Урамшуулал илгээх</span>
              </button>
              <button
                type="button"
                onClick={onResetDemoData}
                className="min-h-[40px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#182722] hover:bg-slate-50 dark:hover:bg-[#1E312B] shadow-sm shadow-slate-900/8 dark:shadow-black/35 hover:shadow-md ring-1 ring-slate-900/6 dark:ring-white/10 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Жишээ сэргээх</span>
                <span className="hidden sm:inline">Жишээ өгөгдөл сэргээх</span>
              </button>
              <button
                type="button"
                onClick={onAddWalkInBooking}
                className="col-span-2 sm:col-span-1 min-h-[42px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] hover:shadow-[0_4px_16px_rgba(15,157,118,0.48)] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Шууд цаг бүртгэх</span>
              </button>
            </div>
          </div>
        </GlideIn>

        {/* Today Metrics Strip */}
        <GlideIn
          trigger="mount"
          delay={0.14}
          duration={1.15}
          yOffset={30}
          scaleFrom={0.97}
        >
          <div className="bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 overflow-hidden grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-[#243630]">
            <div className="p-3 sm:p-5">
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                Өнөөдрийн идэвхтэй
              </p>
              <p className="mt-1 sm:mt-1.5 text-xl sm:text-2xl font-display font-bold text-[#1E293B] dark:text-slate-100 tabular-nums">
                <AnimatedNumber value={todayStats.total} durationMs={1500} />
              </p>
            </div>
            <div className="p-3 sm:p-5">
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                Баталгаажсан
              </p>
              <p className="mt-1 sm:mt-1.5 text-xl sm:text-2xl font-display font-bold text-[#0F9D76] dark:text-emerald-400 tabular-nums">
                <AnimatedNumber value={todayStats.confirmed} durationMs={1550} />
              </p>
            </div>
            <div className="p-3 sm:p-5">
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                Хүлээгдэж буй
              </p>
              <p className="mt-1 sm:mt-1.5 text-xl sm:text-2xl font-display font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                <AnimatedNumber value={todayStats.pending} durationMs={1600} />
              </p>
            </div>
            <div className="p-3 sm:p-5">
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                Эмнэлэгт ирсэн
              </p>
              <p className="mt-1 sm:mt-1.5 text-xl sm:text-2xl font-display font-bold text-sky-700 dark:text-sky-400 tabular-nums">
                <AnimatedNumber value={todayStats.arrived} durationMs={1650} />
              </p>
            </div>
            <div className="p-3 sm:p-5 col-span-2 sm:col-span-1">
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                Өнөөдрийн сул цаг
              </p>
              <p className="mt-1 sm:mt-1.5 text-xl sm:text-2xl font-display font-bold text-[#1E293B] dark:text-slate-100 tabular-nums">
                <AnimatedNumber value={todayStats.openSlots} durationMs={1700} />
              </p>
            </div>
          </div>
        </GlideIn>

        {/* Filter & Search Toolbar */}
        <GlideIn trigger="mount" delay={0.26} duration={1.15} yOffset={30}>
          <div className="bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 p-3.5 sm:p-5 space-y-3 sm:space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3">
            {/* Date Filter */}
            <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 sm:gap-1.5 p-1 bg-[#F4F7F5] dark:bg-[#0E1714] shadow-inner rounded-xl w-full sm:w-fit">
              <button
                type="button"
                onClick={() => setDateFilter('today')}
                className={`min-h-[42px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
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
                className={`min-h-[42px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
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
                className={`min-h-[42px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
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
                className="min-h-[42px] sm:min-h-[48px] px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-[#0E1714] shadow-sm shadow-slate-900/6 ring-1 ring-slate-900/8 dark:ring-white/10 rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0F9D76]"
              >
                <option value="all">Бүх эмч нар</option>
                {DOCTORS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <div className="relative w-full sm:w-64">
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
                  className="w-full min-h-[42px] sm:min-h-[48px] pl-9 pr-4 py-2 text-xs sm:text-sm bg-white dark:bg-[#0E1714] shadow-sm shadow-slate-900/6 ring-1 ring-slate-900/8 dark:ring-white/10 rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0F9D76]"
                />
              </div>
            </div>
          </div>

          {/* Status Segmented Filter */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pt-2 border-t border-slate-100 dark:border-[#22342E]">
            {statusTabs.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`min-h-[38px] sm:min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.38)]'
                      : 'bg-[#F4F7F5] dark:bg-[#182621] text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white hover:shadow-sm'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          </div>
        </GlideIn>

        {/* Responsive Appointments List & Desktop Table */}
        <GlideIn
          trigger="scroll"
          delay={0.1}
          duration={1.15}
          yOffset={32}
          scaleFrom={0.97}
        >
          <div className="bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-900/7 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 overflow-hidden">
          {filteredAppointments.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <p className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
                Сонгосон шүүлтүүрт тохирох цаг захиалга олдсонгүй
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Та өдөр эсвэл төлөвийн шүүлтүүрийг өөрчлөх эсвэл шинэ захиалга
                бүртгэнэ үү.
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
                  className="min-h-[48px] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-xl cursor-pointer"
                >
                  Шүүлтүүр цэвэрлэх
                </button>
                <button
                  type="button"
                  onClick={onAddWalkInBooking}
                  className="min-h-[48px] px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] rounded-xl transition-all cursor-pointer"
                >
                  Шууд цаг бүртгэх
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <StaggerWave
                trigger="scroll"
                staggerMs={140}
                className="md:hidden divide-y divide-slate-100 dark:divide-[#22342E]"
              >
                {filteredAppointments.map((apt) => {
                  const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                  const srv = MEDICAL_SERVICES.find(
                    (s) => s.id === apt.serviceId
                  );
                  return (
                    <StaggerWaveItem key={apt.id} duration={0.98} yOffset={24} scaleFrom={0.97}>
                      <div className="p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <button
                            type="button"
                            onClick={() => onInspectAppointment(apt)}
                            className="font-mono text-xs font-bold text-[#0B7D5D] dark:text-emerald-400 hover:underline cursor-pointer"
                          >
                            {apt.code}
                          </button>
                          <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-slate-100 tabular-nums mt-0.5">
                            {apt.time} ·{' '}
                            <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                              {apt.date}
                            </span>
                          </p>
                        </div>
                        <StatusLabel status={apt.status} compact />
                      </div>

                      <div className="text-xs sm:text-sm space-y-0.5">
                        <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                          {apt.patientName}{' '}
                          <span className="text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                            ({formatPhoneDisplay(apt.patientPhone)})
                          </span>
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {srv?.name} ·{' '}
                          <span className="font-semibold">{doc?.name}</span> ·{' '}
                          <span className="font-bold tabular-nums">
                            {srv ? formatMnt(srv.priceMnt) : '—'}
                          </span>
                        </p>
                        {apt.notes?.trim() && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-[#0E1714] rounded-lg px-2 py-1 line-clamp-2">
                            Тэмдэглэл: {apt.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {(apt.status === 'Хүлээгдэж буй' ||
                          apt.status === 'Баталгаажсан') && (
                          <button
                            type="button"
                            disabled={notifyingId === apt.id}
                            onClick={() => {
                              void handleConfirmClick(apt);
                            }}
                            className={`flex-1 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1 disabled:opacity-60 ${
                              recentlyNotifiedIds.includes(apt.id)
                                ? 'bg-[#0B7D5D] text-white'
                                : apt.status === 'Хүлээгдэж буй'
                                  ? 'text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] shadow-xs'
                                  : 'text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white'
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
                            className="flex-1 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-600 hover:text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap"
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
                            className="flex-1 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-600 hover:text-white rounded-xl transition-colors cursor-pointer whitespace-nowrap"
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
                            className="flex-1 min-h-[40px] px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200 dark:hover:bg-[#22352E] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Сэргээх
                          </button>
                        )}
                      </div>
                      </div>
                    </StaggerWaveItem>
                  );
                })}
              </StaggerWave>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#243630] bg-[#F8FAFC] dark:bg-[#0E1714] text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-4">Код</th>
                      <th className="py-3.5 px-4">Огноо, цаг</th>
                      <th className="py-3.5 px-4">Үйлчлүүлэгч</th>
                      <th className="py-3.5 px-4">Үйлчилгээ</th>
                      <th className="py-3.5 px-4">Эмч</th>
                      <th className="py-3.5 px-4 text-right">Төлбөр</th>
                      <th className="py-3.5 px-4">Төлөв</th>
                      <th className="py-3.5 px-4 text-right">Шуурхай үйлдэл</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#22342E] text-sm">
                    {filteredAppointments.map((apt) => {
                      const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                      const srv = MEDICAL_SERVICES.find(
                        (s) => s.id === apt.serviceId
                      );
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
                          <td className="py-3.5 px-4 max-w-[230px] text-slate-700 dark:text-slate-300">
                            <p className="truncate">{srv?.name}</p>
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
                            </div>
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

        {/* Promotional Offers & Alerts Publisher */}
        <PromotionsAdminPanel
          promotions={promotions}
          permissionState={permissionState}
          onRequestPermission={onRequestPermission}
          onCreatePromotion={onCreatePromotion}
          onToggleActive={onTogglePromotionActive}
          onDeletePromotion={onDeletePromotion}
        />
      </div>
    </section>
  );
}
