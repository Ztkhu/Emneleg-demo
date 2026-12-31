import { supabase } from './supabase';
import {
  isIOSDevice,
  isStandalonePWA,
  type BrowserNotificationState,
} from '../utils/notifications';

export const EMNELEG_PUSH_SUBSCRIPTIONS_TABLE = 'emneleg_push_subscriptions';

export const IOS_HOME_SCREEN_HINT =
  'iPhone дээр Share → Add to Home Screen хийж суулгасны дараа мэдэгдэл асаана уу';

export type PushSubscribeStatus =
  | 'subscribed'
  | 'ios-install-required'
  | 'denied'
  | 'dismissed'
  | 'unsupported'
  | 'missing-vapid-key'
  | 'error';

export interface SubscribeToPushResult {
  ok: boolean;
  status: PushSubscribeStatus;
  permission: BrowserNotificationState;
  message: string;
  endpoint?: string;
  tableMissing?: boolean;
}

export interface PushEnvironmentState {
  supportsServiceWorker: boolean;
  supportsPushManager: boolean;
  supportsNotification: boolean;
  isSupported: boolean;
  isIOS: boolean;
  isStandalone: boolean;
  isIOSInstallRequired: boolean;
  hasVapidKey: boolean;
  permission: BrowserNotificationState;
}

export interface SendPushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  user_ref?: string;
  endpoint?: string;
}

export interface SendWebPushResult {
  ok: boolean;
  status?: number;
  sent?: number;
  removed?: number;
  failed?: number;
  error?: string;
}

export function getVapidPublicKey(): string {
  const raw = import.meta.env.VITE_VAPID_PUBLIC_KEY;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function getPushEnvironmentState(): PushEnvironmentState {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      supportsServiceWorker: false,
      supportsPushManager: false,
      supportsNotification: false,
      isSupported: false,
      isIOS: false,
      isStandalone: false,
      isIOSInstallRequired: false,
      hasVapidKey: false,
      permission: 'unsupported',
    };
  }

  const supportsServiceWorker = 'serviceWorker' in navigator;
  const supportsPushManager = 'PushManager' in window;
  const supportsNotification = 'Notification' in window;
  const isIOS = isIOSDevice();
  const isStandalone = isStandalonePWA();
  const isIOSInstallRequired = isIOS && !isStandalone;
  const permission: BrowserNotificationState = supportsNotification
    ? Notification.permission
    : 'unsupported';

  return {
    supportsServiceWorker,
    supportsPushManager,
    supportsNotification,
    isSupported:
      supportsServiceWorker && supportsPushManager && supportsNotification,
    isIOS,
    isStandalone,
    isIOSInstallRequired,
    hasVapidKey: Boolean(getVapidPublicKey()),
    permission,
  };
}

export function urlBase64ToUint8Array(
  base64String: string
): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);

  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function arrayBufferToBase64Url(buffer: ArrayBuffer | null): string {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window
    .btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function normalizeUserRef(userIdOrPhone?: string | null): string | null {
  if (!userIdOrPhone || typeof userIdOrPhone !== 'string') return null;
  const trimmed = userIdOrPhone.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 128) : null;
}

function isMissingTableError(error: { code?: string; message?: string }): boolean {
  const code = error.code || '';
  const msg = (error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table')
  );
}

async function getReadyServiceWorkerRegistration(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration('/');
  if (!existing) {
    await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  }
  return navigator.serviceWorker.ready;
}

export async function getExistingPushSubscription(): Promise<PushSubscription | null> {
  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window)
  ) {
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration?.pushManager) {
      return null;
    }
    return await registration.pushManager.getSubscription();
  } catch {
    return null;
  }
}

