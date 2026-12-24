import { useState } from 'react';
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
    <section id="doctors" className="py-4 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4 sm:space-y-8">
        <GlideIn
          trigger="mount"
          duration={1.1}
          yOffset={32}
          scaleFrom={0.97}
          className="bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4"
        >
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-400 mb-1 sm:mb-1.5">
              Мэргэшсэн эмч нарын баг
            </p>
            <h1
              className="font-display font-bold text-[#1E293B] dark:text-white tracking-tight text-xl sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Танд анхаарал хандуулах манай эмч нар
            </h1>
          </div>
          <p className="hidden sm:block text-base text-slate-600 dark:text-slate-300 max-w-md">
            Эмч бүр өөрийн чиглэлээр олон жилийн туршлагатай бөгөөд үйлчлүүлэгч
            бүрд хангалттай цаг гаргаж зөвлөгөө өгдөг.
          </p>
        </GlideIn>

        <StaggerWave
          trigger="mount"
          staggerMs={180}
          delayChildren={0.16}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6"
        >
          {DOCTORS.map((doctor, idx) => {
            const openToday = getOpenSlotsCountToday(doctor.id);
            const imgFailed = failedImages[doctor.id];

            return (
              <StaggerWaveItem
                key={doctor.id}
                duration={1.15}
                yOffset={34}
                scaleFrom={0.94}
                className="flex"
              >
                <motion.article
                  whileHover={{
                    y: -4,
                    transition: { duration: 0.45, ease: GRACEFUL_EASE },
                  }}
                  className="w-full bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl overflow-hidden flex flex-col justify-between shadow-lg shadow-slate-900/8 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 hover:shadow-xl hover:shadow-slate-900/12 transition-colors"
                >
                  <div>
                    <div className="aspect-[16/10] sm:aspect-square bg-[#E6F7F1] dark:bg-[#1A2B25] overflow-hidden">
                      {!imgFailed ? (
                        <motion.img
                          src={doctor.imageUrl}
                          alt={doctor.name}
                          referrerPolicy="no-referrer"
                          initial={{ scale: 1.07, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{
                            duration: 1.3,
                            delay: 0.2 + idx * 0.16,
                            ease: GRACEFUL_EASE,
                          }}
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [doctor.id]: true,
                            }))
                          }
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#0B7D5D] dark:text-emerald-400 font-display font-bold text-2xl">
                          {doctor.name.slice(0, 6)}
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 sm:p-5">
                      <p className="text-[11px] sm:text-xs font-bold text-[#0B7D5D] dark:text-emerald-400 mb-0.5 sm:mb-1">
                        {doctor.specialty} ·{' '}
                        <AnimatedNumber
                          value={doctor.experienceYears}
                          durationMs={1400}
                        />{' '}
                        жил
                      </p>
                      <h2 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-slate-100">
                        {doctor.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-2 sm:mb-3">
                        {doctor.title}
                      </p>
                      <p className="hidden sm:block text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                        {doctor.bio}
                      </p>
                    </div>
                  </div>

                  <div className="px-3.5 sm:px-5 pb-3.5 sm:pb-5 pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-[#22342E]">
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2.5 sm:mb-3.5 tabular-nums">
                      <span>{doctor.workingDaysLabel}</span>
                      <span className="font-bold text-[#0B7D5D] dark:text-emerald-400">
                        {openToday > 0 ? (
                          <>
                            Өнөөдөр{' '}
                            <AnimatedNumber
                              value={openToday}
                              durationMs={1450}
                            />{' '}
                            сул цаг
                          </>
                        ) : (
                          'Өнөөдөр дүүрсэн'
                        )}
                      </span>
                    </div>
                    <motion.button
                      type="button"
                      onClick={() => onBookWithDoctor(doctor)}
                      whileHover={{
                        y: -2,
                        transition: { duration: 0.35, ease: GRACEFUL_EASE },
                      }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full min-h-[42px] sm:min-h-[48px] py-2 sm:py-2.5 px-4 text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-[#0F9D76]/15 hover:bg-gradient-to-br hover:from-[#14B88A] hover:to-[#0B7D5D] hover:text-white dark:hover:text-white shadow-sm shadow-[#0F9D76]/15 hover:shadow-[0_3px_12px_rgba(15,157,118,0.38)] rounded-xl transition-all whitespace-nowrap cursor-pointer"
                    >
                      Цаг захиалах
                    </motion.button>
                  </div>
                </motion.article>
              </StaggerWaveItem>
            );
          })}
        </StaggerWave>
      </div>
    </section>
  );
}

