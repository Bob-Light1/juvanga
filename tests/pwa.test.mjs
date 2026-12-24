import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash, webcrypto } from 'node:crypto';

const origin = 'https://juvanga.example';
const body = path => path === '/offline' ? 'Offline explanation' : 'Public content';
const digest = text => createHash('sha256').update(text).digest('hex').slice(0, 20);
// `lost` lists the addresses whose request fails; `changed` those already serving another release.
function worker({ fail = false, lost = [], changed = [], headers = {}, denyOpen = false, denyPut = false } = {}) {
  const events = {}, stores = new Map(), requests = [], network = { fail, lost, changed }, registration = { installing: null, waiting: null };
  let activated = false;
  class PublicRequest extends Request {
    constructor(input, options) { super(typeof input === 'string' ? new URL(input, origin) : input, options); }
  }
  const caches = {
    keys: async () => [...stores.keys()],
    delete: async key => stores.delete(key),
    open: async key => {
      if (denyOpen) throw new Error('Cache Storage denied');
      if (!stores.has(key)) stores.set(key, new Map());
      const entries = stores.get(key);
      return { keys: async () => [...entries.keys()].map(key => ({ url: new URL(key, origin).href })), match: async key => entries.get(key)?.clone(), put: async (key, value) => { if (denyPut) throw new Error('Quota exceeded'); entries.set(key, value.clone()); } };
    },
  };
  const config = {
    cacheName: 'juvanga-public-current', core: ['/', '/offline', '/assets/app.js'],
    pages: ['/learn/public/v/2/one', '/learn/public/v/2/two', '/learn/public/v/2/three'], optional: ['/learn/public/v/1/lesson', '/media/published.png'],
  };
  config.digests = Object.fromEntries([...config.core, ...config.pages, ...config.optional].map(url => [url, digest(body(url))]));
  const self = { addEventListener: (type, callback) => { events[type] = callback; }, location: { origin }, clients: { claim: async () => {} }, registration, skipWaiting: () => { activated = true; } };
  vm.runInNewContext(fs.readFileSync(new URL('../scripts/public-worker.js', import.meta.url), 'utf8').replace('__PUBLIC_CONFIG__', JSON.stringify(config)), {
    self, caches, URL, Request: PublicRequest, Response, crypto: webcrypto, Uint8Array,
    fetch: async request => {
      requests.push(request);
      const path = new URL(request.url).pathname;
      if (network.fail || network.lost.includes(path)) throw new Error('Network unavailable');
      return new Response(network.changed.includes(path) ? 'Next release' : body(path), { headers });
    },
  });
  async function lifecycle(type) {
    let promise;
    events[type]({ waitUntil: value => { promise = value; } });
    await promise;
  }
  async function fetchPath(path, { navigate = false, method = 'GET', headers = {} } = {}) {
    const request = new Request(new URL(path, origin), { method, headers });
    if (navigate) Object.defineProperty(request, 'mode', { value: 'navigate' });
    let response;
    const kept = [];
    events.fetch({ request, respondWith: value => { response = value; }, waitUntil: value => { kept.push(value); } });
    const result = await response;
    await Promise.all(kept);
    return result;
  }
  async function keep(path, url = origin, media) {
    let promise;
    events.message({ data: { type: 'keep-public-pages', path, media }, source: { url }, waitUntil: value => { promise = value; } });
    await promise;
  }
  // Core files download in parallel, so their order is not a promise: they are listed as configured. Pages keep the order received.
  const kept = () => {
    const urls = [...stores.get(config.cacheName).keys()];
    return [...config.core.filter(url => urls.includes(url)), ...urls.filter(url => !config.core.includes(url))];
  };
  return { lifecycle, fetchPath, keep, kept, stores, requests, network, registration, config, events, activated: () => activated };
}

