// Service worker: sempre tenta a internet primeiro (pega atualizações do GitHub)
// e usa a cópia salva quando estiver offline. Suba o número do CACHE a cada publicação.
const CACHE = 'isabel-ribeiro-v3';
const BASE = [
  './', './index.html', './loja.html', './manifest.webmanifest', './privacidade.html', './icon.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './css/app.css', './fonts/fontes.css',
  './fonts/cormorant-garamond-2fed1d-latin.woff2',
  './fonts/cormorant-garamond-907682-latin-ext.woff2',
  './fonts/inter-395290-latin-ext.woff2',
  './fonts/inter-567244-latin.woff2',
  './vendor/chart-4.4.1.umd.min.js', './vendor/jspdf-2.5.1.umd.min.js', './vendor/jspdf-autotable-3.8.2.min.js',
  './js/analytics.js',
  './js/app.js',
  './js/carteira.js',
  './js/clientes.js',
  './js/config.js',
  './js/dashboard.js',
  './js/produtos.js',
  './js/relatorios.js',
  './js/revendedoras.js',
  './js/store.js',
  './js/util.js',
  './js/vendas.js',
];

// Já guarda tudo na instalação: o app abre sem internet desde a primeira vez.
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('isabel-ribeiro-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.url.includes('script.google')) return; // dados nunca vêm do cache
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok && req.url.startsWith(self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }))
  );
});
