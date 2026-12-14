const CACHE = 'gestionale-v30';
const FILE = ['./', './index.html', './style.css?v=9', './app.js?v=11', './azioni.js?v=9', './riepilogo.js?v=11', './pensione.js?v=8', './impostazioni.js?v=11', './conti.js?v=3', './aspetto.js?v=4', './aspetto.css?v=2', './aspetto2.js?v=2', './aspetto2.css?v=2', './pulizia.js?v=2', './animazioni.js?v=2', './sync.js?v=3', './amici.js?v=5', './condivisi.js?v=3', './grafica.js?v=3', './sicurezza.js?v=2', './numeri.js?v=2', './barra.js?v=2', './manifest.json', './icona2.png'];

/* Un file vuoto non va mai messo in cache: il 13 dicembre GitHub Pages ha risposto per ore
   "200 OK" con zero byte su una parte dei file, e una copia vuota salvata qui dentro
   romperebbe l'app anche da spenta. */
const vuota = r => r.headers.get('content-length') === '0';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILE.map(u =>
    fetch(new Request(u, {cache: 'reload'}))
      .then(r => { if (r && r.ok && !vuota(r)) return c.put(u, r); })
      .catch(() => {})
  ))));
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
      /* risposta vuota: se in memoria c'è la copia buona, si usa quella */
      if (r && r.ok && vuota(r)) return caches.match(e.request).then(c => c || r);
      if (r && r.ok) {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia)).catch(() => {});
      }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