test('worker installs exactly the core resources with credentials omitted and preserves unrelated caches', async () => {
  const w = worker();
  w.stores.set('other-app', new Map()); w.stores.set('juvanga-public-old', new Map());
  await w.lifecycle('install');
  assert.deepEqual(w.kept(), w.config.core);
  await w.keep('/');
  assert.deepEqual(w.kept(), [...w.config.core, ...w.config.pages]);
  assert.ok(w.requests.every(request => request.credentials === 'omit' && request.redirect === 'error' && request.cache === 'no-cache'));
  await w.lifecycle('activate');
  assert.deepEqual([...w.stores.keys()], ['other-app', w.config.cacheName]);
});

test('query, credentials, private paths, unknown versions and non-GET resources never enter public cache', async () => {
  const w = worker(); await w.lifecycle('install');
  for (const path of ['/progress', '/account', '/api/me', '/content/drafts/course.json', '/learn/private/v/1/lesson', '/learn/public/v/9/lesson', '/?token=secret', 'https://other.example/assets/app.js']) {
    assert.equal(await w.fetchPath(path), undefined);
  }
  assert.equal(await w.fetchPath('/', { method: 'POST' }), undefined);
  assert.equal(await w.fetchPath('/', { headers: { Authorization: 'Bearer fictional' } }), undefined);
  await w.fetchPath('/account', { navigate: true });
  assert.equal(w.stores.get(w.config.cacheName).has('/account'), false);
  assert.equal(w.stores.get(w.config.cacheName).has('/media/published.png'), false);
  await w.fetchPath('/media/published.png');
  assert.equal(w.stores.get(w.config.cacheName).has('/media/published.png'), true);
});

test('offline public document is returned exactly and an unknown document receives an honest 503', async () => {
  const w = worker({ fail: true });
  const cache = new Map([['/offline', new Response('Offline explanation')], ['/learn/public/v/1/lesson', new Response('Exact version 1')]]);
  w.stores.set(w.config.cacheName, cache);
  assert.equal(await (await w.fetchPath('/learn/public/v/1/lesson', { navigate: true })).text(), 'Exact version 1');
  const response = await w.fetchPath('/learn/public/v/9/lesson', { navigate: true });
  assert.equal(response.status, 503);
  assert.equal(await response.text(), 'Offline explanation');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(cache.has('/learn/public/v/9/lesson'), false);
});

test('a failed or non-public install leaves the previous release intact', async () => {
  for (const options of [{ fail: true }, { headers: { 'cache-control': 'private' } }, { headers: { vary: 'Cookie' } }]) {
    const w = worker(options); w.stores.set('juvanga-public-old', new Map());
    await assert.rejects(w.lifecycle('install'));
    assert.ok(w.stores.has('juvanga-public-old'));
    assert.deepEqual(w.kept(), []);
  }
});

test('runtime public cache rejects private, no-store and varying responses', async () => {
  for (const headers of [{ 'cache-control': 'no-store' }, { 'cache-control': 'private' }, { vary: 'Authorization' }, { vary: '*' }]) {
    const w = worker({ headers });
    await w.fetchPath('/media/published.png');
    assert.equal(w.stores.get(w.config.cacheName).size, 0);
  }
});

test('new worker activates only on an explicit same-origin client message', () => {
  const w = worker();
  w.events.message({ data: 'activate-public-release', source: { url: 'https://other.example/' } });
  assert.equal(w.activated(), false);
  w.events.message({ data: 'anything', source: { url: origin } });
  assert.equal(w.activated(), false);
  w.events.message({ data: 'activate-public-release', source: { url: origin } });
  assert.equal(w.activated(), true);
});

test('Cache Storage denial or quota does not turn a successful network response into an offline error', async () => {
  for (const options of [{ denyOpen: true }, { denyPut: true }]) {
    const w = worker(options);
    const response = await w.fetchPath('/media/published.png');
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'Public content');
    assert.equal(w.requests[0].credentials, 'omit');
  }
});

