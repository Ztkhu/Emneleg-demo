import { useMemo, useState } from 'react';
import { CalendarRange, Download, FileSpreadsheet, Filter } from 'lucide-react';
import { DOCTORS } from '../../data/clinicData';
import { Appointment, AppointmentStatus, MedicalService } from '../../types';
import { exportBookingsToCsv } from '../../utils/clinicSettingsUtils';
import {
  addDaysToDateStr,
  formatMnt,
  formatPhoneDisplay,
} from '../../utils/dateUtils';
import { AnimatedNumber, GlideIn } from '../MotionPrimitives';
import { StatusLabel } from '../StatusLabel';

type DateRangePreset = 'today' | 'week' | 'month' | 'custom';
type ReportStatusFilter =
  | 'Бүгд'
  | 'Хүлээгдэж буй'
  | 'Баталгаажсан'
  | 'Дууссан'
  | 'Цуцалсан';

interface ReportsTabProps {
  todayDateStr: string;
  appointments: Appointment[];
  services: MedicalService[];
  onInspectAppointment: (appointment: Appointment) => void;
  onShowToast?: (message: string) => void;
}

function matchesStatusFilter(
  status: AppointmentStatus,
  filter: ReportStatusFilter
): boolean {
  if (filter === 'Бүгд') return true;
  if (filter === 'Дууссан') return status === 'Ирсэн';
  if (filter === 'Цуцалсан') return status === 'Цуцлагдсан';
  return status === filter;
}

