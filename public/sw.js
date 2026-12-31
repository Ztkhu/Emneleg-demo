/* eslint-disable no-restricted-globals */

const CACHE_NAME = 'tany-emneleg-static-v1';
const DEFAULT_ICON = '/icon-192.png';
const DEFAULT_BADGE = '/icon-192.png';
const DEFAULT_TITLE = 'Таны эмнэлэг';
const DEFAULT_BODY = 'Танд шинэ мэдэгдэл ирлээ.';

// Workbox injectManifest precache list (injected once by vite-plugin-pwa during build)
const rawManifest = self.__WB_MANIFEST;
const precacheEntries = Array.isArray(rawManifest) ? rawManifest : [];

function sanitizeTargetUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '/';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '/';
  try {
    const resolved = new URL(trimmed, self.location.origin);
    if (resolved.origin !== self.location.origin) {
      return '/';
    }
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return trimmed.startsWith('/') && !trimmed.startsWith('//') ? trimmed : '/';
  }
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  if (precacheEntries.length > 0) {
    const urls = precacheEntries
      .map((entry) => (typeof entry === 'string' ? entry : entry.url))
      .filter(Boolean);
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then((cache) => cache.addAll(urls).catch(() => undefined))
    );
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME && key.startsWith('tany-emneleg-'))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Never intercept cross-origin API calls (Supabase, Google Maps, push services)
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Navigation requests: network first with cached index.html fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/index.html').then((r) => r || fetch(request)))
    );
    return;
  }

  // Static assets: cache-first fallback to network
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.ico') ||
    url.pathname.endsWith('.woff2')
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              const clone = response.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, clone))
                .catch(() => undefined);
            }
            return response;
          })
          .catch(() => cached);
      })
    );
  }
});

// Background Web Push handler (works even when app is completely closed on iOS 16.4+ PWA & Android)
self.addEventListener('push', (event) => {
  let payload = {
    title: DEFAULT_TITLE,
    body: DEFAULT_BODY,
    url: '/',
    tag: undefined,
    icon: DEFAULT_ICON,
    badge: DEFAULT_BADGE,
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        payload = {
          title:
            typeof parsed.title === 'string' && parsed.title.trim()
              ? parsed.title.trim()
              : DEFAULT_TITLE,
          body:
            typeof parsed.body === 'string' && parsed.body.trim()
              ? parsed.body.trim()
              : typeof parsed.message === 'string' && parsed.message.trim()
                ? parsed.message.trim()
                : DEFAULT_BODY,
          url: sanitizeTargetUrl(parsed.url || parsed.data?.url),
          tag:
            typeof parsed.tag === 'string' && parsed.tag.trim()
              ? parsed.tag.trim()
              : undefined,
          icon:
            typeof parsed.icon === 'string' && parsed.icon.startsWith('/')
              ? parsed.icon
              : DEFAULT_ICON,
          badge:
            typeof parsed.badge === 'string' && parsed.badge.startsWith('/')
              ? parsed.badge
              : DEFAULT_BADGE,
        };
      }
    } catch {
      const text = event.data.text();
      if (text && text.trim()) {
        payload.body = text.trim();
      }
    }
  }

  const notificationOptions = {
    body: payload.body,
    icon: payload.icon,
    badge: payload.badge,
    vibrate: [200, 100, 200],
    tag: payload.tag || 'tany-emneleg-push',
    renotify: Boolean(payload.tag),
    data: {
      url: payload.url,
    },
  };

  event.waitUntil(
    self.registration.showNotification(payload.title, notificationOptions)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = sanitizeTargetUrl(
    event.notification.data && event.notification.data.url
  );
  const fullTargetUrl = new URL(targetUrl, self.location.origin).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.startsWith(self.location.origin) && 'focus' in client) {
            if ('navigate' in client && client.url !== fullTargetUrl) {
              return client.navigate(fullTargetUrl).then((navigated) => {
                return navigated && 'focus' in navigated
                  ? navigated.focus()
                  : client.focus();
              });
            }
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(fullTargetUrl);
        }
        return undefined;
      })
  );
});
