import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';

export const GRACEFUL_EASE = [0.16, 1, 0.3, 1] as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12,
} as const;

interface AnimatedNumberProps {
  value: number;
  durationMs?: number;
  format?: (val: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  durationMs = 1550,
  format,
  className = '',
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const [displayValue, setDisplayValue] = useState<number>(0);
  const previousValueRef = useRef<number>(0);
  const hasAnimatedInitialRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isInView) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayValue(value);
      previousValueRef.current = value;
      hasAnimatedInitialRef.current = true;
      return;
    }

    const startVal = hasAnimatedInitialRef.current
      ? previousValueRef.current
      : 0;
    const endVal = value;
    hasAnimatedInitialRef.current = true;

    if (startVal === endVal) {
      setDisplayValue(endVal);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth deceleration closely matching cubic-bezier(0.16, 1, 0.3, 1)
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const current = startVal + (endVal - startVal) * eased;
      setDisplayValue(Math.round(current));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(endVal);
        previousValueRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      previousValueRef.current = endVal;
    };
  }, [value, durationMs, isInView]);

  const rendered = format ? format(displayValue) : String(displayValue);

  return (
    <span ref={ref} className={className}>
      {rendered}
    </span>
  );
}

interface GlideInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  yOffset?: number;
  scaleFrom?: number;
  trigger?: 'mount' | 'scroll';
}

export function GlideIn({
  children,
  className = '',
  delay = 0,
  duration = 1.1,
  yOffset = 32,
  scaleFrom = 1,
  trigger = 'scroll',
}: GlideInProps) {
  const initialState = {
    opacity: 0,
    y: yOffset,
    scale: scaleFrom,
  };

  const targetState = {
    opacity: 1,
    y: 0,
    scale: 1,
  };

  if (trigger === 'mount') {
    return (
      <motion.div
        initial={initialState}
        animate={targetState}
        transition={{
          duration,
          delay,
          ease: GRACEFUL_EASE,
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initialState}
      whileInView={targetState}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration,
        delay,
        ease: GRACEFUL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerWaveProps {
  children: ReactNode;
  className?: string;
  staggerMs?: number;
  delayChildren?: number;
  trigger?: 'mount' | 'scroll';
}

export function StaggerWave({
  children,
  className = '',
  staggerMs = 170,
  delayChildren = 0.08,
  trigger = 'scroll',
}: StaggerWaveProps) {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerMs / 1000,
        delayChildren,
      },
    },
  };

  if (trigger === 'mount') {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerWaveItemProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  yOffset?: number;
  scaleFrom?: number;
}

export function StaggerWaveItem({
  children,
  className = '',
  duration = 1.05,
  yOffset = 32,
  scaleFrom = 0.96,
}: StaggerWaveItemProps) {
  return (
    <motion.div
      variants={{
        hidden: {
          opacity: 0,
          y: yOffset,
          scale: scaleFrom,
        },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration,
            ease: GRACEFUL_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
