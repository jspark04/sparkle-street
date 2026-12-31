// Keeps the whole game on the device so it opens instantly and works offline.
// Raise VERSION whenever any file changes, so installed copies pick up the update.
const VERSION = 'sparkle-36';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'vendor/fredoka.woff2', 'vendor/three.module.min.js', 'vendor/RoundedBoxGeometry.js', 'vendor/BufferGeometryUtils.js', ...['main', 'core', 'models', 'character', 'render', 'town', 'shop', 'studio', 'store', 'audio', 'music', 'touch', 'home', 'maker', 'room', 'themes', 'ui', 'world', 'fun', 'places', 'treats', 'rides', 'book', 'party', 'trip', 'far', 'craft', 'market', 'more', 'more2', 'learn', 'nature', 'sand'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sparkle-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
