// Cache only our own static application files. Never intercept outgoing shares or user data.
const cachePrefix = 'briefready-static-' + self.registration.scope
const cacheName = cachePrefix + '-r3-6'
const paths = [
  './',
  'index.html',
  'mark.svg',
  'draft.svg',
  'inter.woff2',
  'style.css',
  'panels.css',
  'workspace.css',
  'effects.css',
  'icons.js',
  'engine.js',
  'language.js',
  'app.js',
  'scan.js',
  'brief.js',
  'workflow.js',
  'effects.js'
]
const files = new Set(paths.map((p) => new URL(p, self.registration.scope).href))
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(paths))
      .then(() => self.skipWaiting())
  )
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(cachePrefix + '-r3-') && name !== cacheName) await caches.delete(name)
      await self.clients.claim()
    })()
  )
)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  url.search = ''
  if (event.request.method !== 'GET' || !files.has(url.href)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      try {
        const res = await fetch(event.request)
        if (res.ok) await cache.put(url.href, res.clone())
        return res
      } catch {
        return (await cache.match(url.href)) || Response.error()
      }
    })()
  )
})
