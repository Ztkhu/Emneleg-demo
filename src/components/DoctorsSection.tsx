import { useState } from 'react';
import { DOCTORS, TIME_SLOTS } from '../data/clinicData';
import { Appointment, Doctor } from '../types';

interface DoctorsSectionProps {
  todayDateStr: string;
  appointments: Appointment[];
  onBookWithDoctor: (doctor: Doctor) => void;
}

export function DoctorsSection({
  todayDateStr,
  appointments,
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
    return TIME_SLOTS.filter((slot) => !bookedTimes.has(slot)).length;
  };

  return (
    <section id="doctors" className="py-6 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5 sm:space-y-8">
        <div className="bg-white/88 dark:bg-[#131F1B]/90 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-400 mb-1.5">
              Мэргэшсэн эмч нарын баг
            </p>
            <h1
              className="font-display font-bold text-[#1E293B] dark:text-white tracking-tight text-2xl sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Танд анхаарал хандуулах манай эмч нар
            </h1>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-md">
            Эмч бүр өөрийн чиглэлээр олон жилийн туршлагатай бөгөөд үйлчлүүлэгч
            бүрд хангалттай цаг гаргаж зөвлөгөө өгдөг.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {DOCTORS.map((doctor) => {
            const openToday = getOpenSlotsCountToday(doctor.id);
            const imgFailed = failedImages[doctor.id];

            return (
              <article
                key={doctor.id}
                className="bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md rounded-2xl overflow-hidden flex flex-col justify-between shadow-lg shadow-slate-900/8 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 hover:shadow-xl hover:shadow-slate-900/12 transition-all"
              >
                <div>
                  <div className="aspect-square bg-[#E6F7F1] dark:bg-[#1A2B25] overflow-hidden">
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
                      <div className="w-full h-full flex items-center justify-center text-[#0B7D5D] dark:text-emerald-400 font-display font-bold text-2xl">
                        {doctor.name.slice(0, 6)}
                      </div>
                    )}
                  </div>

                  <div className="p-4 sm:p-5">
                    <p className="text-xs font-bold text-[#0B7D5D] dark:text-emerald-400 mb-1">
                      {doctor.specialty} · {doctor.experienceYears} жил
                    </p>
                    <h2 className="font-display font-bold text-lg text-[#1E293B] dark:text-slate-100">
                      {doctor.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
                      {doctor.title}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3 sm:mb-4">
                      {doctor.bio}
                    </p>
                  </div>
                </div>

                <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-slate-100 dark:border-[#22342E]">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-3.5 tabular-nums">
                    <span>{doctor.workingDaysLabel}</span>
                    <span className="font-bold text-[#0B7D5D] dark:text-emerald-400">
                      {openToday > 0
                        ? `Өнөөдөр ${openToday} сул цаг`
                        : 'Өнөөдөр дүүрсэн'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookWithDoctor(doctor)}
                    className="w-full min-h-[48px] py-2.5 px-4 text-sm font-bold text-[#0B7D5D] dark:text-emerald-300 bg-[#E6F7F1] dark:bg-[#0F9D76]/15 hover:bg-[#0F9D76] dark:hover:bg-[#0F9D76] hover:text-white dark:hover:text-white shadow-sm shadow-[#0F9D76]/15 hover:shadow-md hover:shadow-[#0F9D76]/30 rounded-xl transition-all whitespace-nowrap cursor-pointer"
                  >
                    Цаг захиалах
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
