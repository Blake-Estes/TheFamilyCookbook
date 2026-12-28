// Keeps the app's own files on the phone. Uses the latest version online and the saved copy offline.
const CACHE = 'estes-app';
const SLOW_MS = 3000;
const FILES = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-180.png',
  'app.js', 'config.js', 'core/api-client.js', 'core/app-error.js', 'core/appearance.js', 'core/connection.js',
  'core/device-store.js', 'core/draft-box.js', 'core/library.js', 'core/recipe-finder.js', 'core/router.js',
  'core/session.js', 'models/recipe-draft.js', 'models/recipe-text.js', 'models/recipe.js', 'pages/account-page.js',
  'pages/add-page.js', 'pages/form-page.js', 'pages/history-page.js', 'pages/home-page.js', 'pages/page.js',
  'pages/recipe-page.js', 'pages/sign-in-page.js', 'ui/components.js', 'ui/dialogs.js', 'ui/dom.js', 'ui/fit-header.js',
  'ui/icons.js', 'ui/photos.js', 'ui/shell.js',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(async (res) => {
      if (!res.ok) return saved || res;
      await cache.put(e.request, res.clone());
      return res;
    });
    if (!saved) return fresh;
    // On a weak signal, fall back to the saved copy.
    const slow = new Promise((resolve) => setTimeout(() => resolve(saved), SLOW_MS));
    return Promise.race([fresh.catch(() => saved), slow]);
  })());
});
