const BUILD = '20261226-desktop2';
const CACHE = 'daily-fitness-shell-v16';
const ASSETS = ['./', 'index.html', 'styles.css', 'app.js', 'fitness-features.js', 'config.js',
  'sync-queue.js', 'avatar-studio.js', 'nutrition-studio.js', 'appearance.js', 'indb-foods.js',
  'vendor/supabase/supabase.js', 'premium-core.js', 'premium-studio.js', 'exercise-motion.js', 'exercise-render-viewer.js', 'manifest.json', 'favicon.svg', 'icon-192.png', 'icon-512.png'];
const assetUrl = path => {
  const url = new URL(path, self.registration.scope);
  if (/\.(js|css)$/.test(path)) url.searchParams.set('v', BUILD);
  return url.href;
};
const urls = ASSETS.map(assetUrl);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(urls.map(url => new Request(url, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith('daily-fitness-shell-') && k !== CACHE) || (k.startsWith('daily-fitness-exercise-renders-') && k !== 'daily-fitness-exercise-renders-v2')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const renderBase = new URL('assets/exercise-renders/', self.registration.scope).href;
  if (request.url.startsWith(renderBase) && /^[a-z0-9-]+\.jpg$/.test(request.url.slice(renderBase.length))) {
    event.respondWith(caches.open('daily-fitness-exercise-renders-v2').then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) {
        try {
          await cache.put(request, response.clone());
          const keys = await cache.keys();
          for (const key of keys.slice(0, Math.max(0, keys.length - 4))) await cache.delete(key);
        } catch { /* Storage may be unavailable or full. */ }
      }
      return response;
    }));
    return;
  }
  if (!urls.includes(request.url)) return;
  const path = new URL(request.url).pathname;
  const networkFirst = request.mode === 'navigate' || path.endsWith('/index.html') || path.endsWith('/config.js');
  if (networkFirst) {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request).then(cached => cached || caches.match(new URL('index.html', self.registration.scope).href))));
  } else {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) {
        try { await cache.put(request, response.clone()); } catch { /* Storage may be full. */ }
      }
      return response;
    }));
  }
});
