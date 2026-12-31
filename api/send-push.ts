/**
 * Vercel Serverless Function: POST /api/send-push
 *
 * Generate VAPID keys once:
 *   npx web-push generate-vapid-keys
 *
 * Required Environment Variables (server-side only — never expose private key with VITE_):
 *   VAPID_PUBLIC_KEY
 *   VAPID_PRIVATE_KEY
 *   VAPID_SUBJECT            (e.g. "mailto:admin@yourclinic.mn")
 *   SUPABASE_URL             (or VITE_SUPABASE_URL)
 *   SUPABASE_SERVICE_ROLE_KEY
 *   PUSH_API_SECRET          (required for broadcast / user_ref sends)
 *
 * Security model:
 *   - Broadcast or `user_ref` sends require matching `Authorization: Bearer <PUSH_API_SECRET>`
 *     or `x-push-secret` header (constant-time check).
 *   - Single-device self-tests passing an exact `endpoint` URL from the caller's own
 *     PushSubscription are allowed without exposing PUSH_API_SECRET to browsers and only
 *     deliver to that single matching row in `emneleg_push_subscriptions`.
 */

import crypto from 'node:crypto';
import { sendNotification, setVapidDetails } from 'web-push';
import { createClient } from '@supabase/supabase-js';

const TABLE_NAME = 'emneleg_push_subscriptions';

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface PushRequestBody {
  title?: string;
  body?: string;
  url?: string;
  tag?: string;
  user_ref?: string | null;
  endpoint?: string | null;
}

interface StoredSubscription {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  user_ref: string | null;
}

function getHeader(
  headers: Record<string, string | string[] | undefined>,
  key: string
): string {
  const raw = headers[key] ?? headers[key.toLowerCase()];
  if (Array.isArray(raw)) return raw[0] ?? '';
  return raw ?? '';
}

function secretsMatch(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sanitizeRelativeUrl(rawUrl?: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '/';
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/';
  return trimmed.slice(0, 256);
}

function normalizeBase64Url(value: string): string {
  return value.trim().replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function isValidPushEndpoint(rawEndpoint: string): boolean {
  try {
    const parsed = new URL(rawEndpoint);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  let body: PushRequestBody | null = null;
  try {
    body = (
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    ) as PushRequestBody | null;
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }

  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const message = typeof body?.body === 'string' ? body.body.trim() : '';
  const url = sanitizeRelativeUrl(body?.url);
  const tag =
    typeof body?.tag === 'string' && body.tag.trim()
      ? body.tag.trim().slice(0, 64)
      : `tany-emneleg-${Date.now()}`;
  const userRef =
    typeof body?.user_ref === 'string' && body.user_ref.trim()
      ? body.user_ref.trim().slice(0, 128)
      : null;
  const targetEndpoint =
    typeof body?.endpoint === 'string' && body.endpoint.trim()
      ? body.endpoint.trim()
      : null;

  if (!title || !message) {
    return res.status(400).json({
      error: 'Both "title" and "body" are required.',
    });
  }

  const pushApiSecret = process.env.PUSH_API_SECRET?.trim() ?? '';
  const authHeader = getHeader(req.headers, 'authorization');
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const secretHeader = getHeader(req.headers, 'x-push-secret').trim();
  const providedSecret = bearerToken || secretHeader;
  const isSecretAuthorized =
    Boolean(pushApiSecret) && secretsMatch(providedSecret, pushApiSecret);

  const isSingleDeviceSelfTest =
    Boolean(targetEndpoint) && isValidPushEndpoint(targetEndpoint!);

  // Broadcast / user_ref delivery always requires PUSH_API_SECRET.
  // A caller may only omit the secret when targeting its own single HTTPS push endpoint.
  if (!isSecretAuthorized && !isSingleDeviceSelfTest) {
    if (!pushApiSecret) {
      return res.status(503).json({
        error:
          'PUSH_API_SECRET is not configured on the server (required for broadcast/user_ref sends).',
      });
    }
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const vapidPublicKey =
    process.env.VAPID_PUBLIC_KEY?.trim() ||
    process.env.VITE_VAPID_PUBLIC_KEY?.trim();
  const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const vapidSubject =
    process.env.VAPID_SUBJECT?.trim() || 'mailto:admin@example.com';
  const supabaseUrl =
    process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!vapidPublicKey || !vapidPrivateKey || !supabaseUrl || !serviceRoleKey) {
    return res.status(500).json({
      error:
        'Missing required environment variables (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).',
    });
  }

  setVapidDetails(
    vapidSubject,
    normalizeBase64Url(vapidPublicKey),
    normalizeBase64Url(vapidPrivateKey)
  );

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  let query = supabase
    .from(TABLE_NAME)
    .select('id, endpoint, p256dh, auth, user_ref');

  if (targetEndpoint) {
    query = query.eq('endpoint', targetEndpoint);
  } else if (userRef) {
    query = query.eq('user_ref', userRef);
  }

  const { data: subscriptions, error: fetchError } = await query;
  if (fetchError) {
    return res.status(500).json({ error: fetchError.message });
  }

  const rows = (subscriptions ?? []) as StoredSubscription[];
  if (rows.length === 0) {
    return res.status(200).json({ sent: 0, removed: 0, failed: 0 });
  }

  const payloadJson = JSON.stringify({
    title: title.slice(0, 120),
    body: message.slice(0, 400),
    url,
    tag,
  });

  let sent = 0;
  let failed = 0;
  const expiredEndpoints: string[] = [];
  const errors: Array<{ statusCode?: number; message: string }> = [];

  await Promise.allSettled(
    rows.map(async (row) => {
      try {
        await sendNotification(
          {
            endpoint: row.endpoint,
            keys: {
              p256dh: normalizeBase64Url(row.p256dh),
              auth: normalizeBase64Url(row.auth),
            },
          },
          payloadJson,
          { TTL: 60 * 60, urgency: 'high' }
        );
        sent += 1;
      } catch (err) {
        const pushErr = err as { statusCode?: number; body?: string; message?: string };
        const statusCode = pushErr.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          expiredEndpoints.push(row.endpoint);
        } else {
          failed += 1;
          errors.push({
            statusCode,
            message: (pushErr.body || pushErr.message || 'Push send failed').slice(0, 180),
          });
        }
      }
    })
  );

  if (expiredEndpoints.length > 0) {
    await supabase
      .from(TABLE_NAME)
      .delete()
      .in('endpoint', expiredEndpoints);
  }

  return res.status(200).json({
    sent,
    removed: expiredEndpoints.length,
    failed,
    ...(errors.length > 0 ? { errors } : {}),
  });
}
