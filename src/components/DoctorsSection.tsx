import { useMemo, useState } from 'react';
import { CalendarPlus, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { DOCTORS, TIME_SLOTS } from '../data/clinicData';
import { Appointment, Doctor } from '../types';
import {
  AnimatedNumber,
  GlideIn,
  GRACEFUL_EASE,
  StaggerWave,
  StaggerWaveItem,
} from './MotionPrimitives';

interface DoctorsSectionProps {
  todayDateStr: string;
  appointments: Appointment[];
  timeSlots?: string[];
  onBookWithDoctor: (doctor: Doctor) => void;
}

export function DoctorsSection({
  todayDateStr,
  appointments,
  timeSlots = TIME_SLOTS,
  onBookWithDoctor,
}: DoctorsSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('Бүгд');
  const [searchQuery, setSearchQuery] = useState('');

  const specialties = useMemo(() => {
    const unique = Array.from(new Set(DOCTORS.map((d) => d.specialty)));
    return ['Бүгд', ...unique];
  }, []);

  const countBySpecialty = useMemo(() => {
    const map: Record<string, number> = { Бүгд: DOCTORS.length };
    for (const d of DOCTORS) {
      map[d.specialty] = (map[d.specialty] ?? 0) + 1;
    }
    return map;
  }, []);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOCTORS.filter((doc) => {
      const matchSpec =
        selectedSpecialty === 'Бүгд' || doc.specialty === selectedSpecialty;
      if (!matchSpec) return false;
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q)
      );
    });
  }, [selectedSpecialty, searchQuery]);

  const getOpenSlotsCountToday = (doctorId: string): number => {
    const bookedTimes = new Set(
      appointments
        .filter(
          (apt) =>
            apt.doctorId === doctorId &&
            apt.date === todayDateStr &&
            apt.status !== 'Цуцлагдсан'
        )
        .map((apt) => apt.time)
    );
    return timeSlots.filter((slot) => !bookedTimes.has(slot)).length;
  };

  return (
    <section id="doctors" className="py-5 sm:py-10">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-4 sm:space-y-6">
        {/* Airy Header */}
        <GlideIn
          trigger="mount"
          duration={1.0}
          yOffset={22}
          scaleFrom={0.98}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4"
        >
          <div>
            <p className="text-xs font-medium text-[#0B7D5D] dark:text-emerald-400 mb-1">
              Мэргэшсэн эмч нарын баг
            </p>
            <h1
              className="font-display font-semibold text-[#1E293B] dark:text-white tracking-tight text-[22px] sm:text-[26px] leading-snug"
              style={{ textWrap: 'balance' }}
            >
              Манай эмч нар
            </h1>
          </div>
          <p className="hidden sm:block text-[13px] text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
            Туршлагатай эмч нараас сонгон өнөөдрийн болон дараагийн сул цагийг шууд захиалаарай.
          </p>
        </GlideIn>

        {/* Pill Search Bar */}
        <GlideIn trigger="mount" delay={0.08} duration={0.95} yOffset={16}>
          <div className="relative max-w-xl">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Эмчийн нэр, чиглэл..."
              aria-label="Эмч хайх"
              className="w-full h-11 sm:h-12 pl-5 pr-12 rounded-full bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md text-sm sm:text-[15px] text-[#1E293B] dark:text-slate-100 placeholder:text-[13px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400/80 dark:placeholder:text-white/30 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 transition-shadow"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Хайлт цэвэрлэх"
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <Search
                className="w-[18px] h-[18px] text-slate-400 dark:text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            )}
          </div>
        </GlideIn>

        {/* Pill Specialty Filter Tabs */}
        <GlideIn trigger="mount" delay={0.14} duration={0.95} yOffset={14}>
          <div
            role="tablist"
            aria-label="Эмчийн чиглэл"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-0.5"
          >
            {specialties.map((spec) => {
              const active = selectedSpecialty === spec;
              const count = countBySpecialty[spec] ?? 0;
              return (
                <button
                  key={spec}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedSpecialty(spec)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                    active
                      ? 'bg-emerald-600 text-white font-semibold shadow-[0_4px_16px_rgba(5,150,105,0.3)]'
                      : 'bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md text-slate-600 dark:text-slate-300 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] hover:bg-white dark:hover:bg-[#1A2226]'
                  }`}
                >
                  <span>{spec}</span>
                  {active && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white/20 text-white text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </GlideIn>

        {/* Horizontal Doctor Cards */}
        {filteredDoctors.length === 0 ? (
          <div className="bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl p-8 text-center shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)]">
            <p className="text-sm font-medium text-[#1E293B] dark:text-slate-100">
              Тохирох эмч олдсонгүй
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Хайлтын үг эсвэл чиглэлээ өөрчлөн дахин үзнэ үү.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedSpecialty('Бүгд');
              }}
              className="mt-4 min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-[#0F9D76]/15 hover:bg-[#D2F2E5] transition-colors cursor-pointer"
            >
              Шүүлтүүр цэвэрлэх
            </button>
          </div>
        ) : (
          <StaggerWave
            key={`${selectedSpecialty}-${searchQuery}`}
            trigger="mount"
            staggerMs={95}
            delayChildren={0.08}
            className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4"
          >
            {filteredDoctors.map((doctor) => {
              const openToday = getOpenSlotsCountToday(doctor.id);
              const imgFailed = failedImages[doctor.id];

              return (
                <StaggerWaveItem
                  key={doctor.id}
                  duration={0.95}
                  yOffset={22}
                  scaleFrom={0.97}
                  className="flex"
                >
                  <motion.article
                    whileHover={{
                      y: -3,
                      transition: { duration: 0.35, ease: GRACEFUL_EASE },
                    }}
                    onClick={() => onBookWithDoctor(doctor)}
                    className="w-full bg-white/90 dark:bg-[#12181B]/85 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4 shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.35)] hover:shadow-[0_4px_18px_rgba(15,23,42,0.1)] dark:hover:bg-[#171F23] transition-all cursor-pointer group"
                  >
                    {/* Square Rounded Portrait */}
                    <div className="w-[76px] h-[76px] sm:w-[90px] sm:h-[90px] rounded-2xl bg-[#E6F7F1] dark:bg-[#1A2B25] overflow-hidden shrink-0">
                      {!imgFailed ? (
                        <img
                          src={doctor.imageUrl}
                          alt={doctor.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [doctor.id]: true,
                            }))
                          }
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#0B7D5D] dark:text-emerald-400 font-display font-semibold text-base">
                          {doctor.name.slice(0, 6)}
                        </div>
                      )}
                    </div>

                    {/* Doctor Info */}
                    <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                      <h2 className="font-display font-semibold text-[15px] sm:text-base text-[#1E293B] dark:text-slate-100 leading-snug break-words">
                        {doctor.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug break-words">
                        {doctor.specialty}
                      </p>
                      <p className="hidden sm:block text-xs text-slate-400 dark:text-slate-500 leading-snug break-words">
                        {doctor.title}
                      </p>
                      <p className="pt-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                        <span>
                          <AnimatedNumber
                            value={doctor.experienceYears}
                            durationMs={1200}
                          />{' '}
                          жил
                        </span>
                        <span className="mx-1.5 text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span
                          className={
                            openToday > 0
                              ? 'font-medium text-[#0B7D5D] dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }
                        >
                          {openToday > 0 ? (
                            <>
                              Өнөөдөр{' '}
                              <AnimatedNumber
                                value={openToday}
                                durationMs={1200}
                              />{' '}
                              цаг байна
                            </>
                          ) : (
                            'Өнөөдөр дүүрсэн'
                          )}
                        </span>
                      </p>
                    </div>

                    {/* Circular Emerald Calendar Button */}
                    <button
                      type="button"
                      aria-label={`${doctor.name} - цаг захиалах`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookWithDoctor(doctor);
                      }}
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full shrink-0 inline-flex items-center justify-center text-white bg-emerald-600 group-hover:bg-emerald-500 shadow-[0_4px_16px_rgba(5,150,105,0.3)] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    >
                      <CalendarPlus
                        className="w-[18px] h-[18px]"
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </button>
                  </motion.article>
                </StaggerWaveItem>
              );
            })}
          </StaggerWave>
        )}
      </div>
    </section>
  );
}
