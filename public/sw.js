// Service worker: aplikasi tetap kebuka tanpa sinyal, dan notifikasi tetap masuk walau aplikasinya ditutup.
const VERSI = 'bdf05c044b';
const ISI = ["/","/app.js","/atur.js","/awan.js","/baca.js","/bacaan.js","/coret/kotak.svg","/coret/kurma.svg","/coret/latar.svg","/coret/lentera.svg","/coret/malam.svg","/coret/meja-h.svg","/coret/meja.svg","/coret/mushaf-h.svg","/coret/mushaf.svg","/coret/rumah.svg","/coret/sajadah.svg","/coret/tasbih.svg","/data.js","/font/amiri.woff2","/font/jakarta.woff2","/gambar.js","/gaya.css","/ikon.js","/ikon/180.png","/ikon/192.png","/ikon/96.png","/ikon/lencana.png","/inti.js","/manifest.webmanifest","/mushaf.js","/mushaf/p1.woff2","/mushaf/p42.woff2","/mushaf/p604.woff2","/pangkat.js","/pengingat.js","/performa.js","/tokoh.js","/tokoh/1.webp","/tokoh/2.webp","/tokoh/3.webp","/tokoh/4.webp","/tokoh/5.webp","/tokoh/6.webp","/tokoh/7.webp","/tokoh/p1.webp","/tokoh/p2.webp","/tokoh/p3.webp","/tokoh/p4.webp","/tokoh/p5.webp","/tokoh/p6.webp","/tokoh/p7.webp"];
const HURUF = 'mushaf-1'; // halaman mushaf yang pernah kebuka. Namanya beda sendiri biar ga ikut kebuang tiap ada versi baru
const NAMA = 'ttbb-' + VERSI, WAJIB_ADA = /^\/$|^\/(?!tokoh)[^/]+\.(js|css|webmanifest)$/;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAMA), ambil = u => new Request(u, { cache: 'reload' });
  await c.addAll(ISI.filter(u => WAJIB_ADA.test(u)).map(ambil));
  await Promise.allSettled(ISI.filter(u => !WAJIB_ADA.test(u)).map(u => c.add(ambil(u)))); // huruf dan gambar boleh nyusul
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('ttbb-') && k !== NAMA) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname === '/sw.js') return;
  e.respondWith((async () => {
    const c = await caches.open(NAMA), kunci = e.request.mode === 'navigate' ? '/' : u.pathname, ada = await c.match(kunci); if (ada) return ada;
    const h = /^\/mushaf\/p\d+\.woff2$/.test(u.pathname) && await caches.open(HURUF), pernah = h && await h.match(u.pathname); if (pernah) return pernah;
    const r = await fetch(e.request); if (r.ok && (h || (kunci !== '/' && ISI.includes(u.pathname)))) (h || c).put(u.pathname, r.clone()).catch(() => {}); return r;
  })());
});

self.addEventListener('push', e => {
  let n = {}; try { n = e.data.json().notification || {}; } catch { /* isinya kosong */ }
  const angka = parseInt(n.app_badge);
  e.waitUntil(Promise.all([
    self.registration.showNotification(n.title || 'Try to be better', { body: n.body || 'Udah waktunya. Buka buat nyatet.', lang: 'id', tag: n.tag || 'umum', renotify: true, icon: '/ikon/192.png', badge: '/ikon/lencana.png', data: { url: n.navigate || '/' } }),
    angka >= 0 && self.navigator.setAppBadge ? (angka ? self.navigator.setAppBadge(angka) : self.navigator.clearAppBadge()).catch(() => {}) : 0,
    self.clients.matchAll({ type: 'window' }).then(l => l.forEach(w => w.postMessage({ sinkron: 1 })))
  ]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/', location.origin).href;
  e.waitUntil((async () => {
    const l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }), w = l.find(x => x.visibilityState === 'visible') || l[0];
    if (w) { w.postMessage({ buka: url }); return w.focus().catch(() => {}); }
    return self.clients.openWindow(url);
  })());
});
