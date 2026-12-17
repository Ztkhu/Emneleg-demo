import { Promotion } from '../types';

export type BrowserNotificationState =
  | NotificationPermission
  | 'unsupported';

export interface NotificationEnvironment {
  supportsNotification: boolean;
  supportsServiceWorker: boolean;
  isSupported: boolean;
  isStandalone: boolean;
  isIOS: boolean;
  permission: BrowserNotificationState;
}

const PROMPT_DISMISS_STORAGE_KEY = 'tany_emneleg_notif_prompt_dismissed_until_v1';
const DISMISS_DURATION_MS = 24 * 60 * 60 * 1000;

type SwNotificationOptions = NotificationOptions & {
  vibrate?: number[];
};

export function isStandalonePWA(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function isIOSDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent;
  return (
    /iphone|ipad|ipod/i.test(ua) ||
    (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  );
}

export function getNotificationEnvironment(): NotificationEnvironment {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      supportsNotification: false,
      supportsServiceWorker: false,
      isSupported: false,
      isStandalone: false,
      isIOS: false,
      permission: 'unsupported',
    };
  }

  const supportsNotification = 'Notification' in window;
  const supportsServiceWorker = 'serviceWorker' in navigator;
  const isStandalone = isStandalonePWA();
  const isIOS = isIOSDevice();
  const permission: BrowserNotificationState = supportsNotification
    ? Notification.permission
    : 'unsupported';

  return {
    supportsNotification,
    supportsServiceWorker,
    isSupported: supportsNotification && supportsServiceWorker,
    isStandalone,
    isIOS,
    permission,
  };
}

export function isNotificationPromptDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(PROMPT_DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const dismissedUntil = Number(raw);
    if (!Number.isFinite(dismissedUntil)) return false;
    if (Date.now() < dismissedUntil) {
      return true;
    }
    localStorage.removeItem(PROMPT_DISMISS_STORAGE_KEY);
    return false;
  } catch {
    return false;
  }
}

export function dismissNotificationPromptFor24h(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      PROMPT_DISMISS_STORAGE_KEY,
      String(Date.now() + DISMISS_DURATION_MS)
    );
  } catch {
    // Ignore localStorage quota/privacy errors
  }
}

export function getBrowserNotificationPermission(): BrowserNotificationState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function playNotificationChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playNote = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);

      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.09, now + startOffset + 0.03);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    // Gentle two-note emerald clinic chime (C5 -> G5)
    playNote(523.25, 0, 0.24);
    playNote(783.99, 0.14, 0.38);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore autoplay-blocked AudioContext errors before user gesture
  }
}

export async function showBrowserPromoNotification(
  promo: Pick<Promotion, 'id' | 'title' | 'type' | 'message' | 'promoCode'>
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const bodyParts = [promo.message];
  if (promo.promoCode) {
    bodyParts.push(`Код: ${promo.promoCode}`);
  }
  const title = `Таны эмнэлэг · ${promo.title}`;
  const options: SwNotificationOptions = {
    body: bodyParts.join(' · '),
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    tag: `clinic-promo-${promo.id}`,
  };

  if ('serviceWorker' in navigator) {
    try {
      const existingReg = await navigator.serviceWorker.getRegistration();
      const reg =
        existingReg ??
        (await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<null>((resolve) =>
            window.setTimeout(() => resolve(null), 600)
          ),
        ]));
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
    } catch {
      // Fallback to standard Notification constructor below
    }
  }

  try {
    new Notification(title, {
      body: options.body,
      icon: '/icon-192.png',
      tag: options.tag,
    });
    return true;
  } catch {
    return false;
  }
}

export async function showBrowserBookingConfirmationNotification(input: {
  id: string;
  kind?: 'confirmed' | 'cancelled';
  bookingCode: string;
  doctorName: string;
  date: string;
  time: string;
  message?: string;
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const isCancelled = input.kind === 'cancelled';
  const title = isCancelled
    ? `Захиалга цуцлагдлаа · Таны эмнэлэг`
    : `Захиалга баталгаажлаа! · Таны эмнэлэг`;
  const body =
    input.message ||
    (isCancelled
      ? `Таны ${input.bookingCode} дугаартай ${input.date} ${input.time} цагийн үзлэг (${input.doctorName}) цуцлагдлаа.`
      : `Таны ${input.bookingCode} дугаартай ${input.date} ${input.time} цагийн үзлэг (${input.doctorName}) баталгаажлаа.`);

  const options: SwNotificationOptions = {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    tag: `clinic-booking-${isCancelled ? 'cancel' : 'confirm'}-${input.bookingCode}-${input.id}`,
  };

  if ('serviceWorker' in navigator) {
    try {
      const existingReg = await navigator.serviceWorker.getRegistration();
      const reg =
        existingReg ??
        (await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<null>((resolve) =>
            window.setTimeout(() => resolve(null), 600)
          ),
        ]));
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
    } catch {
      // Fallback to standard Notification constructor below
    }
  }

  try {
    new Notification(title, {
      body: options.body,
      icon: '/icon-192.png',
      tag: options.tag,
    });
    return true;
  } catch {
    return false;
  }
}

export function formatShortPromoDate(isoOrYmd: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrYmd)) {
    return isoOrYmd.replace(/-/g, '.');
  }
  const d = new Date(isoOrYmd);
  if (Number.isNaN(d.getTime())) return isoOrYmd;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}.${mm}.${dd}`;
}
