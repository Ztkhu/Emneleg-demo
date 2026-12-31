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

export type PushSubscribeStep =
  | 'support'
  | 'permission'
  | 'vapid'
  | 'service-worker'
  | 'push-subscribe'
  | 'supabase';

export interface SubscribeToPushResult {
  ok: boolean;
  status: PushSubscribeStatus;
  permission: BrowserNotificationState;
  message: string;
  step?: PushSubscribeStep;
  errorCode?: string;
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
  if (typeof raw !== 'string') return '';
  // Strip accidental wrapping quotes, whitespace, or line breaks pasted into env panels
  return raw.trim().replace(/^['"]+|['"]+$/g, '').replace(/\s+/g, '');
}

export function validateVapidPublicKey(key: string): {
  valid: boolean;
  bytes?: Uint8Array<ArrayBuffer>;
  reason?: string;
} {
  if (!key) {
    return {
      valid: false,
      reason: 'VITE_VAPID_PUBLIC_KEY тохируулаагүй байна.',
    };
  }

  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = urlBase64ToUint8Array(key);
  } catch {
    return {
      valid: false,
      reason:
        'VITE_VAPID_PUBLIC_KEY нь зөв base64url формат биш байна (давхар хашилт, илүү тэмдэгт эсвэл зай орсон байж магадгүй).',
    };
  }

  if (bytes.byteLength === 32) {
    return {
      valid: false,
      reason:
        'VITE_VAPID_PUBLIC_KEY дээр public key (65 byte) биш private key (32 byte) орсон байна.',
    };
  }

  if (bytes.byteLength !== 65 || bytes[0] !== 0x04) {
    return {
      valid: false,
      reason: `VITE_VAPID_PUBLIC_KEY буруу байна (хүлээгдсэн: 65 byte, 0x04-ээр эхлэх; олдсон: ${bytes.byteLength} byte). npx web-push generate-vapid-keys командын Public Key-г хуулж тавина уу.`,
    };
  }

  return { valid: true, bytes };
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
  const cleaned = base64String.trim().replace(/^['"]+|['"]+$/g, '').replace(/\s+/g, '');
  const padding = '='.repeat((4 - (cleaned.length % 4)) % 4);
  const base64 = (cleaned + padding)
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

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(`${label} (${Math.round(ms / 1000)}с хугацаа хэтэрлээ)`));
    }, ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function waitForWorkerActivation(worker: ServiceWorker): Promise<void> {
  if (worker.state === 'activated') {
    return Promise.resolve();
  }
  return new Promise<void>((resolve, reject) => {
    const onStateChange = () => {
      if (worker.state === 'activated') {
        worker.removeEventListener('statechange', onStateChange);
        resolve();
      } else if (worker.state === 'redundant') {
        worker.removeEventListener('statechange', onStateChange);
        reject(new Error('Service worker redundant төлөвт орлоо.'));
      }
    };
    worker.addEventListener('statechange', onStateChange);
  });
}

async function getReadyServiceWorkerRegistration(): Promise<ServiceWorkerRegistration> {
  let reg = await navigator.serviceWorker.getRegistration('/');
  if (!reg) {
    reg = await navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none',
    });
  }

  const pendingWorker = reg.installing || reg.waiting;
  if (!reg.active && pendingWorker) {
    await withTimeout(
      waitForWorkerActivation(pendingWorker),
      8000,
      'Service worker идэвхжихийг хүлээж чадсангүй'
    );
  }

  const readyReg = await withTimeout(
    navigator.serviceWorker.ready,
    8000,
    'Service worker бэлэн болж чадсангүй'
  );

  if (!readyReg.active) {
    throw new Error('Service worker active төлөвт байхгүй байна.');
  }
  if (!readyReg.pushManager) {
    throw new Error('Энэ Service worker дээр PushManager байхгүй байна.');
  }

  return readyReg;
}

