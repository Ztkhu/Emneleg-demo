import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { HeroSlide } from '../data/heroSlides';

interface HeroMediaCarouselProps {
  slides: HeroSlide[];
  todayOpenCount: number;
  autoPlayMs?: number;
}

const SLIDE_TRANSITION_STYLE = {
  transition:
    'opacity 900ms cubic-bezier(0.22, 1, 0.36, 1), transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
} as const;

function CardMotionSlide({
  slide,
  active,
  tilt,
}: {
  slide: HeroSlide;
  active: boolean;
  tilt: { x: number; y: number };
}) {
  const glareX = 50 + tilt.y * 3.5;
  const glareY = 50 - tilt.x * 3.5;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-5 pt-16 pb-16 sm:pb-18 overflow-hidden bg-[var(--bg-page)]">
      {/* Adaptive Studio Backdrop — Light: airy porcelain/sage, Dark: obsidian/emerald */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(66%_60%_at_50%_40%,rgba(15,118,110,0.14)_0%,rgba(226,240,234,0.58)_42%,var(--bg-page)_84%)] dark:bg-[radial-gradient(62%_58%_at_50%_42%,rgba(20,184,138,0.26)_0%,rgba(11,125,93,0.14)_38%,var(--bg-page)_82%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-teal-300/25 dark:bg-emerald-400/14 blur-3xl animate-hero-bokeh pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-emerald-200/30 dark:bg-teal-500/12 blur-3xl animate-hero-bokeh pointer-events-none"
        style={{ animationDelay: '3s' }}
      />

      {/* Subtle architectural hairline grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.07] pointer-events-none bg-[linear-gradient(rgba(15,118,110,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(15,118,110,0.09)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.28)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.28)_1px,transparent_1px)]"
        style={{
          backgroundSize: '42px 42px',
          maskImage:
            'radial-gradient(65% 65% at 50% 45%, #000 12%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(65% 65% at 50% 45%, #000 12%, transparent 100%)',
        }}
      />

      {/* Frosted Pearl/Sage Glass Card (Light) · Glossy Obsidian/Emerald Card (Dark) */}
      <div
        className="relative z-10 w-full max-w-[292px] sm:max-w-[348px]"
        style={{ perspective: '1100px' }}
      >
        <div className={active ? 'animate-hero-card-float' : ''}>
          <div
            className="relative w-full aspect-[1.586/1] rounded-[20px] sm:rounded-[22px] p-5 sm:p-6 overflow-hidden border border-[#0F766E]/18 dark:border-white/18 bg-gradient-to-br from-white/96 via-[#EFF6F3]/95 to-[#DEEEE8]/92 dark:from-[#102E26]/96 dark:via-[#0A1916]/98 dark:to-[#0D5944]/88 backdrop-blur-xl shadow-[0_22px_48px_-18px_rgba(15,118,110,0.22),0_4px_14px_rgba(15,23,42,0.06)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.62),0_0_40px_rgba(20,184,138,0.18)] flex flex-col justify-between"
            style={{
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Dynamic light refraction tracking tilt */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none opacity-80 dark:opacity-100"
              style={{
                background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.65) 0%, rgba(15, 118, 110, 0.08) 38%, transparent 66%)`,
              }}
            />

            {/* Diagonal metallic sheen sweep */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 -left-1/3 w-2/3 pointer-events-none animate-hero-sheen"
              style={{
                background:
                  'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.12) 38%, rgba(255,255,255,0.62) 50%, rgba(15,118,110,0.12) 60%, transparent 100%)',
              }}
            />

            {/* Delicate refraction arcs */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 220"
              className="absolute inset-0 w-full h-full pointer-events-none text-[#0F766E]/18 dark:text-emerald-200/22"
              preserveAspectRatio="none"
            >
              <circle
                cx="305"
                cy="36"
                r="130"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <circle
                cx="305"
                cy="36"
                r="92"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
              />
            </svg>

            {/* Card Top Row */}
            <div className="relative flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#0F766E]/10 dark:bg-emerald-400/20 border border-[#0F766E]/20 dark:border-emerald-300/35 inline-flex items-center justify-center text-[#0F766E] dark:text-emerald-200">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6.5 2.5C6.5 1.94772 6.94772 1.5 7.5 1.5H8.5C9.05228 1.5 9.5 1.94772 9.5 2.5V6.5H13.5C14.0523 6.5 14.5 6.94772 14.5 7.5V8.5C14.5 9.05228 14.0523 9.5 13.5 9.5H9.5V13.5C9.5 14.0523 9.05228 14.5 8.5 14.5H7.5C6.94772 14.5 6.5 14.0523 6.5 13.5V9.5H2.5C1.94772 9.5 1.5 9.05228 1.5 8.5V7.5C1.5 6.94772 1.94772 6.5 2.5 6.5H6.5V2.5Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
                <div>
                  <p className="font-display font-semibold text-xs sm:text-[13px] tracking-wide text-[#0F172A] dark:text-white leading-none">
                    Таны эмнэлэг
                  </p>
                  <p className="text-[9px] tracking-[0.22em] text-[#0F766E] dark:text-emerald-200/75 mt-1 uppercase font-medium">
                    {slide.cardMeta?.memberLabel ?? 'CARE MEMBERSHIP'}
                  </p>
                </div>
              </div>

              <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.18em] text-[#0F766E]/90 dark:text-emerald-100/90 uppercase">
                {slide.badge ?? 'CARE PASS'}
              </span>
            </div>

            {/* Metallic Chip */}
            <div className="relative flex items-center justify-between">
              <div
                aria-hidden="true"
                className="w-9 h-7 sm:w-10 sm:h-7 rounded-md border border-amber-700/25 dark:border-amber-200/45 overflow-hidden relative shadow-inner"
                style={{
                  background:
                    'linear-gradient(135deg, #F5E6BE 0%, #D9B76C 48%, #9A7938 100%)',
                }}
              >
                <div className="absolute inset-x-0 top-1/2 h-px bg-amber-950/30" />
                <div className="absolute inset-y-0 left-1/3 w-px bg-amber-950/30" />
                <div className="absolute inset-y-0 right-1/3 w-px bg-amber-950/30" />
              </div>

              <p className="text-[11px] sm:text-xs font-medium tracking-[0.18em] text-[#334155] dark:text-white/75 tabular-nums">
                {slide.cardMeta?.cardNumber ?? '••••  ••••  ••••  2026'}
              </p>
            </div>

            {/* Card Bottom Row */}
            <div className="relative flex items-end justify-between text-[9px] sm:text-[10px] tracking-[0.14em] text-[#475569] dark:text-emerald-100/75 uppercase">
              <span>{slide.cardMeta?.locationLabel ?? 'УЛААНБААТАР · СБД'}</span>
              <span className="tabular-nums text-[#0F172A] dark:text-white/90 font-semibold">
                {slide.cardMeta?.validLabel ?? '09:00–17:00'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Caption */}
      <div className="relative z-10 mt-5 text-center max-w-md mx-auto space-y-1">
        <h2
          className="font-display font-semibold text-base sm:text-xl text-[var(--text-primary)] tracking-tight leading-snug"
          style={{ textWrap: 'balance' }}
        >
          {slide.title}
        </h2>
        <p className="text-[12px] sm:text-[13px] text-[var(--text-secondary)] leading-relaxed">
          {slide.subtitle}
        </p>
      </div>
    </div>
  );
}

function AmbientMotionSlide({
  slide,
  todayOpenCount,
}: {
  slide: HeroSlide;
  todayOpenCount: number;
}) {
  return (
    <div className="relative w-full h-full flex flex-col justify-end px-5 sm:px-8 pt-20 pb-16 sm:pb-18 overflow-hidden bg-[var(--bg-page)]">
      {/* Bright Airy Sage/Mint Mesh (Light) · Deep Obsidian/Emerald Studio (Dark) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(78%_68%_at_76%_24%,rgba(15,118,110,0.16)_0%,rgba(218,238,231,0.68)_42%,var(--bg-page)_86%)] dark:bg-[radial-gradient(75%_65%_at_72%_28%,rgba(20,184,138,0.24)_0%,rgba(11,125,93,0.14)_36%,var(--bg-page)_84%)]"
      />

      {/* Soft Bokeh Particles */}
      <div
        aria-hidden="true"
        className="absolute top-[16%] left-[10%] w-40 h-40 rounded-full bg-teal-300/32 dark:bg-emerald-400/18 blur-3xl animate-hero-bokeh pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-[24%] right-[12%] w-56 h-56 rounded-full bg-emerald-200/42 dark:bg-teal-300/14 blur-3xl animate-hero-bokeh pointer-events-none"
        style={{ animationDelay: '2.4s' }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[22%] left-[42%] w-44 h-44 rounded-full bg-teal-200/30 dark:bg-emerald-300/10 blur-3xl animate-hero-bokeh pointer-events-none"
        style={{ animationDelay: '4.8s' }}
      />

      {/* Depth-of-Field Clinical Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 320"
        className="absolute inset-x-0 bottom-[16%] w-[112%] -left-[6%] h-44 sm:h-52 animate-hero-wave pointer-events-none text-[#0F766E]/18 dark:text-emerald-300/28"
        preserveAspectRatio="none"
      >
        <path
          d="M0,190 C220,110 420,250 640,160 C860,70 1020,210 1200,150 L1200,320 L0,320 Z"
          fill="currentColor"
          opacity="0.28"
        />
        <path
          d="M0,220 C240,150 480,260 720,180 C940,110 1080,220 1200,185"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>

      {/* Delicate ECG / Pulse Line */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 120"
        className="absolute inset-x-0 top-[35%] w-full h-24 sm:h-28 pointer-events-none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ecgGlowLight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0F766E" stopOpacity="0" />
            <stop offset="28%" stopColor="#0F766E" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#059669" stopOpacity="0.9" />
            <stop offset="76%" stopColor="#0F766E" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0F766E" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ecgGlowDark" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14B88A" stopOpacity="0" />
            <stop offset="28%" stopColor="#34D399" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#A7F3D0" stopOpacity="0.95" />
            <stop offset="76%" stopColor="#14B88A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#14B88A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,66 L260,66 L290,66 L308,52 L326,78 L345,66 L410,66 L432,66 L448,18 L466,104 L484,48 L502,66 L580,66 L615,66 L632,54 L650,76 L668,66 L1000,66"
          fill="none"
          stroke="url(#ecgGlowLight)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-hero-ecg dark:hidden"
        />
        <path
          d="M0,66 L260,66 L290,66 L308,52 L326,78 L345,66 L410,66 L432,66 L448,18 L466,104 L484,48 L502,66 L580,66 L615,66 L632,54 L650,76 L668,66 L1000,66"
          fill="none"
          stroke="url(#ecgGlowDark)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="hidden dark:block animate-hero-ecg"
        />
      </svg>

      {/* Clean Editorial Overlay */}
      <div className="relative z-10 max-w-[1160px] mx-auto w-full space-y-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-medium text-[#0F766E] dark:text-emerald-300/95 tracking-wide">
          <span>{slide.eyebrow}</span>
          <span className="text-slate-900/20 dark:text-white/30" aria-hidden="true">
            ·
          </span>
          <span className="tabular-nums text-[#059669] dark:text-emerald-200/90 font-semibold">
            Өнөөдөр {todayOpenCount} сул цаг
          </span>
        </div>

        <h2
          className="font-display font-semibold text-[22px] sm:text-[28px] lg:text-[32px] text-[var(--text-primary)] tracking-tight leading-[1.22] max-w-xl"
          style={{ textWrap: 'balance' }}
        >
          {slide.title}
        </h2>
        <p className="text-[13px] sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-lg">
          {slide.subtitle}
        </p>
      </div>
    </div>
  );
}

function ProceduralClinicFallback() {
  return (
    <div className="relative w-full h-full bg-[var(--bg-page)] overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(68%_64%_at_35%_28%,rgba(15,118,110,0.16)_0%,rgba(222,238,232,0.55)_46%,var(--bg-page)_86%)] dark:bg-[radial-gradient(65%_65%_at_35%_30%,rgba(20,184,138,0.25)_0%,rgba(11,125,93,0.12)_45%,var(--bg-page)_85%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-45 dark:opacity-15 bg-[linear-gradient(rgba(15,118,110,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(15,118,110,0.1)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(167,243,208,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(167,243,208,0.22)_1px,transparent_1px)]"
        style={{ backgroundSize: '48px 48px' }}
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 rounded-full border border-[#0F766E]/15 dark:border-emerald-400/20"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-[#0F766E]/10 dark:border-emerald-400/10"
      />
    </div>
  );
}

function PhotoOrFallbackSlide({ slide }: { slide: HeroSlide }) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const showVideo = Boolean(slide.videoUrl) && !videoFailed;
  const showImage = !showVideo && Boolean(slide.imageUrl) && !imageFailed;
  const posClass = slide.objectPositionClass || 'object-top';
  const hasRealMedia = showVideo || showImage;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[var(--bg-page)]">
      {showVideo ? (
        <video
          src={slide.videoUrl}
          poster={slide.posterUrl || slide.imageUrl}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
          className={`w-full h-full object-cover ${posClass}`}
        />
      ) : showImage ? (
        <img
          src={slide.imageUrl}
          alt={slide.imageAlt || slide.title}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className={`w-full h-full object-cover ${posClass}`}
        />
      ) : (
        <ProceduralClinicFallback />
      )}

      {/* Adaptive Readability Scrim */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${
          hasRealMedia
            ? 'bg-gradient-to-t from-[#F6F8F7]/96 via-[#F6F8F7]/58 to-[#F6F8F7]/18 dark:from-[#090C10]/92 dark:via-[#090C10]/38 dark:to-[#090C10]/20'
            : 'bg-gradient-to-t from-[var(--bg-page)]/80 via-transparent to-transparent'
        }`}
      />

      <div className="absolute inset-x-0 bottom-0 z-10 px-5 sm:px-8 pb-16 sm:pb-18">
        <div className="max-w-[1160px] mx-auto space-y-1.5">
          <p className="text-[11px] sm:text-xs font-semibold text-[#0F766E] dark:text-emerald-300 tracking-wide">
            {slide.eyebrow}
          </p>
          <h2
            className="font-display font-semibold text-[21px] sm:text-[26px] lg:text-[30px] text-[var(--text-primary)] tracking-tight leading-snug max-w-xl"
            style={{ textWrap: 'balance' }}
          >
            {slide.title}
          </h2>
          <p className="text-[12px] sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-md">
            {slide.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

export function HeroMediaCarousel({
  slides,
  todayOpenCount,
  autoPlayMs = 6800,
}: HeroMediaCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const dragStartXRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  const count = slides.length;

  const goTo = useCallback(
    (next: number) => {
      if (count <= 1) return;
      setActiveIndex((next + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (isPaused || count <= 1) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setActiveIndex((prev) => (prev + 1) % count);
      }
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [isPaused, count, autoPlayMs]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX;
    isDraggingRef.current = true;
    setIsPaused(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      const rect = e.currentTarget.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width - 0.5;
      const normY = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({
        x: Math.max(-7, Math.min(7, -normY * 12)),
        y: Math.max(-9, Math.min(9, normX * 16)),
      });
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || dragStartXRef.current === null) {
      setIsPaused(false);
      return;
    }
    const deltaX = e.clientX - dragStartXRef.current;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) goTo(activeIndex + 1);
      else goTo(activeIndex - 1);
    }
    dragStartXRef.current = null;
    isDraggingRef.current = false;
    setIsPaused(false);
  };

  const handlePointerLeave = () => {
    dragStartXRef.current = null;
    isDraggingRef.current = false;
    setIsPaused(false);
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Эмнэлгийн онцлох мэдээлэл"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={handlePointerLeave}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') goTo(activeIndex + 1);
        if (e.key === 'ArrowLeft') goTo(activeIndex - 1);
      }}
      tabIndex={0}
      className="h-[52svh] min-h-[360px] max-h-[480px] w-full overflow-hidden rounded-none relative bg-[var(--bg-page)] select-none touch-pan-y focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E] dark:focus-visible:ring-emerald-400"
    >
      {/* Crossfade + Subtle Scale Slides */}
      {slides.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            style={SLIDE_TRANSITION_STYLE}
            className={`absolute inset-0 w-full h-full ${
              isActive
                ? 'opacity-100 scale-100 z-[2] pointer-events-auto'
                : 'opacity-0 scale-[1.04] z-[1] pointer-events-none'
            }`}
          >
            {slide.type === 'card-motion' && (
              <CardMotionSlide slide={slide} active={isActive} tilt={tilt} />
            )}
            {slide.type === 'ambient-motion' && (
              <AmbientMotionSlide
                slide={slide}
                todayOpenCount={todayOpenCount}
              />
            )}
            {slide.type === 'photo-or-fallback' && (
              <PhotoOrFallbackSlide slide={slide} />
            )}
          </div>
        );
      })}

      {/* Unified Top Gradient Scrim from CSS Variable */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: 'var(--hero-top-scrim)' }}
        className="absolute inset-x-0 top-0 h-28 pointer-events-none z-10"
      />

      {/* Unified Bottom Fade Melting Smoothly into var(--bg-page) */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: 'var(--hero-bottom-scrim)' }}
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none z-10"
      />

      {/* Minimal Pagination Dots */}
      {count > 1 && (
        <div
          role="tablist"
          aria-label="Слайд сонгох"
          className="absolute bottom-8 sm:bottom-9 inset-x-0 z-20 flex items-center justify-center gap-2 pointer-events-auto"
        >
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${idx + 1}-р слайд: ${slide.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  goTo(idx);
                }}
                className="py-2 px-0.5 flex items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] dark:focus-visible:ring-emerald-400 rounded-full"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive
                      ? 'w-6 bg-[#0F766E] dark:bg-emerald-400 shadow-[0_0_8px_rgba(15,118,110,0.35)] dark:shadow-[0_0_10px_rgba(52,211,153,0.65)]'
                      : 'w-1.5 bg-slate-900/20 hover:bg-slate-900/35 dark:bg-white/35 dark:hover:bg-white/60'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
