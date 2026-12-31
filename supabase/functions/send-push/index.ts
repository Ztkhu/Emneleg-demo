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
import webpush from 'npm:web-push@3.6.7';

const TABLE_NAME = 'emneleg_push_subscriptions';

interface PushRequestBody {
  title?: string;
  body?: string;
  url?: string;
  tag?: string;
  user_ref?: string | null;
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

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json', Allow: 'POST' },
    });
  }

  const pushApiSecret = Deno.env.get('PUSH_API_SECRET')?.trim();
  if (!pushApiSecret) {
    return new Response(
      JSON.stringify({ error: 'PUSH_API_SECRET is not configured.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const authHeader = req.headers.get('authorization') ?? '';
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const secretHeader = req.headers.get('x-push-secret')?.trim() ?? '';
  const providedSecret = bearerToken || secretHeader;

  if (!providedSecret || providedSecret !== pushApiSecret) {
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
      : 'tany-emneleg-push';
  const userRef =
    typeof body?.user_ref === 'string' && body.user_ref.trim()
      ? body.user_ref.trim().slice(0, 128)
      : null;

  if (!title || !message) {
    return new Response(
      JSON.stringify({ error: 'Both "title" and "body" are required.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  let query = supabase
    .from(TABLE_NAME)
    .select('endpoint, p256dh, auth, user_ref');

  if (userRef) {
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

  await Promise.allSettled(
    rows.map(async (row) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: row.endpoint,
            keys: { p256dh: row.p256dh, auth: row.auth },
          },
          payloadJson,
          { TTL: 60 * 60 }
        );
        sent += 1;
      } catch (err) {
        const statusCode = (err as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          expiredEndpoints.push(row.endpoint);
        } else {
          failed += 1;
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
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
});
