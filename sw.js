// Guarda-volumes do Orson: deixa o app abrir mesmo sem internet.
// Só cuida dos arquivos do próprio app. Downloads de modelos e pesquisas na internet passam direto.
const CAIXA = 'orson-v27b';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CAIXA).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CAIXA).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // Primeiro tenta a versão nova na internet; sem internet, usa a cópia guardada.
  e.respondWith(fetch(r).then((resp) => { if (resp.ok) { const copia = resp.clone(); caches.open(CAIXA).then((c) => c.put(r, copia)); } return resp; }).catch(() => caches.match(r, { ignoreSearch: true }).then((x) => x || caches.match('index.html'))));
});
