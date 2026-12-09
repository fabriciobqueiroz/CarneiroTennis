// Guarda o app para abrir com sinal fraco, mas sempre busca a versão nova na internet primeiro.
const CACHE = 'carneiro-v2';
const SHELL = ['./', './index.html', './privacidade.html', './excluir-conta.html', './firebase-config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', './logo-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-store'}).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