function diagnosePushSubscribeError(
  err: unknown,
  ctx: { isIOS: boolean; isStandalone: boolean }
): { errorCode: string; message: string } {
  const errName =
    err && typeof err === 'object' && 'name' in err
      ? String((err as { name?: unknown }).name || 'Error')
      : 'Error';
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();
  const errorCode = errName;

  if (lower.includes('internal service error')) {
    const hint = ctx.isIOS
      ? 'iPhone/Safari push сервис (APNs) татгалзлаа. Шалтгаанууд:\n1) VPN/Private Relay эсвэл сүлжээ web.push.apple.com хаягийг хаасан байж болно.\n2) Апп-ын VITE_VAPID_PUBLIC_KEY эсвэл iOS Home Screen хуучин кэштэй зөрсөн байж болно — апп-аа устгаад дахин Home Screen дээр нэмээд үзнэ үү.\n3) iOS Simulator дээр бодит push ажиллахгүй (бодит iPhone шаардлагатай).'
      : 'Хөтчийн push сервис (FCM/Mozilla/APNs) дотоод алдаа буцаалаа. Шалтгаанууд:\n1) Brave бол Settings → Privacy → "Use Google services for push messaging"-ийг асаана уу.\n2) VPN/Firewall/AdGuard нь fcm.googleapis.com хаягийг хаасан байж болно.\n3) Хөтчийн Site data/Service worker-ийг цэвэрлээд дахин нээнэ үү.';
    return {
      errorCode,
      message: `[pushManager.subscribe · ${errName}] ${rawMessage}\n${hint}`,
    };
  }

  if (lower.includes('push service error')) {
    return {
      errorCode,
      message: `[pushManager.subscribe · ${errName}] ${rawMessage}\nХөтчийн push сервисэд холбогдож чадсангүй. VPN/firewall, Brave Google Push тохиргоо, эсвэл Incognito горим эсэхийг шалгаад энгийн цонхоор дахин оролдоно уу.`,
    };
  }

  if (errName === 'NotAllowedError') {
    return {
      errorCode,
      message: `[pushManager.subscribe · NotAllowedError] Мэдэгдлийн зөвшөөрөл хөтөч эсвэл төхөөрөмжийн тохиргооноос хаагдсан байна. (${rawMessage})`,
    };
  }

  if (
    errName === 'InvalidAccessError' ||
    errName === 'InvalidStateError' ||
    lower.includes('applicationserverkey')
  ) {
    return {
      errorCode,
      message: `[pushManager.subscribe · ${errName}] VAPID түлхүүр эсвэл өмнөх subscription зөрсөн байна. Сайтын өгөгдөл/SW цэвэрлээд дахин оролдоно уу. (${rawMessage})`,
    };
  }

  if (lower.includes('storage error')) {
    return {
      errorCode,
      message: `[pushManager.subscribe · ${errName}] Хөтчийн санах ой дүүрсэн эсвэл Incognito горимд push хадгалах боломжгүй байна. (${rawMessage})`,
    };
  }

  return {
    errorCode,
    message: `[pushManager.subscribe · ${errName}] ${rawMessage}`,
  };
}

