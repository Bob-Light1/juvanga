/* Generated configuration contains only build-selected public resources. */
const { cacheName, core, pages, optional, digests } = __PUBLIC_CONFIG__;
const allowed = new Set([...core, ...pages, ...optional]);
function cacheable(response) {
  return response.ok && !response.redirected && response.type !== 'opaque'
    && !/no-store|private/i.test(response.headers.get('cache-control') || '')
    && !/(?:\*|cookie|authorization)/i.test(response.headers.get('vary') || '');
}
// A file enters the copy only whole and identical to this build. After a new release the same address can serve another
// file: the digest keeps it out, so files received at different times still belong to one release (JUV-138).
async function store(cache, url, response) {
  if (!cacheable(response)) return false;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer()));
  const hex = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
  if (digests[url] && !hex.startsWith(digests[url])) return false;
  await cache.put(url, response);
  return true;
}
// "no-cache" asks the server whether the browser's own copy is still current: what the page has just loaded is not sent again.
async function download(cache, url) {
  if (await cache.match(url)) return true;
  return store(cache, url, await fetch(new Request(url, { credentials: 'omit', cache: 'no-cache', redirect: 'error' })));
}
async function olderCaches() {
  return (await caches.keys()).filter(name => name.startsWith('juvanga-public-') && name !== cacheName);
}
// The previous copy stays readable until this one is complete; at most one is kept.
async function dropOlder(complete) {
  const older = await olderCaches();
  // A newer release may be filling its own cache.
  if (self.registration.installing || self.registration.waiting) return;
  let fullest, most = -1;
  if (!complete) for (const name of older) {
    const count = (await (await caches.open(name)).keys()).length;
    if (count > most) { fullest = name; most = count; }
  }
  for (const name of older) if (name !== fullest) await caches.delete(name);
}
async function fromOlder(path) {
  try {
    for (const name of await olderCaches()) {
      const found = await (await caches.open(name)).match(path);
      if (found) return found;
    }
  } catch { /* Storage refusal: there is no older copy. */ }
}

// Install only what every page needs. A cut fails the installation but keeps the files received for the next attempt.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const results = await Promise.allSettled(core.map(url => download(cache, url)));
    if (!results.every(result => result.value === true)) throw new Error('Public cache installation incomplete');
  })());
});
async function missingPages(cache) {
  const kept = new Set((await cache.keys()).map(request => new URL(request.url).pathname));
  return url => !kept.has(url);
}
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await dropOlder(!pages.some(await missingPages(await caches.open(cacheName))));
    await self.clients.claim();
  })());
});

// The other pages follow one at a time, from the one being read. A cut stops here; the next page view or the return of the
// connection resumes with the missing files only.
let reading, opened = [], keeping;
function wanted() {
  const start = Math.max(0, pages.indexOf(reading));
  // Images shown before this worker controlled the page are in the browser's own cache: keeping them costs no second download.
  return [...[reading, ...opened].filter(url => optional.includes(url)), ...pages.slice(start), ...pages.slice(0, start)];
}
async function keepPages() {
  const cache = await caches.open(cacheName);
  const refused = new Set();
  for (;;) {
    const missing = await missingPages(cache);
    const url = wanted().find(candidate => missing(candidate) && !refused.has(candidate));
    if (!url) break;
    if (!await download(cache, url)) refused.add(url);
  }
  if (!pages.some(url => refused.has(url))) await dropOlder(true);
}
self.addEventListener('message', event => {
  if (!event.source?.url || new URL(event.source.url).origin !== self.location.origin) return;
  // A new release waits until the reader explicitly accepts it or closes all old tabs.
  if (event.data === 'activate-public-release') self.skipWaiting();
  if (event.data?.type === 'keep-public-pages') {
    reading = event.data.path;
    opened = Array.isArray(event.data.media) ? event.data.media : [];
    keeping ??= keepPages().catch(() => { /* Network cut or refused storage: online reading continues. */ }).finally(() => { keeping = undefined; });
    event.waitUntil(keeping);
  }
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('authorization')) return;
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const isPublic = !url.search && allowed.has(path);
  // A page kept from the previous release needs the script and styles of that release; their names carry a hash.
  const olderAsset = !url.search && !isPublic && path.startsWith('/assets/');
  if (!isPublic && !olderAsset && request.mode !== 'navigate') return;
  event.respondWith((async () => {
    let cache;
    try {
      cache = await caches.open(cacheName);
      if (isPublic) {
        const cached = await cache.match(path);
        if (cached) return cached;
      }
    } catch { /* Storage refusal must not prevent online reading. */ }
    try {
      const response = await fetch(isPublic ? new Request(request, { credentials: 'omit', redirect: 'error' }) : request);
      // The reader gets the response at once; storing it must not hold the page back on a slow line.
      if (isPublic && cache) event.waitUntil(store(cache, path, response.clone()).catch(() => { /* Full cache or cut: nothing is kept. */ }));
      return response;
    } catch {
      const older = url.search ? undefined : await fromOlder(path);
      if (older) return older;
      if (request.mode !== 'navigate') return Response.error();
      const offline = await cache?.match('/offline').catch(() => undefined);
      if (!offline) return Response.error();
      return new Response(await offline.text(), { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
    }
  })());
});
