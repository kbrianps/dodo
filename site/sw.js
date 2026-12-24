const CACHE = 'dodo-VERSION', FONTS = 'dodo-fonts', FILES = [LIST], STYLE = 'STYLE';
const scope = new URL('./', location).pathname, fontHost = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const plain = url => fetch(url, { mode: 'cors', credentials: 'omit' });
const letters = async () => {
  const cache = await caches.open(FONTS);
  if (await cache.match(STYLE)) return;
  const style = await plain(STYLE), text = await style.clone().text(), files = new Set([...text.matchAll(/\/\* latin \*\/[^}]*?url\(([^)]+)\)/g)].map(m => m[1]));
  await cache.addAll([...files]);
  await cache.put(STYLE, style);
};
addEventListener('install', ev => ev.waitUntil(Promise.all([
  caches.open(CACHE).then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })))),
  letters().catch(() => {})
])));
addEventListener('activate', ev => ev.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n.startsWith('dodo-') && n !== CACHE && n !== FONTS).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('message', ev => { if (ev.data === 'update') skipWaiting(); });
addEventListener('fetch', ev => {
  const { request } = ev, url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (fontHost.test(request.url)) {
    ev.respondWith(caches.open(FONTS).then(async cache => {
      const kept = await cache.match(request.url);
      if (kept) return kept;
      const found = await plain(request.url);
      if (found.ok) await cache.put(request.url, found.clone());
      return found;
    }));
  } else if (url.origin === location.origin && url.pathname.startsWith(scope)) {
    ev.respondWith(caches.open(CACHE).then(async cache => await cache.match(url.pathname === `${scope}index.html` ? scope : url.pathname) || fetch(request)));
  }
});
