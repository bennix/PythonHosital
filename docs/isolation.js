// Limit isolation to the two same-origin documents in this Pages project.
// No asset cache or background sync. Never handle input, code or other sites.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  const scope = self.registration.scope
  if (event.request.mode !== 'navigate' || url.origin !== location.origin) return
  if (!['', 'index.html', 'play.html'].some(path => scope + path === url.origin + url.pathname)) return
  event.respondWith((async () => {
    const response = await fetch(event.request)
    if (!response.ok || response.redirected) return response
    const headers = new Headers(response.headers)
    headers.set('Cross-Origin-Opener-Policy', 'same-origin')
    headers.set('Cross-Origin-Embedder-Policy', 'require-corp')
    return new Response(response.body, {status: response.status, headers})
  })())
})
