import {
  CalendarPlus,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import { GlideIn } from './MotionPrimitives';

interface AddressSectionProps {
  isDark?: boolean;
  onStartBooking: () => void;
}

const CLINIC_DISPLAY_ADDRESS =
  'Сүхбаатар дүүрэг, 1-р хороо, Энхтайваны өргөн чөлөө 24';
const CLINIC_CITY_LABEL = 'Улаанбаатар хот';
const CLINIC_FULL_ADDRESS = `${CLINIC_DISPLAY_ADDRESS}, ${CLINIC_CITY_LABEL}`;
const CLINIC_PHONE = '7700-2026';
const CLINIC_HOURS = 'Даваа – Ням · 09:00–17:00';

const EMBED_MAP_URL = `https://maps.google.com/maps?q=${encodeURIComponent(
  CLINIC_FULL_ADDRESS
)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

const OPEN_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  CLINIC_FULL_ADDRESS
)}`;

const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  CLINIC_FULL_ADDRESS
)}`;

export function AddressSection({ onStartBooking }: AddressSectionProps) {
  return (
    <section className="py-5 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <GlideIn
          trigger="mount"
          duration={0.95}
          yOffset={24}
          className="mb-5 sm:mb-8 space-y-1.5"
        >
          <p className="text-xs sm:text-sm font-semibold text-[#0F766E] dark:text-emerald-400">
            Байршил ба чиглэл
          </p>
          <h1 className="font-display font-bold text-xl sm:text-4xl text-[var(--text-primary)] tracking-tight">
            Таны эмнэлгийн хаяг
          </h1>
          <p className="hidden sm:block text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl">
            Эмнэлгийн байршлыг газрын зураг дээрээс шууд харж, хамгийн дөт
            чиглэлээ Google Maps дээр нээж аваарай.
          </p>
        </GlideIn>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
          {/* Left Column: Clinic Details Card */}
          <GlideIn
            trigger="mount"
            delay={0.08}
            duration={0.95}
            yOffset={26}
            className="lg:col-span-5 p-4 sm:p-7 rounded-2xl bg-white/95 dark:bg-[#131F1B]/95 backdrop-blur-md shadow-[var(--shadow-card)] ring-1 ring-slate-900/6 dark:ring-white/10 space-y-4 sm:space-y-5"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#0F766E]/10 dark:bg-emerald-400/15 text-[#0F766E] dark:text-emerald-400 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0F766E] dark:text-emerald-400">
                  Албан ёсны хаяг
                </p>
                <p className="font-display font-bold text-base sm:text-lg text-[var(--text-primary)] mt-0.5 leading-snug break-words">
                  {CLINIC_DISPLAY_ADDRESS}
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                  {CLINIC_CITY_LABEL}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-3.5 sm:pt-4 border-t border-slate-200/80 dark:border-[#243630]">
              <div className="flex items-start gap-2 min-w-0">
                <Clock
                  className="w-4 h-4 text-[#0F766E] dark:text-emerald-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-medium text-[var(--text-muted)]">
                    Цагийн хуваарь
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] mt-0.5 tabular-nums leading-snug">
                    {CLINIC_HOURS}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 min-w-0">
                <Phone
                  className="w-4 h-4 text-[#0F766E] dark:text-emerald-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-medium text-[var(--text-muted)]">
                    Лавлах утас
                  </p>
                  <a
                    href="tel:77002026"
                    className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:text-[#0F766E] dark:hover:text-emerald-400 mt-0.5 inline-block tabular-nums"
                  >
                    {CLINIC_PHONE}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-1 sm:pt-2">
              <button
                type="button"
                onClick={onStartBooking}
                className="w-full min-h-[44px] sm:min-h-[48px] px-4 sm:px-5 py-2.5 sm:py-3 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-br from-[#0F766E] to-[#059669] dark:from-[#14B88A] dark:to-[#0B7D5D] hover:opacity-95 shadow-[0_6px_18px_-6px_rgba(15,118,110,0.45)] rounded-xl transition-all cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Энэ салбарт цаг захиалах</span>
              </button>
            </div>
          </GlideIn>

          {/* Right Column: Keyless Google Maps Embed + Direct Actions */}
          <GlideIn
            trigger="mount"
            delay={0.14}
            duration={1.0}
            yOffset={28}
            className="lg:col-span-7 space-y-3 sm:space-y-4"
          >
            <div className="relative w-full h-[300px] sm:h-[420px] lg:h-[460px] rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#0E1814] shadow-[var(--shadow-card)] ring-1 ring-slate-900/10 dark:ring-white/10">
              <iframe
                title="Таны эмнэлгийн байршил — Google Maps"
                src={EMBED_MAP_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="w-full h-full border-0 grayscale-[20%] contrast-[1.05] dark:invert dark:hue-rotate-180 dark:brightness-[0.9] dark:contrast-[0.94] dark:saturate-[0.75] transition-[filter] duration-300"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <a
                href={DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] sm:min-h-[46px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-br from-[#0F766E] to-[#059669] dark:from-[#14B88A] dark:to-[#0B7D5D] hover:opacity-95 shadow-[0_6px_16px_-6px_rgba(15,118,110,0.42)] rounded-xl transition-all"
              >
                <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Зам заалгах</span>
              </a>

              <a
                href={OPEN_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] sm:min-h-[46px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] bg-white/95 dark:bg-[#131F1B]/95 hover:bg-slate-50 dark:hover:bg-[#1A2B25] ring-1 ring-slate-900/10 dark:ring-white/12 shadow-xs rounded-xl transition-all"
              >
                <ExternalLink
                  className="w-4 h-4 text-[#0F766E] dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <span>Google Maps дээр нээх</span>
              </a>
            </div>
          </GlideIn>
        </div>
      </div>
    </section>
  );
}
