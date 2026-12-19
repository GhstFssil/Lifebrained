// Offline-first service worker for the app's own files. Bump CACHE when you ship changes.
const CACHE = 'lifebrained-v15';
const ASSETS = ['./', './index.html', './app.js', './style.css', './manifest.webmanifest', './config.js', './vendor/supabase.js', './fonts/inter-latin.woff2', './fonts/inter-latin-ext.woff2', './fonts/space-grotesk-latin.woff2', './fonts/space-grotesk-latin-ext.woff2', './lb-icon.svg', './lb-icon-180.png', './lb-icon-192.png', './lb-icon-512.png', './lb-icon-maskable-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first so updates show up, cache when offline (fonts never change: cache first). Only this app's own files are cached.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  const net = () => fetch(e.request, { cache: 'no-cache' }).then((res) => { const copy = res.clone(); if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; });
  if (e.request.url.endsWith('.woff2')) { e.respondWith(caches.match(e.request).then((r) => r || net())); return; }
  // a server error (5xx, e.g. the tunnel's error page) opens the saved copy too; with none saved, the error shows
  const saved = (res) => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : null)).then((r) => r || res);
  e.respondWith(net().then((res) => res.status < 500 ? res : saved(res), () => caches.match(e.request).then((r) => r || caches.match('./index.html'))));
});