test('a cut during installation keeps the files received, and the next attempt asks only for the others', async () => {
  const w = worker({ lost: ['/assets/app.js'] });
  await assert.rejects(w.lifecycle('install'));
  assert.deepEqual(w.kept(), ['/', '/offline']);
  w.network.lost = []; w.requests.length = 0;
  await w.lifecycle('install');
  assert.deepEqual(w.requests.map(request => new URL(request.url).pathname), ['/assets/app.js']);
  assert.deepEqual(w.kept().sort(), [...w.config.core].sort());
});

test('pages follow from the one being read; a cut keeps them and the next message resumes', async () => {
  const w = worker({ lost: ['/learn/public/v/2/three'] }); await w.lifecycle('install');
  await w.keep('/learn/public/v/2/two');
  assert.deepEqual(w.kept().slice(3), ['/learn/public/v/2/two']);
  w.network.lost = []; w.requests.length = 0;
  await w.keep('/learn/public/v/2/two');
  assert.deepEqual(w.requests.map(request => new URL(request.url).pathname), ['/learn/public/v/2/three', '/learn/public/v/2/one']);
});

test('an older course version is kept only when it is being read, and other addresses or senders are ignored', async () => {
  const w = worker(); await w.lifecycle('install');
  await w.keep('/progress');
  assert.deepEqual(w.kept(), [...w.config.core, ...w.config.pages]);
  await w.keep('/learn/public/v/1/lesson');
  assert.ok(w.kept().includes('/learn/public/v/1/lesson'));
  const other = worker(); await other.lifecycle('install');
  await other.keep('/', 'https://other.example/');
  assert.deepEqual(other.kept(), other.config.core);
});

test('published images already shown are kept too, and nothing else the page names', async () => {
  const w = worker(); await w.lifecycle('install');
  await w.keep('/learn/public/v/2/one', origin, ['/media/published.png', '/media/unknown.png', 'https://other.example/a.png']);
  assert.deepEqual(w.kept(), [...w.config.core, '/media/published.png', ...w.config.pages]);
});

test('a file already changed by the next release never enters this copy', async () => {
  const changed = ['/learn/public/v/2/one', '/learn/public/v/1/lesson'];
  const w = worker({ changed }); await w.lifecycle('install');
  await w.keep('/learn/public/v/2/one');
  assert.deepEqual(w.kept().slice(3), ['/learn/public/v/2/two', '/learn/public/v/2/three']);
  assert.equal(await (await w.fetchPath(changed[1], { navigate: true })).text(), 'Next release');
  assert.equal(w.kept().includes(changed[1]), false);
  await assert.rejects(worker({ changed: ['/'] }).lifecycle('install'));
});

test('the previous copy stays readable offline until the new one is complete', async () => {
  const w = worker();
  const old = new Map([['/learn/public/v/2/three', new Response('Previous lesson')], ['/assets/old.js', new Response('Previous script')]]);
  w.stores.set('juvanga-public-old', old); w.stores.set('juvanga-public-abandoned', new Map());
  await w.lifecycle('install'); await w.lifecycle('activate');
  assert.deepEqual([...w.stores.keys()].sort(), ['juvanga-public-current', 'juvanga-public-old']);
  w.network.fail = true;
  assert.equal(await (await w.fetchPath('/learn/public/v/2/three', { navigate: true })).text(), 'Previous lesson');
  assert.equal(await (await w.fetchPath('/assets/old.js')).text(), 'Previous script');
  assert.equal((await w.fetchPath('/learn/public/v/2/one', { navigate: true })).status, 503);
  w.network.fail = false;
  await w.keep('/');
  assert.deepEqual([...w.stores.keys()], ['juvanga-public-current']);
});

test('completing this copy never removes the one a newer release is preparing', async () => {
  const w = worker(); await w.lifecycle('install');
  w.registration.waiting = {}; w.stores.set('juvanga-public-next', new Map([['/', new Response('Next')]]));
  await w.keep('/');
  assert.ok(w.stores.has('juvanga-public-next'));
});