function keysRoughlyMatch(
  existingKey: ArrayBuffer | null,
  expectedBytes: Uint8Array
): boolean {
  if (!existingKey) return true;
  const existing = new Uint8Array(existingKey);
  if (existing.byteLength !== expectedBytes.byteLength) return false;
  for (let i = 0; i < existing.byteLength; i += 1) {
    if (existing[i] !== expectedBytes[i]) return false;
  }
  return true;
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
): Promise<{ ok: boolean; tableMissing?: boolean; error?: string; errorCode?: string }> {
  const p256dh = arrayBufferToBase64Url(subscription.getKey('p256dh'));
  const auth = arrayBufferToBase64Url(subscription.getKey('auth'));
  if (!subscription.endpoint || !p256dh || !auth) {
    return {
      ok: false,
      errorCode: 'MISSING_KEYS',
      error: '[supabase] Push захиалгын p256dh/auth түлхүүр хоосон байна.',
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
        errorCode: error.code || 'TABLE_MISSING',
        error: `[supabase · ${error.code || 'TABLE_MISSING'}] '${EMNELEG_PUSH_SUBSCRIPTIONS_TABLE}' хүснэгт үүсээгүй байна.`,
      };
    }
    if (error.code === '42501') {
      return {
        ok: false,
        errorCode: error.code,
        error: `[supabase · 42501 RLS] '${EMNELEG_PUSH_SUBSCRIPTIONS_TABLE}' дээр INSERT/UPDATE policy дутуу байна. (${error.message})`,
      };
    }
    return {
      ok: false,
      errorCode: error.code || 'SUPABASE_ERROR',
      error: `[supabase · ${error.code || 'ERROR'}] ${error.message}`,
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
 * validates VITE_VAPID_PUBLIC_KEY, ensures SW activation, subscribes (with stale-key retry),
 * and upserts into Supabase with step-specific diagnostics on failure.
 */
export async function subscribeToPush(
  userIdOrPhone?: string | null
): Promise<SubscribeToPushResult> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      ok: false,
      status: 'unsupported',
      step: 'support',
      permission: 'unsupported',
      message: '[support] Энэ орчин push мэдэгдэл дэмжихгүй байна.',
    };
  }

  const isIOS = isIOSDevice();
  const isStandalone = isStandalonePWA();

  // iOS Safari requires Home Screen PWA installation (iOS 16.4+) for Web Push
  if (isIOS && !isStandalone) {
    return {
      ok: false,
      status: 'ios-install-required',
      step: 'support',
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
      step: 'support',
      permission: 'Notification' in window ? Notification.permission : 'unsupported',
      message:
        '[support] Энэ хөтөч дээр background push мэдэгдэл дэмжигдэхгүй байна (serviceWorker / PushManager / Notification дутуу).',
    };
  }

  // Trigger permission prompt synchronously inside the user gesture before any await
  const permission = await requestNotificationPermissionFromGesture();

  if (permission === 'denied') {
    return {
      ok: false,
      status: 'denied',
      step: 'permission',
      permission: 'denied',
      message:
        'Мэдэгдэл хаалттай байна. Утасны Settings → Таны эмнэлэг → Notifications хэсгээс асаана уу.',
    };
  }

  if (permission !== 'granted') {
    return {
      ok: false,
      status: 'dismissed',
      step: 'permission',
      permission,
      message: 'Мэдэгдлийн зөвшөөрөл баталгаажаагүй байна.',
    };
  }

  const vapidPublicKey = getVapidPublicKey();
  if (!vapidPublicKey) {
    return {
      ok: false,
      status: 'missing-vapid-key',
      step: 'vapid',
      permission: 'granted',
      message:
        'Зөвшөөрөл нээгдлээ. Апп хаалттай үед мэдэгдэл авахын тулд VITE_VAPID_PUBLIC_KEY тохируулна уу.',
    };
  }

  const vapidCheck = validateVapidPublicKey(vapidPublicKey);
  if (!vapidCheck.valid || !vapidCheck.bytes) {
    return {
      ok: false,
      status: 'error',
      step: 'vapid',
      errorCode: 'INVALID_VAPID_KEY',
      permission: 'granted',
      message: `[vapid] ${vapidCheck.reason}`,
    };
  }

  // Step 1: Ensure /sw.js is registered and activated
  let registration: ServiceWorkerRegistration;
  try {
    registration = await getReadyServiceWorkerRegistration();
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      status: 'error',
      step: 'service-worker',
      errorCode:
        err && typeof err === 'object' && 'name' in err
          ? String((err as { name?: unknown }).name || 'SW_ERROR')
          : 'SW_ERROR',
      permission: Notification.permission,
      message: `[service-worker] ${raw}\nХуудсаа дахин ачаалаад эсвэл /sw.js нээгдэж байгаа эсэхийг шалгана уу.`,
    };
  }

  // Step 2: Check existing subscription / subscribe with one stale-subscription recovery retry
  let subscription: PushSubscription;
  try {
    const existing = await registration.pushManager.getSubscription();
    if (
      existing &&
      !keysRoughlyMatch(existing.options?.applicationServerKey ?? null, vapidCheck.bytes)
    ) {
      await existing.unsubscribe().catch(() => undefined);
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidCheck.bytes,
      });
    } else if (existing) {
      subscription = existing;
    } else {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidCheck.bytes,
      });
    }
  } catch (firstErr) {
    // Recovery: clear any corrupted/stale subscription and retry once
    try {
      const stale = await registration.pushManager.getSubscription().catch(() => null);
      if (stale) {
        await stale.unsubscribe().catch(() => undefined);
      }
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidCheck.bytes,
      });
    } catch (retryErr) {
      const diag = diagnosePushSubscribeError(retryErr ?? firstErr, {
        isIOS,
        isStandalone,
      });
      return {
        ok: false,
        status: 'error',
        step: 'push-subscribe',
        errorCode: diag.errorCode,
        permission: Notification.permission,
        message: diag.message,
      };
    }
  }

  // Step 3: Save subscription in Supabase
  const upsertRes = await upsertSubscriptionToSupabase(
    subscription,
    userIdOrPhone
  );

  if (!upsertRes.ok) {
    return {
      ok: false,
      status: 'error',
      step: 'supabase',
      errorCode: upsertRes.errorCode,
      permission: 'granted',
      endpoint: subscription.endpoint,
      tableMissing: upsertRes.tableMissing,
      message:
        upsertRes.error ||
        '[supabase] Push мэдэгдлийн бүртгэл хадгалахад алдаа гарлаа.',
    };
  }

  return {
    ok: true,
    status: 'subscribed',
    permission: 'granted',
    endpoint: subscription.endpoint,
    message: 'Мэдэгдэл амжилттай идэвхжлээ! Апп хаалттай үед ч ирэх болно.',
  };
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
