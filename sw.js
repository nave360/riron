// 自動生成（offline/buildServiceWorker.ts）。手で編集しない。
const CACHE = 'riron-e337038ce0a7';
const FILES = ["./","./index.html","./assets/firebase-DBBPOTab.js","./assets/index-CMZoRO3L.js","./assets/index-L2M3fEC_.css","./fonts/BIZUDMincho-Bold.woff2","./fonts/BIZUDMincho-Regular.woff2","./fonts/OFL.txt","./icons/icon-v2-192.png","./icons/icon-v2-512.png","./icons/icon-v2-maskable-512.png","./manifest.webmanifest"];

self.addEventListener('install', (event) => {
  // cache: 'reload' ＝ ブラウザや公開先の一時保存を使わず、必ずサーバーから最新を取る（古い版と新しい版が混ざらない）
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('riron-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then((r) => r || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req)));
});
