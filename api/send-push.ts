/**
 * Vercel Serverless Function Template: POST /api/send-push
 *
 * Required dependencies in your Vercel deployment:
 *   npm install web-push @supabase/supabase-js
 *   npm install -D @types/web-push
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
 *   PUSH_API_SECRET          (shared secret header required from callers)
 *
 * Supabase SQL Migration:
 *   create table if not exists public.emneleg_push_subscriptions (
 *     id uuid primary key default gen_random_uuid(),
 *     endpoint text unique not null,
 *     p256dh text not null,
 *     auth text not null,
 *     user_ref text,
 *     created_at timestamptz not null default now(),
 *     updated_at timestamptz not null default now()
 *   );
 *
 *   create index if not exists idx_emneleg_push_subs_user_ref
 *     on public.emneleg_push_subscriptions (user_ref);
 *
 *   alter table public.emneleg_push_subscriptions enable row level security;
 *
 *   -- Allow clients to register/update their own subscription endpoint
 *   create policy "Allow anon upsert push subscriptions"
 *     on public.emneleg_push_subscriptions
 *     for insert
 *     with check (true);
 *
 *   create policy "Allow anon update push subscriptions"
 *     on public.emneleg_push_subscriptions
 *     for update
 *     using (true)
 *     with check (true);
 *
 *   -- Reading & deleting all subscriptions should stay server-only via service_role key
 */

import webpush from 'web-push';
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

function sanitizeRelativeUrl(rawUrl?: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '/';
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/';
  return trimmed.slice(0, 256);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const pushApiSecret = process.env.PUSH_API_SECRET?.trim();
  if (!pushApiSecret) {
    return res.status(503).json({
      error: 'PUSH_API_SECRET is not configured on the server.',
    });
  }

  const authHeader = getHeader(req.headers, 'authorization');
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const secretHeader = getHeader(req.headers, 'x-push-secret').trim();
  const providedSecret = bearerToken || secretHeader;

  if (!providedSecret || providedSecret !== pushApiSecret) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const vapidPublicKey = process.env.VAPID_PUBLIC_KEY?.trim();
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
      : 'tany-emneleg-push';
  const userRef =
    typeof body?.user_ref === 'string' && body.user_ref.trim()
      ? body.user_ref.trim().slice(0, 128)
      : null;

  if (!title || !message) {
    return res.status(400).json({
      error: 'Both "title" and "body" are required.',
    });
  }

  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  let query = supabase
    .from(TABLE_NAME)
    .select('id, endpoint, p256dh, auth, user_ref');

  if (userRef) {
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

  await Promise.allSettled(
    rows.map(async (row) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: row.endpoint,
            keys: {
              p256dh: row.p256dh,
              auth: row.auth,
            },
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

  return res.status(200).json({
    sent,
    removed: expiredEndpoints.length,
    failed,
  });
}
