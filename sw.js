// 自動生成（offline/buildServiceWorker.ts）。手で編集しない。
const CACHE = 'riron-7b45f5bb2a86';
const FILES = [["./manifest.webmanifest","5bf7c43ada063e4b089035b9aa3cf71e41742afa5c9c4fe17d0865412e560510"],["./index.html","daa2b5246b588226ea518f0c8bcaed6da304fbce80d11c21995353beb181d20c"],["./icons/icon-v2-192.png","b3536542407603a7396df6db2d7bd160209a541472c2d0571e3718eb3c365dcc"],["./fonts/OFL.txt","ef0ed524b3bd012f37015e986809eed6f67905456ebfc1ebd7fcc2765282ee01"],["./icons/icon-v2-maskable-512.png","b5f7483715fee28cfa26bf8265adcf59265ebedc9ffb0eb453b1ce1d8975ca38"],["./icons/icon-v2-512.png","43e8c818b52ef3674f9d00e57baa296d00b8c488dfb4eaf945ea8ee565a00faf"],["./assets/index-C8lngOlI.css","17ef5d49643a2682536cc302edc894c8e8144d371be87e96fb20f4586c15ff86"],["./assets/firebase-YzbivWG6.js","26172c7361a178e1933a853f7ef96b9fbaeb98d7510e1ad4474b53ae2c8c5b05"],["./assets/index-Do2MIK3T.js","2eb5b803d2c53e0c5462efea87a73b931e4096f2750d041c636a8fe7d4d5de9b"],["./fonts/BIZUDMincho-Regular.woff2","53205004f53e8716f9fcbc73d9105fc9f6225eb63be3dbbb224f9c111febc28b"],["./fonts/BIZUDMincho-Bold.woff2","64974f4a48a6c77b02415bb2c0fc130a9c603baa6f0b7610e4b8d9a4803568a6"]];

async function hashOf(res) {
  const d = await crypto.subtle.digest('SHA-256', await res.arrayBuffer());
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// 端末に保存してある同じ中身のもの（この版の読みかけ・前の版）
async function stored(url, hash) {
  const names = (await caches.keys()).filter((k) => k.startsWith('riron-'));
  for (const name of [CACHE, ...names.filter((k) => k !== CACHE)]) {
    const res = await (await caches.open(name)).match(url);
    if (res && (await hashOf(res.clone())) === hash) return { res, own: name === CACHE };
  }
  return null;
}

async function install() {
  const cache = await caches.open(CACHE);
  for (const [url, hash] of FILES) {
    const hit = await stored(url, hash);
    if (hit && hit.own) continue;
    let res = hit && hit.res;
    if (!res) {
      // 一時保存を使わず、必ずサーバーから最新を取る（?v= は配信元の途中にある古い控えをよけるため）
      res = await fetch(new Request(url + '?v=' + hash.slice(0, 12), { cache: 'reload' }));
      if (!res.ok) throw new Error(url + ' ' + res.status);
    }
    await cache.put(url, res);
  }
  await self.skipWaiting();
}

self.addEventListener('install', (event) => event.waitUntil(install()));

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('riron-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// 更新ボタンから：いま動いている版を答える
self.addEventListener('message', (event) => {
  if (event.data === 'which' && event.ports[0]) event.ports[0].postMessage(CACHE);
});

const own = (req, opts) => caches.open(CACHE).then((c) => c.match(req, opts));

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // 更新ボタンの読み込みは、保存してあるものを返さずサーバーから取る
  if (req.cache === 'no-store') return;
  if (req.mode === 'navigate') {
    event.respondWith(own('./index.html').then((r) => r || fetch(req)));
    return;
  }
  event.respondWith(own(req, { ignoreSearch: true }).then((r) => r || fetch(req)));
});
