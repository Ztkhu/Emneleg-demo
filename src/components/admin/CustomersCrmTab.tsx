import { useMemo, useState } from 'react';
import {
  Check,
  Database,
  NotebookPen,
  Phone,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  Appointment,
  CustomerNoteRecord,
  MedicalService,
} from '../../types';
import { normalizePhoneKey } from '../../utils/clinicSettingsUtils';
import { formatMnt, formatPhoneDisplay } from '../../utils/dateUtils';
import { GlideIn } from '../MotionPrimitives';

interface CustomersCrmTabProps {
  appointments: Appointment[];
  services: MedicalService[];
  customerNotes: Record<string, CustomerNoteRecord>;
  notesTableMissing: boolean;
  onSaveCustomerNote: (phoneKey: string, note: string) => Promise<boolean>;
}

interface PatientSummary {
  phoneKey: string;
  displayPhone: string;
  name: string;
  visitCount: number;
  totalSpent: number;
  lastVisitDate: string;
  lastVisitTime: string;
  note: string;
}

export function CustomersCrmTab({
  appointments,
  services,
  customerNotes,
  notesTableMissing,
  onSaveCustomerNote,
}: CustomersCrmTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPhoneKey, setEditingPhoneKey] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedFlashKey, setSavedFlashKey] = useState<string | null>(null);

  const servicePriceMap = useMemo(
    () => new Map(services.map((s) => [s.id, s.priceMnt])),
    [services]
  );

  const customers = useMemo<PatientSummary[]>(() => {
    const grouped = new Map<string, PatientSummary>();

    for (const apt of appointments) {
      const key =
        normalizePhoneKey(apt.patientPhone) ||
        apt.patientPhone.trim() ||
        apt.patientName.trim().toLowerCase();
      if (!key) continue;

      const price = servicePriceMap.get(apt.serviceId) ?? 0;
      const isCancelled = apt.status === 'Цуцлагдсан';
      const existing = grouped.get(key);

      if (!existing) {
        grouped.set(key, {
          phoneKey: key,
          displayPhone: apt.patientPhone,
          name: apt.patientName,
          visitCount: isCancelled ? 0 : 1,
          totalSpent:
            !isCancelled &&
            (apt.status === 'Баталгаажсан' || apt.status === 'Ирсэн')
              ? price
              : 0,
          lastVisitDate: apt.date,
          lastVisitTime: apt.time,
          note: customerNotes[key]?.note ?? '',
        });
      } else {
        if (!isCancelled) {
          existing.visitCount += 1;
          if (apt.status === 'Баталгаажсан' || apt.status === 'Ирсэн') {
            existing.totalSpent += price;
          }
        }
        if (
          apt.date > existing.lastVisitDate ||
          (apt.date === existing.lastVisitDate &&
            apt.time > existing.lastVisitTime)
        ) {
          existing.lastVisitDate = apt.date;
          existing.lastVisitTime = apt.time;
          if (apt.patientName.trim()) {
            existing.name = apt.patientName;
          }
          if (apt.patientPhone.trim()) {
            existing.displayPhone = apt.patientPhone;
          }
        }
      }
    }

    return Array.from(grouped.values()).sort((a, b) => {
      if (b.lastVisitDate !== a.lastVisitDate) {
        return b.lastVisitDate.localeCompare(a.lastVisitDate);
      }
      return b.visitCount - a.visitCount;
    });
  }, [appointments, servicePriceMap, customerNotes]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.displayPhone.toLowerCase().includes(q) ||
        (digits.length > 0 && c.phoneKey.includes(digits)) ||
        c.note.toLowerCase().includes(q)
    );
  }, [customers, searchQuery]);

  const startEditing = (customer: PatientSummary) => {
    setEditingPhoneKey(customer.phoneKey);
    setDraftNote(customer.note);
  };

  const cancelEditing = () => {
    setEditingPhoneKey(null);
    setDraftNote('');
  };

  const handleSaveNote = async (phoneKey: string) => {
    setSavingKey(phoneKey);
    try {
      const ok = await onSaveCustomerNote(phoneKey, draftNote);
      if (ok) {
        setEditingPhoneKey(null);
        setDraftNote('');
        setSavedFlashKey(phoneKey);
        window.setTimeout(() => {
          setSavedFlashKey((curr) => (curr === phoneKey ? null : curr));
        }, 2500);
      }
    } finally {
      setSavingKey((curr) => (curr === phoneKey ? null : curr));
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <GlideIn trigger="mount" duration={0.95} yOffset={24}>
        <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] p-3.5 sm:p-5 space-y-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#E6F7F1] dark:bg-emerald-950/60 text-[#0B7D5D] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100">
                  Үйлчлүүлэгчийн сан ({customers.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Утасны дугаараар нэгтгэсэн бүртгэл ба дотоод тэмдэглэл
                </p>
              </div>
            </div>

            <div className="relative w-full md:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Нэр, утас, тэмдэглэл..."
                aria-label="Үйлчлүүлэгч хайх"
                className="w-full min-h-[42px] sm:min-h-[44px] pl-9 pr-4 py-2 text-sm sm:text-[15px] bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
              />
            </div>
          </div>

          {notesTableMissing && (
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/35 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <Database
                className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                Supabase дээр <strong>emneleg_customer_notes</strong> хүснэгт
                хүртэлх үүсээгүй байна. Тэмдэглэлүүд одоохондоо энэ төхөөрөмжид
                хадгалагдана.
              </p>
            </div>
          )}
        </div>
      </GlideIn>

      <GlideIn trigger="mount" delay={0.1} duration={0.95} yOffset={24}>
        <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] overflow-hidden">
          {filteredCustomers.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <p className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
                Тохирох үйлчлүүлэгч олдсонгүй
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Хайлтын үгээ өөрчилж дахин оролдоно уу.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="md:hidden p-2.5 space-y-2.5">
                {filteredCustomers.map((c) => {
                  const isEditing = editingPhoneKey === c.phoneKey;
                  const cleanDigits = c.displayPhone.replace(/\D/g, '');
                  return (
                    <div key={c.phoneKey} className="p-3.5 rounded-xl bg-[#F4F7F6]/75 dark:bg-[#171F23]/85 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display font-bold text-sm text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                            {c.name}
                          </p>
                          <a
                            href={`tel:${cleanDigits || c.displayPhone}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-400 hover:underline mt-0.5 tabular-nums"
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{formatPhoneDisplay(c.displayPhone)}</span>
                          </a>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <p className="text-sm font-bold text-[#1E293B] dark:text-slate-100">
                            {formatMnt(c.totalSpent)}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {c.visitCount} удаа · {c.lastVisitDate}
                          </p>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={draftNote}
                            onChange={(e) => setDraftNote(e.target.value)}
                            placeholder="Дотоод тэмдэглэл..."
                            className="w-full px-3 py-2 text-sm bg-white dark:bg-[#12181B] shadow-[0_1px_6px_rgba(15,23,42,0.05)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.3)] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 resize-none"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={savingKey === c.phoneKey}
                              onClick={() => void handleSaveNote(c.phoneKey)}
                              className="flex-1 min-h-[38px] px-3 text-xs font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] rounded-xl cursor-pointer disabled:opacity-60"
                            >
                              {savingKey === c.phoneKey ? 'Хадгалж байна...' : 'Хадгалах'}
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="min-h-[38px] px-3 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] rounded-xl cursor-pointer"
                            >
                              Болих
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 bg-[#F4F7F5] dark:bg-[#0E1714] rounded-xl px-3 py-2">
                          <p
                            className={`text-xs min-w-0 break-words ${
                              c.note
                                ? 'text-[#1E293B] dark:text-slate-200'
                                : 'text-slate-400 dark:text-slate-500 italic'
                            }`}
                          >
                            {c.note || 'Дотоод тэмдэглэлгүй'}
                          </p>
                          <button
                            type="button"
                            onClick={() => startEditing(c)}
                            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 rounded-lg cursor-pointer"
                          >
                            {savedFlashKey === c.phoneKey ? (
                              <>
                                <Check className="w-3 h-3" aria-hidden="true" />
                                <span>Хадгалсан</span>
                              </>
                            ) : (
                              <>
                                <NotebookPen className="w-3 h-3" aria-hidden="true" />
                                <span>{c.note ? 'Засах' : 'Нэмэх'}</span>
                              </>
                            )}
                          </button>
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
                      <th className="py-3.5 px-4">Үйлчлүүлэгч</th>
                      <th className="py-3.5 px-4">Утасны дугаар</th>
                      <th className="py-3.5 px-4 text-center">Нийт ирсэн</th>
                      <th className="py-3.5 px-4 text-right">Нийт зарцуулсан</th>
                      <th className="py-3.5 px-4">Сүүлд үзүүлсэн</th>
                      <th className="py-3.5 px-4">Дотоод тэмдэглэл</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm [&>tr:nth-child(even)]:bg-[#F4F7F6]/45 dark:[&>tr:nth-child(even)]:bg-[#171F23]/45">
                    {filteredCustomers.map((c) => {
                      const isEditing = editingPhoneKey === c.phoneKey;
                      const cleanDigits = c.displayPhone.replace(/\D/g, '');
                      return (
                        <tr
                          key={c.phoneKey}
                          className="hover:bg-slate-50/70 dark:hover:bg-[#192823] transition-colors align-top"
                        >
                          <td className="py-3.5 px-4 font-semibold text-[#1E293B] dark:text-slate-100 whitespace-nowrap">
                            {c.name}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                            <a
                              href={`tel:${cleanDigits || c.displayPhone}`}
                              className="inline-flex items-center gap-1.5 font-medium text-[#0B7D5D] dark:text-emerald-400 hover:underline"
                            >
                              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{formatPhoneDisplay(c.displayPhone)}</span>
                            </a>
                          </td>
                          <td className="py-3.5 px-4 text-center tabular-nums font-semibold text-[#1E293B] dark:text-slate-100">
                            {c.visitCount} удаа
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap tabular-nums font-bold text-[#0B7D5D] dark:text-emerald-400">
                            {formatMnt(c.totalSpent)}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap tabular-nums text-slate-600 dark:text-slate-300">
                            {c.lastVisitDate}
                          </td>
                          <td className="py-3.5 px-4 min-w-[260px] max-w-[340px]">
                            {isEditing ? (
                              <div className="space-y-2">
                                <textarea
                                  rows={2}
                                  value={draftNote}
                                  onChange={(e) => setDraftNote(e.target.value)}
                                  placeholder="Дотоод тэмдэглэл..."
                                  className="w-full px-3 py-2 text-sm bg-[#F4F7F6] dark:bg-[#171F23] rounded-xl text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 resize-none"
                                />
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={savingKey === c.phoneKey}
                                    onClick={() => void handleSaveNote(c.phoneKey)}
                                    className="px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] rounded-lg cursor-pointer disabled:opacity-60 inline-flex items-center gap-1"
                                  >
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>
                                      {savingKey === c.phoneKey ? 'Хадгалж байна...' : 'Хадгалах'}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={cancelEditing}
                                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#192823] rounded-lg cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Болих</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-2">
                                <p
                                  className={`text-xs leading-relaxed break-words ${
                                    c.note
                                      ? 'text-slate-700 dark:text-slate-200'
                                      : 'text-slate-400 dark:text-slate-500 italic'
                                  }`}
                                >
                                  {c.note || 'Тэмдэглэл оруулаагүй'}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => startEditing(c)}
                                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-emerald-950/60 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white rounded-lg transition-all cursor-pointer"
                                >
                                  {savedFlashKey === c.phoneKey ? (
                                    <>
                                      <Check className="w-3 h-3" aria-hidden="true" />
                                      <span>Хадгалсан</span>
                                    </>
                                  ) : (
                                    <>
                                      <NotebookPen className="w-3 h-3" aria-hidden="true" />
                                      <span>{c.note ? 'Засах' : 'Нэмэх'}</span>
                                    </>
                                  )}
                                </button>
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
  );
}
