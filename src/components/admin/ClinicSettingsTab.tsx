import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Database,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Save,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { DOCTORS, SERVICE_CATEGORIES } from '../../data/clinicData';
import {
  ClinicBusinessSettings,
  MedicalService,
  ServiceCategory,
} from '../../types';
import {
  generateTimeSlotsFromSettings,
  SLOT_INTERVAL_OPTIONS,
  WEEKDAYS_MN_OPTIONS,
} from '../../utils/clinicSettingsUtils';
import { formatMnt } from '../../utils/dateUtils';
import { GlideIn } from '../MotionPrimitives';

interface ClinicSettingsTabProps {
  section?: 'all' | 'services' | 'hours';
  services: MedicalService[];
  businessSettings: ClinicBusinessSettings;
  servicesTableMissing: boolean;
  settingsTableMissing: boolean;
  onSaveService: (service: MedicalService) => Promise<boolean>;
  onToggleServiceActive: (serviceId: string, nextActive: boolean) => Promise<boolean>;
  onDeleteService: (serviceId: string) => Promise<boolean>;
  onSaveBusinessSettings: (settings: ClinicBusinessSettings) => Promise<boolean>;
}

interface ServiceFormState {
  id: string | null;
  category: ServiceCategory;
  name: string;
  description: string;
  durationMin: string;
  priceMnt: string;
  doctorIds: string[];
  isActive: boolean;
}

function createEmptyServiceForm(): ServiceFormState {
  return {
    id: null,
    category: SERVICE_CATEGORIES[0],
    name: '',
    description: '',
    durationMin: '30',
    priceMnt: '50000',
    doctorIds: [DOCTORS[0].id],
    isActive: true,
  };
}

