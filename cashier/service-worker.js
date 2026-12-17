// The Pages staging script stamps a new release ID for every Cashier change.
const RELEASE = '__INVINCIBLE_PWA_RELEASE__';
const PREFIX = 'invincible-cashier-shell-';
const CACHE = PREFIX + RELEASE;
const ROOT = '/invincible/';
const ENTRY = ROOT + 'cashier/';
const FILES = [
  ENTRY + 'index.html',
  ENTRY + 'manifest.webmanifest',
  ENTRY + 'icons/icon-192.png',
  ENTRY + 'icons/icon-512.png',
  ROOT + 'lic/cashier/cashier.css',
  ROOT + 'lic/cashier/theme.js',
  ROOT + 'lic/cashier/cashier.js',
  ROOT + 'lic/cashier/guest.js',
  ROOT + 'lic/cashier/model.mjs',
  ROOT + 'shared/pwa-launch.js',
  ROOT + 'shared/pwa-launch.css',
];
const PUBLIC = new Set(FILES);
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        await cache.addAll(FILES.map((path) => new Request(path, { cache: 'reload' })));
      } catch (error) {
        await caches.delete(CACHE);
        throw error;
      }
    })(),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const entry = req.mode === 'navigate' && [ENTRY, ENTRY + 'index.html'].includes(url.pathname);
  const key = entry ? ENTRY + 'index.html' : PUBLIC.has(url.pathname) ? url.pathname : null;
  // Auth, Firestore, and every non-shell request use their normal network path.
  if (!key) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const response = await cache.match(key);
      return response || fetch(req);
    })(),
  );
});
