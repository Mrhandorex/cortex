// MINDORA service worker: makes the site installable and playable offline.
// - Pages: network first, so a new release shows up straight away; the cached copy is used offline.
// - Built files (/assets/*, images, icons): cache first, they never change under the same name.
// - Supabase and every other site: never touched, always live.
const VERSION = 'mindora-v1'
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png']

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('/', copy)); return res })
        .catch(() => caches.match('/'))
    )
    return
  }

  if (/^\/(assets|avatars|frames|games|icons)\//.test(url.pathname) || /\.(svg|png|webp|woff2?)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)) }
        return res
      }))
    )
  }
})
