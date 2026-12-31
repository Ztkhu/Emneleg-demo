/* eslint-disable no-restricted-globals */

const CACHE_NAME = 'tany-emneleg-static-v2';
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

function sanitizeAssetPath(rawPath, fallback) {
  if (typeof rawPath === 'string' && rawPath.startsWith('/') && !rawPath.startsWith('//')) {
    return rawPath;
  }
  return fallback;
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
      fetch(request).catch(() =>
        caches.match('/index.html').then((r) => r || Response.error())
      )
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
          .catch(() => cached || Response.error());
      })
    );
  }
});

// Background Web Push handler (desktop Chrome/Edge/Firefox, Android, and iOS 16.4+ PWA)
self.addEventListener('push', (event) => {
  let payload = {
    title: DEFAULT_TITLE,
    body: DEFAULT_BODY,
    url: '/',
    tag: `tany-emneleg-${Date.now()}`,
    icon: DEFAULT_ICON,
    badge: DEFAULT_BADGE,
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        const source =
          parsed.notification && typeof parsed.notification === 'object'
            ? { ...parsed.notification, ...parsed }
            : parsed;
        payload = {
          title:
            typeof source.title === 'string' && source.title.trim()
              ? source.title.trim()
              : DEFAULT_TITLE,
          body:
            typeof source.body === 'string' && source.body.trim()
              ? source.body.trim()
              : typeof source.message === 'string' && source.message.trim()
                ? source.message.trim()
                : DEFAULT_BODY,
          url: sanitizeTargetUrl(source.url || source.data?.url),
          tag:
            typeof source.tag === 'string' && source.tag.trim()
              ? source.tag.trim()
              : `tany-emneleg-${Date.now()}`,
          icon: sanitizeAssetPath(source.icon, DEFAULT_ICON),
          badge: sanitizeAssetPath(source.badge, DEFAULT_BADGE),
        };
      }
    } catch {
      try {
        const text = event.data.text();
        if (text && text.trim()) {
          payload.body = text.trim();
        }
      } catch {
        // Keep default payload
      }
    }
  }

  const notificationOptions = {
    body: payload.body,
    icon: payload.icon,
    badge: payload.badge,
    vibrate: [200, 100, 200],
    tag: payload.tag,
    renotify: true,
    requireInteraction: false,
    data: {
      url: payload.url,
    },
  };

  event.waitUntil(
    self.registration
      .showNotification(payload.title, notificationOptions)
      .catch(() =>
        self.registration.showNotification(payload.title, {
          body: payload.body,
          icon: payload.icon,
          data: { url: payload.url },
        })
      )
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
              return client
                .navigate(fullTargetUrl)
                .then((navigated) =>
                  navigated && 'focus' in navigated
                    ? navigated.focus()
                    : client.focus()
                )
                .catch(() => client.focus());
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