export function ReportsTab({
  todayDateStr,
  appointments,
  services,
  onInspectAppointment,
  onShowToast,
}: ReportsTabProps) {
  const [rangePreset, setRangePreset] = useState<DateRangePreset>('month');
  const [statusFilter, setStatusFilter] = useState<ReportStatusFilter>('Бүгд');
  const [customStart, setCustomStart] = useState<string>(() =>
    `${todayDateStr.slice(0, 7)}-01`
  );
  const [customEnd, setCustomEnd] = useState<string>(todayDateStr);

  const serviceMap = useMemo(
    () => new Map(services.map((s) => [s.id, s])),
    [services]
  );
  const doctorMap = useMemo(
    () => new Map(DOCTORS.map((d) => [d.id, d])),
    []
  );

  const { startDate, endDate, rangeLabel } = useMemo(() => {
    if (rangePreset === 'today') {
      return {
        startDate: todayDateStr,
        endDate: todayDateStr,
        rangeLabel: `Өнөөдөр (${todayDateStr})`,
      };
    }
    if (rangePreset === 'week') {
      const start = addDaysToDateStr(todayDateStr, -6);
      return {
        startDate: start,
        endDate: todayDateStr,
        rangeLabel: `Сүүлийн 7 хоног (${start} – ${todayDateStr})`,
      };
    }
    if (rangePreset === 'month') {
      const prefix = todayDateStr.slice(0, 7);
      return {
        startDate: `${prefix}-01`,
        endDate: `${prefix}-31`,
        rangeLabel: `Энэ сар (${prefix})`,
      };
    }
    const s = customStart && customEnd && customStart > customEnd ? customEnd : customStart;
    const e = customStart && customEnd && customStart > customEnd ? customStart : customEnd;
    return {
      startDate: s || '0000-01-01',
      endDate: e || '9999-12-31',
      rangeLabel: `${s || 'Эхнээс'} – ${e || 'Өнөөдөр'}`,
    };
  }, [rangePreset, todayDateStr, customStart, customEnd]);

  const filteredRows = useMemo(() => {
    return appointments
      .filter((apt) => {
        if (apt.date < startDate || apt.date > endDate) return false;
        return matchesStatusFilter(apt.status, statusFilter);
      })
      .slice()
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.time.localeCompare(a.time);
      });
  }, [appointments, startDate, endDate, statusFilter]);

  const summary = useMemo(() => {
    let revenue = 0;
    let cancelled = 0;
    let confirmedOrDone = 0;
    for (const apt of filteredRows) {
      if (apt.status === 'Цуцлагдсан') {
        cancelled += 1;
        continue;
      }
      if (apt.status === 'Баталгаажсан' || apt.status === 'Ирсэн') {
        confirmedOrDone += 1;
        revenue += serviceMap.get(apt.serviceId)?.priceMnt ?? 0;
      }
    }
    return {
      totalCount: filteredRows.length,
      confirmedOrDone,
      cancelled,
      revenue,
    };
  }, [filteredRows, serviceMap]);

  const handleExportCsv = () => {
    if (filteredRows.length === 0) {
      onShowToast?.('Татах захиалга олдсонгүй.');
      return;
    }
    exportBookingsToCsv(filteredRows, services, DOCTORS, 'emneleg-tailan');
    onShowToast?.(`${filteredRows.length} бичлэгтэй Excel / CSV тайлан татагдлаа.`);
  };

  const presetOptions: Array<{ id: DateRangePreset; label: string }> = [
    { id: 'today', label: 'Өнөөдөр' },
    { id: 'week', label: 'Энэ 7 хоног' },
    { id: 'month', label: 'Энэ сар' },
    { id: 'custom', label: 'Хугацаа сонгох' },
  ];

  const statusOptions: ReportStatusFilter[] = [
    'Бүгд',
    'Хүлээгдэж буй',
    'Баталгаажсан',
    'Дууссан',
    'Цуцалсан',
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Filter Controls Card */}
      <GlideIn trigger="mount" duration={0.95} yOffset={24}>
        <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] p-3.5 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100">
                  Тайлан харах ба татах
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {rangeLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="w-full md:w-auto min-h-[44px] sm:min-h-[46px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_12px_rgba(15,157,118,0.4)] hover:shadow-[0_4px_18px_rgba(15,157,118,0.5)] rounded-xl transition-all whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Excel / CSV татах</span>
            </button>
          </div>

          {/* Date Range Presets */}
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap p-1 bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl w-full lg:w-fit">
                {presetOptions.map((opt) => {
                  const active = rangePreset === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRangePreset(opt.id)}
                      className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-[#1B2C26] text-[#1E293B] dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-[#1E293B] dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap">
                <Filter
                  className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-0.5 hidden sm:block"
                  aria-hidden="true"
                />
                {statusOptions.map((opt) => {
                  const active = statusFilter === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setStatusFilter(opt)}
                      className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] text-white shadow-[0_2px_10px_rgba(15,157,118,0.34)]'
                          : 'bg-[#F4F7F5] dark:bg-[#182621] text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {rangePreset === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:max-w-lg pt-1">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                    <CalendarRange className="w-3 h-3" aria-hidden="true" />
                    Эхлэх огноо
                  </span>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                    <CalendarRange className="w-3 h-3" aria-hidden="true" />
                    Дуусах огноо
                  </span>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-xs sm:text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </GlideIn>

      {/* Summary Strip */}
      <GlideIn trigger="mount" delay={0.08} duration={0.95} yOffset={24}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-3.5 sm:p-5 rounded-2xl bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)]">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
              Нийт захиалга
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-display font-bold text-[#1E293B] dark:text-slate-100 tabular-nums">
              <AnimatedNumber value={summary.totalCount} durationMs={1100} />
            </p>
          </div>
          <div className="p-3.5 sm:p-5 rounded-2xl bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)]">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
              Баталгаажсан / Дууссан
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-display font-bold text-[#0F9D76] dark:text-emerald-400 tabular-nums">
              <AnimatedNumber value={summary.confirmedOrDone} durationMs={1150} />
            </p>
          </div>
          <div className="p-3.5 sm:p-5 rounded-2xl bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)]">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
              Цуцалсан
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-display font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              <AnimatedNumber value={summary.cancelled} durationMs={1200} />
            </p>
          </div>
          <div className="p-3.5 sm:p-5 rounded-2xl bg-[#E6F7F1]/80 dark:bg-emerald-950/35 backdrop-blur-md shadow-[0_2px_14px_rgba(5,150,105,0.12)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)]">
            <p className="text-[11px] sm:text-xs font-medium text-[#0B7D5D] dark:text-emerald-300">
              Нийт орлого (Шүүсэн)
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-display font-bold text-[#0B7D5D] dark:text-emerald-400 tabular-nums">
              <AnimatedNumber
                value={summary.revenue}
                durationMs={1250}
                format={formatMnt}
              />
            </p>
          </div>
        </div>
      </GlideIn>

      {/* Filtered Bookings Table */}
      <GlideIn trigger="mount" delay={0.14} duration={0.95} yOffset={24}>
        <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] overflow-hidden">
          {filteredRows.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <p className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
                Сонгосон хугацаа, төлөвт тохирох захиалга олдсонгүй
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Өөр огноо эсвэл төлөв сонгоод дахин шалгана уу.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Vertical Cards (No horizontal scroll) */}
              <div className="md:hidden p-2.5 space-y-2.5">
                {filteredRows.map((apt) => {
                  const srv = serviceMap.get(apt.serviceId);
                  const doc = doctorMap.get(apt.doctorId);
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => onInspectAppointment(apt)}
                      className="w-full text-left p-3.5 rounded-xl bg-[#F4F7F6]/75 dark:bg-[#171F23]/85 space-y-1.5 hover:bg-[#EBF1EF] dark:hover:bg-[#1D272C] transition-colors cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display font-bold text-sm text-[#1E293B] dark:text-slate-100 tabular-nums">
                            {apt.date} · {apt.time}
                          </p>
                          <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-0.5 break-words leading-snug">
                            {apt.patientName} ·{' '}
                            <span className="text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                              {formatPhoneDisplay(apt.patientPhone)}
                            </span>
                          </p>
                        </div>
                        <StatusLabel status={apt.status} compact />
                      </div>
                      <div className="flex items-end justify-between gap-2 pt-0.5">
                        <div className="min-w-0">
                          <p className="text-xs text-slate-600 dark:text-slate-300 break-words leading-snug">
                            {srv?.name ?? apt.serviceId}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 break-words leading-snug">
                            {doc?.name ?? apt.doctorId}
                          </p>
                        </div>
                        <p className="text-sm font-bold text-[#0B7D5D] dark:text-emerald-400 tabular-nums shrink-0">
                          {srv ? formatMnt(srv.priceMnt) : '0₮'}
                        </p>
                      </div>
                      {apt.notes?.trim() && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-[#F4F7F5] dark:bg-[#0E1714] rounded-lg px-2.5 py-1.5 leading-relaxed break-words">
                          {apt.notes}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full min-w-[780px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F4F7F6] dark:bg-[#171F23] text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-4">Огноо</th>
                      <th className="py-3.5 px-4">Цаг</th>
                      <th className="py-3.5 px-4">Өвчтөний нэр</th>
                      <th className="py-3.5 px-4">Утас</th>
                      <th className="py-3.5 px-4">Үйлчилгээ / Эмч</th>
                      <th className="py-3.5 px-4 text-right">Үнэ (₮)</th>
                      <th className="py-3.5 px-4">Төлөв</th>
                      <th className="py-3.5 px-4">Тэмдэглэл</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs sm:text-sm [&>tr:nth-child(even)]:bg-[#F4F7F6]/45 dark:[&>tr:nth-child(even)]:bg-[#171F23]/45">
                    {filteredRows.map((apt) => {
                      const srv = serviceMap.get(apt.serviceId);
                      const doc = doctorMap.get(apt.doctorId);
                      return (
                        <tr
                          key={apt.id}
                          onClick={() => onInspectAppointment(apt)}
                          className="hover:bg-slate-50/80 dark:hover:bg-[#192823] transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-4 whitespace-nowrap tabular-nums text-slate-700 dark:text-slate-200">
                            {apt.date}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap tabular-nums font-semibold text-[#1E293B] dark:text-slate-100">
                            {apt.time}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-medium text-[#1E293B] dark:text-slate-100">
                            {apt.patientName}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap tabular-nums text-slate-600 dark:text-slate-300">
                            {formatPhoneDisplay(apt.patientPhone)}
                          </td>
                          <td className="py-3 px-4 max-w-[260px]">
                            <p className="text-[#1E293B] dark:text-slate-100 truncate">
                              {srv?.name ?? apt.serviceId}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {doc?.name ?? apt.doctorId}
                            </p>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-right font-semibold text-[#1E293B] dark:text-slate-100 tabular-nums">
                            {srv ? formatMnt(srv.priceMnt) : '0₮'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusLabel status={apt.status} compact />
                          </td>
                          <td className="py-3 px-4 max-w-[200px]">
                            <p
                              title={apt.notes || ''}
                              className="text-xs text-slate-500 dark:text-slate-400 truncate"
                            >
                              {apt.notes?.trim() ? apt.notes : '—'}
                            </p>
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
  );
}
