/**
 * Supabase Edge Function Template: send-push
 *
 * Deploy with:
 *   supabase functions deploy send-push
 *
 * Required Supabase Secrets:
 *   supabase secrets set \
 *     VAPID_PUBLIC_KEY="..." \
 *     VAPID_PRIVATE_KEY="..." \
 *     VAPID_SUBJECT="mailto:admin@yourclinic.mn" \
 *     PUSH_API_SECRET="your-random-secret"
 *
 * (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically inside Supabase Edge Functions.)
 */

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { sendNotification, setVapidDetails } from 'npm:web-push@3.6.7';

const TABLE_NAME = 'emneleg_push_subscriptions';

interface PushRequestBody {
  title?: string;
  body?: string;
  url?: string;
  tag?: string;
  user_ref?: string | null;
  endpoint?: string | null;
}

interface StoredSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
  user_ref: string | null;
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
    return new URL(rawEndpoint).protocol === 'https:';
  } catch {
    return false;
  }
}

function secretsMatch(provided: string, expected: string): boolean {
  if (!provided || !expected || provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < provided.length; i += 1) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json', Allow: 'POST' },
    });
  }

  let body: PushRequestBody;
  try {
    body = (await req.json()) as PushRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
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
    return new Response(
      JSON.stringify({ error: 'Both "title" and "body" are required.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const pushApiSecret = Deno.env.get('PUSH_API_SECRET')?.trim() ?? '';
  const authHeader = req.headers.get('authorization') ?? '';
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const secretHeader = req.headers.get('x-push-secret')?.trim() ?? '';
  const providedSecret = bearerToken || secretHeader;
  const isSecretAuthorized =
    Boolean(pushApiSecret) && secretsMatch(providedSecret, pushApiSecret);
  const isSingleDeviceSelfTest =
    Boolean(targetEndpoint) && isValidPushEndpoint(targetEndpoint!);

  if (!isSecretAuthorized && !isSingleDeviceSelfTest) {
    if (!pushApiSecret) {
      return new Response(
        JSON.stringify({
          error:
            'PUSH_API_SECRET is not configured (required for broadcast/user_ref sends).',
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')?.trim();
  const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')?.trim();
  const vapidSubject =
    Deno.env.get('VAPID_SUBJECT')?.trim() || 'mailto:admin@example.com';
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!vapidPublicKey || !vapidPrivateKey || !supabaseUrl || !serviceRoleKey) {
    return new Response(
      JSON.stringify({ error: 'Missing required server secrets.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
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
    .select('endpoint, p256dh, auth, user_ref');

  if (targetEndpoint) {
    query = query.eq('endpoint', targetEndpoint);
  } else if (userRef) {
    query = query.eq('user_ref', userRef);
  }

  const { data: subscriptions, error: fetchError } = await query;
  if (fetchError) {
    return new Response(JSON.stringify({ error: fetchError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const rows = (subscriptions ?? []) as StoredSubscription[];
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

  return new Response(
    JSON.stringify({
      sent,
      removed: expiredEndpoints.length,
      failed,
      ...(errors.length > 0 ? { errors } : {}),
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
});