async function upsertSubscriptionToSupabase(
  subscription: PushSubscription,
  userIdOrPhone?: string | null
): Promise<{ ok: boolean; tableMissing?: boolean; error?: string }> {
  const p256dh = arrayBufferToBase64Url(subscription.getKey('p256dh'));
  const auth = arrayBufferToBase64Url(subscription.getKey('auth'));
  if (!subscription.endpoint || !p256dh || !auth) {
    return {
      ok: false,
      error: 'Push захиалгын түлхүүр үүсгэж чадсангүй.',
    };
  }

  const row = {
    endpoint: subscription.endpoint,
    p256dh,
    auth,
    user_ref: normalizeUserRef(userIdOrPhone),
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from(EMNELEG_PUSH_SUBSCRIPTIONS_TABLE)
    .upsert(row, { onConflict: 'endpoint' });

  if (error) {
    if (isMissingTableError(error)) {
      return {
        ok: false,
        tableMissing: true,
        error: `Supabase дээр '${EMNELEG_PUSH_SUBSCRIPTIONS_TABLE}' хүснэгт үүсээгүй байна.`,
      };
    }
    return {
      ok: false,
      error: error.message,
    };
  }

  return { ok: true };
}

function requestNotificationPermissionFromGesture(): Promise<NotificationPermission> {
  if (Notification.permission !== 'default') {
    return Promise.resolve(Notification.permission);
  }

  return new Promise<NotificationPermission>((resolve) => {
    let settled = false;
    const finish = (value: NotificationPermission) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    try {
      const resultOrPromise = Notification.requestPermission((cbResult) => {
        if (cbResult) {
          finish(cbResult);
        }
      });

      if (resultOrPromise && typeof resultOrPromise.then === 'function') {
        resultOrPromise
          .then((res) => finish(res))
          .catch(() => finish(Notification.permission));
      } else {
        finish(Notification.permission);
      }
    } catch {
      finish(Notification.permission);
    }
  });
}

/**
 * Call ONLY directly inside a user click/tap handler so iOS Safari preserves the gesture.
 * Checks browser support, detects iOS non-standalone mode, requests permission,
 * creates a Web Push subscription with VITE_VAPID_PUBLIC_KEY, and upserts into Supabase.
 */
export async function subscribeToPush(
  userIdOrPhone?: string | null
): Promise<SubscribeToPushResult> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      ok: false,
      status: 'unsupported',
      permission: 'unsupported',
      message: 'Энэ орчин push мэдэгдэл дэмжихгүй байна.',
    };
  }

  const isIOS = isIOSDevice();
  const isStandalone = isStandalonePWA();

  // iOS Safari requires Home Screen PWA installation (iOS 16.4+) for Web Push
  if (isIOS && !isStandalone) {
    return {
      ok: false,
      status: 'ios-install-required',
      permission: 'Notification' in window ? Notification.permission : 'unsupported',
      message: IOS_HOME_SCREEN_HINT,
    };
  }

  if (
    !('serviceWorker' in navigator) ||
    !('PushManager' in window) ||
    !('Notification' in window)
  ) {
    return {
      ok: false,
      status: 'unsupported',
      permission: 'Notification' in window ? Notification.permission : 'unsupported',
      message: 'Энэ хөтөч дээр background push мэдэгдэл дэмжигдэхгүй байна.',
    };
  }

  // Trigger permission prompt synchronously inside the user gesture before any await
  const permission = await requestNotificationPermissionFromGesture();

  if (permission === 'denied') {
    return {
      ok: false,
      status: 'denied',
      permission: 'denied',
      message:
        'Мэдэгдэл хаалттай байна. Утасны Settings → Таны эмнэлэг → Notifications хэсгээс асаана уу.',
    };
  }

  if (permission !== 'granted') {
    return {
      ok: false,
      status: 'dismissed',
      permission,
      message: 'Мэдэгдлийн зөвшөөрөл баталгаажаагүй байна.',
    };
  }

  const vapidPublicKey = getVapidPublicKey();
  if (!vapidPublicKey) {
    return {
      ok: false,
      status: 'missing-vapid-key',
      permission: 'granted',
      message:
        'Зөвшөөрөл нээгдлээ. Апп хаалттай үед мэдэгдэл авахын тулд VITE_VAPID_PUBLIC_KEY тохируулна уу.',
    };
  }

  try {
    const registration = await getReadyServiceWorkerRegistration();
    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
    }

    const upsertRes = await upsertSubscriptionToSupabase(
      subscription,
      userIdOrPhone
    );

    if (!upsertRes.ok) {
      return {
        ok: false,
        status: 'error',
        permission: 'granted',
        endpoint: subscription.endpoint,
        tableMissing: upsertRes.tableMissing,
        message:
          upsertRes.error || 'Push мэдэгдлийн бүртгэл хадгалахад алдаа гарлаа.',
      };
    }

    return {
      ok: true,
      status: 'subscribed',
      permission: 'granted',
      endpoint: subscription.endpoint,
      message: 'Мэдэгдэл амжилттай идэвхжлээ! Апп хаалттай үед ч ирэх болно.',
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      status: 'error',
      permission: Notification.permission,
      message: detail || 'Push мэдэгдэл идэвхжүүлэхэд алдаа гарлаа.',
    };
  }
}

/**
 * Silently updates user_ref in Supabase if the user already granted permission
 * and has an active PushSubscription (e.g. after signing in).
 */
export async function syncExistingPushSubscription(
  userIdOrPhone?: string | null
): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return false;
  }

  const existing = await getExistingPushSubscription();
  if (!existing) {
    return false;
  }

  const res = await upsertSubscriptionToSupabase(existing, userIdOrPhone);
  return res.ok;
}

export async function unsubscribeFromPush(): Promise<boolean> {
  const existing = await getExistingPushSubscription();
  if (!existing) return true;

  try {
    const endpoint = existing.endpoint;
    await existing.unsubscribe();
    await supabase
      .from(EMNELEG_PUSH_SUBSCRIPTIONS_TABLE)
      .delete()
      .eq('endpoint', endpoint);
    return true;
  } catch {
    return false;
  }
}

/**
 * Calls the deployed push sender (`/api/send-push`).
 * For single-device self-tests, pass `endpoint` from the caller's own PushSubscription.
 * Broadcast/user_ref sends require server-side PUSH_API_SECRET authentication.
 */
export async function sendWebPushNotification(
  payload: SendPushPayload
): Promise<SendWebPushResult> {
  const endpointUrl =
    (typeof import.meta.env.VITE_PUSH_API_URL === 'string'
      ? import.meta.env.VITE_PUSH_API_URL.trim()
      : '') || '/api/send-push';

  try {
    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const json = (await res.json().catch(() => null)) as {
      sent?: number;
      removed?: number;
      failed?: number;
      error?: string;
      errors?: Array<{ statusCode?: number; message?: string }>;
    } | null;

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: json?.error || `HTTP ${res.status}`,
      };
    }

    const firstFailure = json?.errors?.[0];
    return {
      ok: (json?.sent ?? 0) > 0,
      status: res.status,
      sent: json?.sent ?? 0,
      removed: json?.removed ?? 0,
      failed: json?.failed ?? 0,
      error:
        (json?.sent ?? 0) === 0
          ? firstFailure
            ? `${firstFailure.statusCode ?? ''} ${firstFailure.message ?? ''}`.trim()
            : json?.error ||
              ((json?.removed ?? 0) > 0
                ? 'Push бүртгэл хуучирсан тул устгагдлаа. Мэдэгдэл дахин асаана уу.'
                : 'Илгээх идэвхтэй төхөөрөмж олдсонгүй.')
          : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Сүлжээний алдаа гарлаа.',
    };
  }
}
