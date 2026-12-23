/* Service worker: tiene una copia dell'app sul dispositivo, così si apre anche senza connessione.
   Le richieste verso il server (Apps Script) e Google non passano da qui e non vengono salvate. */
const VERSIONE = 'rpa-v21';   // cambia il numero se aggiungi o togli file dall'elenco
const FILE = [
  './', 'index.html', 'config.js', 'manifest.webmanifest',
  'fonts/fonts.css',
  'fonts/montserrat-latin-400-normal.woff2', 'fonts/montserrat-latin-500-normal.woff2',
  'fonts/montserrat-latin-600-normal.woff2', 'fonts/montserrat-latin-700-normal.woff2',
  'fonts/montserrat-latin-800-normal.woff2',
  'lib/JsBarcode.all.min.js', 'lib/zxing.min.js',
  'assets/logo.png', 'assets/favicon-48.png', 'assets/apple-touch-icon.png',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/icon-512-maskable.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSIONE).then(function (c) { return c.addAll(FILE); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (nomi) {
      return Promise.all(nomi.filter(function (n) { return n !== VERSIONE; }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// File dell'app: prima la copia salvata (parte subito, anche offline), poi si aggiorna in
// background se c'è rete: la versione nuova si vede alla riapertura successiva.
self.addEventListener('fetch', function (e) {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  e.respondWith(
    caches.open(VERSIONE).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (salvato) {
        const rete = fetch(req).then(function (r) {
          if (r && r.ok) cache.put(req, r.clone());
          return r;
        }).catch(function () { return null; });
        e.waitUntil(rete);   // l'aggiornamento in background non viene interrotto
        if (salvato) return salvato;
        return rete.then(function (r) {
          if (r) return r;
          if (req.mode === 'navigate') return cache.match('index.html').then(function (h) { return h || cache.match('./'); });
          return Response.error();
        });
      });
    })
  );
});
