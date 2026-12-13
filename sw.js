const CACHE = 'gestionale-v28';
const FILE = ['./', './index.html', './style.css?v=8', './app.js?v=10', './azioni.js?v=8', './riepilogo.js?v=10', './pensione.js?v=7', './impostazioni.js?v=10', './conti.js?v=2', './aspetto.js?v=3', './aspetto.css?v=1', './aspetto2.js?v=1', './aspetto2.css?v=1', './pulizia.js?v=1', './animazioni.js?v=1', './sync.js?v=2', './amici.js?v=4', './condivisi.js?v=2', './grafica.js?v=2', './sicurezza.js?v=1', './chat.js?v=2', './numeri.js?v=1', './barra.js?v=1', './manifest.json', './icona2.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE.map(u => new Request(u, {cache: 'reload'})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const host = new URL(e.request.url).hostname;
  if (host === 'fonts.googleapis.com' || host === 'fonts.gstatic.com' || host === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.match(e.request).then(c => c || fetch(e.request).then(r => {
        if (r && (r.ok || r.type === 'opaque')) { const copia = r.clone(); caches.open(CACHE).then(k => k.put(e.request, copia)).catch(() => {}); }
        return r;
      }))
    );
    return;
  }
  /* tutto il resto che non è del sito (es. Supabase) passa dritto: niente cache per dati personali */
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(new Request(e.request, {cache: 'reload'})).then(r => {
      if (r && r.ok && new URL(e.request.url).origin === self.location.origin) {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia)).catch(() => {});
      }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