export function ClinicSettingsTab({
  section = 'all',
  services,
  businessSettings,
  servicesTableMissing,
  settingsTableMissing,
  onSaveService,
  onToggleServiceActive,
  onDeleteService,
  onSaveBusinessSettings,
}: ClinicSettingsTabProps) {
  const showHours = section === 'all' || section === 'hours';
  const showServices = section === 'all' || section === 'services';
  // Service editor state
  const [formOpen, setFormOpen] = useState(false);
  const [formState, setFormState] = useState<ServiceFormState>(createEmptyServiceForm);
  const [formError, setFormError] = useState('');
  const [savingService, setSavingService] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Business settings state
  const [hoursDraft, setHoursDraft] = useState<ClinicBusinessSettings>(businessSettings);
  const [savingHours, setSavingHours] = useState(false);
  const [hoursSavedFlash, setHoursSavedFlash] = useState(false);
  const [hoursError, setHoursError] = useState('');

  useEffect(() => {
    setHoursDraft(businessSettings);
  }, [businessSettings]);

  const previewSlots = useMemo(
    () => generateTimeSlotsFromSettings(hoursDraft),
    [hoursDraft]
  );

  const openAddForm = () => {
    setFormError('');
    setConfirmDeleteId(null);
    setFormState(createEmptyServiceForm());
    setFormOpen(true);
  };

  const openEditForm = (srv: MedicalService) => {
    setFormError('');
    setConfirmDeleteId(null);
    if (formOpen && formState.id === srv.id) {
      setFormOpen(false);
      setFormState(createEmptyServiceForm());
      return;
    }
    setFormState({
      id: srv.id,
      category: srv.category,
      name: srv.name,
      description: srv.description,
      durationMin: String(srv.durationMin),
      priceMnt: String(srv.priceMnt),
      doctorIds: srv.doctorIds.length > 0 ? srv.doctorIds : [DOCTORS[0].id],
      isActive: srv.isActive !== false,
    });
    setFormOpen(true);
  };

  const closeServiceForm = () => {
    setFormError('');
    setFormOpen(false);
    setFormState(createEmptyServiceForm());
  };

  const toggleDoctorInForm = (doctorId: string) => {
    setFormState((prev) => {
      const exists = prev.doctorIds.includes(doctorId);
      if (exists && prev.doctorIds.length === 1) {
        return prev; // Always keep at least one assigned doctor
      }
      return {
        ...prev,
        doctorIds: exists
          ? prev.doctorIds.filter((id) => id !== doctorId)
          : [...prev.doctorIds, doctorId],
      };
    });
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formState.name.trim();
    const price = Number(formState.priceMnt);
    const duration = Number(formState.durationMin);

    if (trimmedName.length < 2) {
      setFormError('Үйлчилгээний нэрийг оруулна уу.');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError('Үнийг зөв тоон утгаар оруулна уу.');
      return;
    }
    if (!Number.isFinite(duration) || duration < 5 || duration > 240) {
      setFormError('Хугацааг 5–240 минутын хооронд оруулна уу.');
      return;
    }

    setFormError('');
    setSavingService(true);
    try {
      const payload: MedicalService = {
        id: formState.id ?? `srv-${Date.now()}`,
        category: formState.category,
        name: trimmedName,
        description: formState.description.trim(),
        durationMin: Math.round(duration),
        priceMnt: Math.round(price),
        doctorIds:
          formState.doctorIds.length > 0 ? formState.doctorIds : [DOCTORS[0].id],
        isActive: formState.isActive,
      };
      const ok = await onSaveService(payload);
      if (ok) {
        setFormOpen(false);
        setFormState(createEmptyServiceForm());
      }
    } finally {
      setSavingService(false);
    }
  };

  const toggleClosedWeekday = (dayIdx: number) => {
    setHoursDraft((prev) => {
      const exists = prev.closedWeekdays.includes(dayIdx);
      const next = exists
        ? prev.closedWeekdays.filter((d) => d !== dayIdx)
        : [...prev.closedWeekdays, dayIdx];
      return { ...prev, closedWeekdays: next };
    });
  };

  const handleSaveHours = async () => {
    if (hoursDraft.closingTime <= hoursDraft.openingTime) {
      setHoursError('Хаах цаг нь нээх цагаас хойш байх ёстой.');
      return;
    }
    if (
      hoursDraft.lunchStart &&
      hoursDraft.lunchEnd &&
      hoursDraft.lunchEnd <= hoursDraft.lunchStart
    ) {
      setHoursError('Цайны цагийн дуусах цаг эхлэх цагаас хойш байх ёстой.');
      return;
    }
    setHoursError('');
    setSavingHours(true);
    try {
      const ok = await onSaveBusinessSettings(hoursDraft);
      if (ok) {
        setHoursSavedFlash(true);
        window.setTimeout(() => setHoursSavedFlash(false), 2500);
      }
    } finally {
      setSavingHours(false);
    }
  };

  const activeCount = services.filter((s) => s.isActive !== false).length;

  const renderServiceForm = (isInlineEdit: boolean) => (
    <form
      onSubmit={(e) => void handleServiceSubmit(e)}
      className={`${
        isInlineEdit
          ? 'p-3.5 sm:p-5 bg-[#E8F4EF]/75 dark:bg-[#172226] rounded-xl'
          : 'p-4 sm:p-6 bg-[#F4F7F6]/85 dark:bg-[#171F23]/85'
      } space-y-3.5`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display font-bold text-sm sm:text-base text-[#1E293B] dark:text-slate-100">
          {formState.id ? 'Үйлчилгээ засах' : 'Шинэ үйлчилгээ бүртгэх'}
        </h3>
        <button
          type="button"
          onClick={closeServiceForm}
          aria-label="Хаах"
          className="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-[#1E2F29] inline-flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="block space-y-1 sm:col-span-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Үйлчилгээний нэр *
          </span>
          <input
            type="text"
            value={formState.name}
            onChange={(e) =>
              setFormState((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="Хүүхдийн ерөнхий үзлэг"
            className="w-full min-h-[42px] px-3 py-2 text-sm sm:text-[15px] bg-white dark:bg-[#12181B] shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Төрөл
          </span>
          <select
            value={formState.category}
            onChange={(e) =>
              setFormState((prev) => ({
                ...prev,
                category: e.target.value as ServiceCategory,
              }))
            }
            className="w-full min-h-[42px] px-3 py-2 text-sm bg-white dark:bg-[#12181B] shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
          >
            {SERVICE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Үнэ (₮) *
            </span>
            <input
              type="number"
              min={0}
              step={1000}
              value={formState.priceMnt}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, priceMnt: e.target.value }))
              }
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-white dark:bg-[#12181B] shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Минут *
            </span>
            <input
              type="number"
              min={5}
              max={240}
              step={5}
              value={formState.durationMin}
              onChange={(e) =>
                setFormState((prev) => ({
                  ...prev,
                  durationMin: e.target.value,
                }))
              }
              className="w-full min-h-[42px] px-3 py-2 text-sm bg-white dark:bg-[#12181B] shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
            />
          </label>
        </div>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Тайлбар
        </span>
        <textarea
          rows={2}
          value={formState.description}
          onChange={(e) =>
            setFormState((prev) => ({ ...prev, description: e.target.value }))
          }
          placeholder="Товч танилцуулга..."
          className="w-full px-3 py-2 text-sm sm:text-[15px] bg-white dark:bg-[#12181B] shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 resize-none"
        />
      </label>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Хариуцах эмч нар
        </span>
        <div className="flex flex-wrap gap-2">
          {DOCTORS.map((doc) => {
            const selected = formState.doctorIds.includes(doc.id);
            return (
              <button
                key={doc.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleDoctorInForm(doc.id)}
                className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-xl transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                  selected
                    ? 'bg-emerald-600 text-white shadow-[0_4px_16px_rgba(5,150,105,0.3)]'
                    : 'bg-white dark:bg-[#12181B] text-slate-600 dark:text-slate-300 shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)]'
                }`}
              >
                {doc.name}
              </button>
            );
          })}
        </div>
      </div>

      {formError && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={savingService}
          className="min-h-[42px] px-5 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] rounded-xl cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {savingService
              ? 'Хадгалж байна...'
              : formState.id
                ? 'Өөрчлөлт хадгалах'
                : 'Үйлчилгээ нэмэх'}
          </span>
        </button>
        <button
          type="button"
          onClick={closeServiceForm}
          className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-[#12181B] shadow-[0_1px_6px_rgba(15,23,42,0.04)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.28)] rounded-xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
        >
          Болих
        </button>
      </div>
    </form>
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {((showServices && servicesTableMissing) ||
        (showHours && settingsTableMissing)) && (
        <GlideIn trigger="mount" duration={0.85} yOffset={16}>
          <div className="bg-amber-50/92 dark:bg-amber-950/40 rounded-2xl p-3.5 sm:p-4 shadow-[0_2px_12px_rgba(245,158,11,0.12)] flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <Database
              className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              Supabase дээр{' '}
              <strong>
                {[
                  showServices && servicesTableMissing ? 'emneleg_services' : null,
                  showHours && settingsTableMissing ? 'emneleg_business_settings' : null,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </strong>{' '}
              хүснэгт хараахан үүсээгүй байна. Өөрчлөлтүүд энэ төхөөрөмжид
              хадгалагдаж, үйлчлүүлэгчийн захиалгын хэсэгт шууд хэрэгжинэ.
            </p>
          </div>
        </GlideIn>
      )}

      {/* 1. Working Hours & Schedule Settings */}
      {showHours && (
      <GlideIn trigger="mount" duration={0.95} yOffset={24}>
        <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100">
                  Ажлын цагийн хуваарь
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Эмнэлгийн нээх, хаах цаг, амрах өдөр ба үзлэгийн зай
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={savingHours}
              onClick={() => void handleSaveHours()}
              className="w-full sm:w-auto min-h-[42px] px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] rounded-xl transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {hoursSavedFlash ? (
                <>
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Хадгалагдлаа</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{savingHours ? 'Хадгалж байна...' : 'Хуваарь хадгалах'}</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Нээх цаг
              </span>
              <input
                type="time"
                value={hoursDraft.openingTime}
                onChange={(e) =>
                  setHoursDraft((prev) => ({ ...prev, openingTime: e.target.value }))
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Хаах цаг
              </span>
              <input
                type="time"
                value={hoursDraft.closingTime}
                onChange={(e) =>
                  setHoursDraft((prev) => ({ ...prev, closingTime: e.target.value }))
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Цайны эхлэл (заавал биш)
              </span>
              <input
                type="time"
                value={hoursDraft.lunchStart || ''}
                onChange={(e) =>
                  setHoursDraft((prev) => ({
                    ...prev,
                    lunchStart: e.target.value || undefined,
                  }))
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Цайны дуусах
              </span>
              <input
                type="time"
                value={hoursDraft.lunchEnd || ''}
                onChange={(e) =>
                  setHoursDraft((prev) => ({
                    ...prev,
                    lunchEnd: e.target.value || undefined,
                  }))
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 tabular-nums"
              />
            </label>

            <label className="block space-y-1 col-span-2 lg:col-span-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Цагийн интервал
              </span>
              <select
                value={hoursDraft.slotIntervalMin}
                onChange={(e) =>
                  setHoursDraft((prev) => ({
                    ...prev,
                    slotIntervalMin: Number(e.target.value) || 30,
                  }))
                }
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
              >
                {SLOT_INTERVAL_OPTIONS.map((min) => (
                  <option key={min} value={min}>
                    {min} минут
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Амрах өдрүүд (сонгосон өдрүүдэд захиалга хаагдана)
            </p>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS_MN_OPTIONS.map((day) => {
                const isClosed = hoursDraft.closedWeekdays.includes(day.index);
                return (
                  <button
                    key={day.index}
                    type="button"
                    aria-pressed={isClosed}
                    onClick={() => toggleClosedWeekday(day.index)}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                      isClosed
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-[#F4F7F5] dark:bg-[#182621] text-slate-700 dark:text-slate-200 hover:bg-[#E6F7F1] dark:hover:bg-emerald-950/50'
                    }`}
                  >
                    {day.full}
                    {isClosed ? ' · Амарна' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {hoursError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {hoursError}
            </p>
          )}

          {/* Live Slot Preview */}
          <div className="pt-2 space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Урьдчилан харах — Үйлчлүүлэгчид харагдах цагийн сонголтууд (
              {previewSlots.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {previewSlots.map((slot) => (
                <span
                  key={slot}
                  className="px-2.5 py-1 rounded-lg bg-[#F4F7F6] dark:bg-[#171F23] font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200 tabular-nums"
                >
                  {slot}
                </span>
              ))}
            </div>
          </div>
        </div>
      </GlideIn>
      )}

      {/* 2. Services & Prices Management */}
      {showServices && (
      <GlideIn trigger="mount" delay={showHours ? 0.08 : 0} duration={0.95} yOffset={24}>
        <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] overflow-hidden">
          <div className="p-4 sm:p-6 bg-[#F4F7F6]/65 dark:bg-[#171F23]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Settings className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100">
                  Үйлчилгээ ба үнийн удирдлага
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Нийт {services.length} үйлчилгээ · {activeCount} идэвхтэй
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddForm}
              className="w-full sm:w-auto min-h-[42px] px-4 py-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_2px_10px_rgba(15,157,118,0.38)] rounded-xl transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Шинэ үйлчилгээ нэмэх</span>
            </button>
          </div>

          {/* Add New Service Inline Form (shown at top only when adding) */}
          {formOpen && !formState.id && renderServiceForm(false)}

          {/* Mobile Vertical Cards (No horizontal scroll) */}
          <div className="md:hidden p-2.5 space-y-2.5">
            {services.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                  Бүртгэлтэй үйлчилгээ байхгүй байна
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Дээрх &quot;Шинэ үйлчилгээ нэмэх&quot; товчийг дарж бүртгэнэ үү.
                </p>
              </div>
            ) : (
              services.map((srv) => {
                const isActive = srv.isActive !== false;
                const confirmingDelete = confirmDeleteId === srv.id;
                const isEditing = formOpen && formState.id === srv.id;
                if (isEditing) {
                  return <div key={srv.id}>{renderServiceForm(true)}</div>;
                }
                return (
                  <div
                    key={srv.id}
                    className={`p-3.5 rounded-xl space-y-3 transition-colors ${
                      isActive
                        ? 'bg-[#F4F7F6]/75 dark:bg-[#171F23]/85'
                        : 'bg-[#F4F7F6]/45 dark:bg-[#171F23]/45 opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {srv.category}
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span
                            className={`text-[11px] font-semibold ${
                              isActive
                                ? 'text-[#0B7D5D] dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isActive ? 'Идэвхтэй' : 'Нуугдсан'}
                          </span>
                        </div>
                        <p className="font-display font-bold text-sm text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                          {srv.name}
                        </p>
                        {srv.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed break-words">
                            {srv.description}
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0 pl-1">
                        <p className="font-display font-bold text-base text-[#0B7D5D] dark:text-emerald-400 tabular-nums whitespace-nowrap">
                          {formatMnt(srv.priceMnt)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap mt-0.5">
                          {srv.durationMin} мин
                        </p>
                      </div>
                    </div>

                    {confirmingDelete ? (
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            void onDeleteService(srv.id);
                            setConfirmDeleteId(null);
                          }}
                          className="flex-1 min-h-[40px] px-3 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
                        >
                          Тийм, устгах
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="flex-1 min-h-[40px] px-3 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#192823] rounded-xl cursor-pointer"
                        >
                          Болих
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => openEditForm(srv)}
                          className="flex-1 min-h-[40px] px-3 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-[#D2F2E5] dark:hover:bg-emerald-900/60 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Засах</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void onToggleServiceActive(srv.id, !isActive)
                          }
                          className="flex-1 min-h-[40px] px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#192823] hover:bg-slate-200/80 dark:hover:bg-[#22352E] rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {isActive ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Нуух</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Идэвхжүүлэх</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(srv.id)}
                          aria-label={`${srv.name} устгах`}
                          className="min-h-[40px] w-[40px] shrink-0 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-600 hover:text-white rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Services Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F7F6] dark:bg-[#171F23] text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Үйлчилгээ</th>
                  <th className="py-3.5 px-4">Төрөл</th>
                  <th className="py-3.5 px-4 text-center">Хугацаа</th>
                  <th className="py-3.5 px-4 text-right">Үнэ (₮)</th>
                  <th className="py-3.5 px-4">Төлөв</th>
                  <th className="py-3.5 px-4 text-right">Үйлдэл</th>
                </tr>
              </thead>
              <tbody className="text-sm [&>tr:nth-child(even)]:bg-[#F4F7F6]/45 dark:[&>tr:nth-child(even)]:bg-[#171F23]/45">
                {services.map((srv) => {
                  const isActive = srv.isActive !== false;
                  const confirmingDelete = confirmDeleteId === srv.id;
                  const isEditing = formOpen && formState.id === srv.id;
                  return (
                    <Fragment key={srv.id}>
                    <tr
                      className={`transition-colors ${
                        isEditing
                          ? 'bg-[#E6F7F1]/50 dark:bg-emerald-950/30'
                          : isActive
                            ? 'hover:bg-slate-50/70 dark:hover:bg-[#192823]'
                            : 'bg-slate-50/50 dark:bg-[#0E1714]/50 opacity-70'
                      }`}
                    >
                      <td className="py-3.5 px-4 max-w-[280px]">
                        <p className="font-semibold text-[#1E293B] dark:text-slate-100">
                          {srv.name}
                        </p>
                        {srv.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug break-words mt-0.5">
                            {srv.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                        {srv.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-center tabular-nums text-slate-600 dark:text-slate-300">
                        {srv.durationMin} мин
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right font-bold tabular-nums text-[#1E293B] dark:text-slate-100">
                        {formatMnt(srv.priceMnt)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                            isActive
                              ? 'bg-[#E6F7F1] text-[#0B7D5D] dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {isActive ? 'Идэвхтэй' : 'Нуугдсан'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        {confirmingDelete ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                void onDeleteService(srv.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                            >
                              Устгах
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] rounded-lg cursor-pointer"
                            >
                              Болих
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditForm(srv)}
                              title="Засах"
                              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] hover:text-[#0B7D5D] dark:hover:text-emerald-400 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void onToggleServiceActive(srv.id, !isActive)
                              }
                              title={isActive ? 'Нуух' : 'Идэвхжүүлэх'}
                              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
                            >
                              {isActive ? (
                                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(srv.id)}
                              title="Устгах"
                              className="p-2 rounded-lg text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    {isEditing && (
                      <tr>
                        <td colSpan={6} className="p-0">
                          {renderServiceForm(true)}
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </GlideIn>
      )}
    </div>
  );
}
