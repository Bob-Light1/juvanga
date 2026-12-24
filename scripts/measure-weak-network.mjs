// JUV-138: measures a built site through a local server that is really slow, so that the service worker is slowed too
// (browser network emulation covers the page only). Usage, after a build:
//   node scripts/measure-weak-network.mjs [dist directory] [seconds observed, 50 by default]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const dist = path.resolve(process.argv[2] ?? fileURLToPath(new URL('../apps/web/dist/', import.meta.url)));
const observed = Number(process.argv[3] ?? 50) * 1000;
const lesson = '/learn/premiers-pas-ia/v/2/account-and-interface';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// One shared line: every open response takes its turn, 1,400 bytes at a time. Bodies and validators as Cloudflare Pages sends them.
function slowServer(kbps, latency) {
  const queue = [], log = [];
  let cut = false, credit = 0, last = Date.now();
  const pump = setInterval(() => {
    const now = Date.now();
    credit = Math.min(credit + (now - last) * kbps / 8, 20000); last = now;
    while (credit > 0 && queue.length) {
      const job = queue.shift();
      if (job.response.destroyed) continue;
      const chunk = job.body.subarray(job.sent, job.sent + 1400);
      job.sent += chunk.length; credit -= chunk.length; job.entry.bytes += chunk.length;
      job.response.write(chunk);
      if (job.sent < job.body.length) queue.push(job); else job.response.end();
    }
  }, 10);
  const server = http.createServer(async (request, response) => {
    if (cut) return request.socket.destroy();
    const { pathname } = new URL(request.url, 'http://local');
    const file = [pathname === '/' ? '/index.html' : pathname, `${pathname}.html`].map(name => path.join(dist, name)).find(name => name.startsWith(dist) && fs.existsSync(name) && fs.statSync(name).isFile());
    const entry = { path: pathname, status: file ? 200 : 404, bytes: 0, at: Date.now() };
    log.push(entry);
    await wait(latency);
    if (cut || response.destroyed) return request.socket.destroy();
    if (!file) return response.writeHead(404).end();
    const raw = fs.readFileSync(file), compress = !/\.(?:png|webp|woff2)$/.test(file);
    const etag = `W/"${createHash('sha256').update(raw).digest('hex').slice(0, 16)}"`;
    const headers = { ETag: etag, 'Cache-Control': 'public, max-age=0, must-revalidate', 'Content-Type': types[path.extname(file)] ?? 'text/plain' };
    if (request.headers['if-none-match'] === etag) { entry.status = 304; return response.writeHead(304, headers).end(); }
    const body = compress ? gzipSync(raw) : raw;
    response.writeHead(200, { ...headers, 'Content-Length': body.length, ...(compress ? { 'Content-Encoding': 'gzip' } : {}) });
    queue.push({ response, body, sent: 0, entry });
  });
  const sockets = new Set();
  server.on('connection', socket => { sockets.add(socket); socket.on('close', () => sockets.delete(socket)); });
  return {
    log, listen: () => new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`))),
    cut: value => { cut = value; if (value) { queue.length = 0; for (const socket of sockets) socket.destroy(); } },
    close: () => { clearInterval(pump); for (const socket of sockets) socket.destroy(); server.close(); },
  };
}
const stored = page => page.evaluate(async () => {
  let files = 0, lessons = 0;
  for (const key of await caches.keys()) for (const request of await (await caches.open(key)).keys()) { files++; if (/\/v\/2\/[^/]+$/.test(new URL(request.url).pathname)) lessons++; }
  return { files, lessons };
});
const KiB = entries => Math.round(entries.reduce((sum, entry) => sum + entry.bytes, 0) / 1024);
const twice = log => { const seen = new Set(); return log.filter(entry => entry.status === 200 && entry.bytes && (seen.has(entry.path) || !seen.add(entry.path))); };

const browser = await chromium.launch();
async function open(server, target) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage(), start = Date.now();
  await page.goto(server + target, { waitUntil: 'load', timeout: 60000 });
  const loaded = Date.now() - start;
  const first = await page.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null);
  return { context, page, start, loaded, first };
}
// First visit: what the reader waits for, then how the offline copy progresses.
async function visit(kbps, latency, target) {
  const line = slowServer(kbps, latency), origin = await line.listen();
  const { context, page, start, loaded, first } = await open(origin, target);
  let previous = '', steady = 0, done = null;
  // Finished when neither the kept files nor the bytes sent have changed for five seconds.
  while (Date.now() - start < observed && steady < 5) { await wait(1000); const state = `${(await stored(page)).files} ${line.log.length} ${line.log.reduce((sum, entry) => sum + entry.bytes, 0)}`; if (state === previous) steady++; else { steady = 0; done = Date.now() - start; } previous = state; }
  const kept = await stored(page);
  const result = { scenario: 'first visit', kbps, page: target === '/' ? 'home' : 'lesson 1', 'first content s': (first / 1000).toFixed(1), 'loaded s': (loaded / 1000).toFixed(1), 'offline copy s': steady >= 5 ? (done / 1000).toFixed(0) : `not finished at ${observed / 1000}`, 'files kept': kept.files, 'v2 lessons kept': kept.lessons, 'total KiB': KiB(line.log), 'KiB sent twice': KiB(twice(line.log)) };
  await context.close(); line.close(); return result;
}
// A cut while the offline copy is under way, then the reader reloads.
async function interrupted(kbps, latency, afterLoad) {
  const line = slowServer(kbps, latency), origin = await line.listen();
  const { context, page } = await open(origin, lesson);
  await wait(afterLoad); line.cut(true); await wait(1500);
  const afterCut = await stored(page), before = line.log.length;
  line.cut(false);
  const start = Date.now(); await page.reload({ waitUntil: 'load', timeout: 60000 }); const reload = Date.now() - start;
  await wait(12000);
  const again = line.log.slice(before);
  const result = { scenario: `cut ${afterLoad / 1000} s after load`, kbps, 'files kept after cut': afterCut.files, 'reload s': (reload / 1000).toFixed(1), 'KiB after reload': KiB(again), 'KiB sent twice': KiB(twice(line.log)), 'files kept 12 s later': (await stored(page)).files };
  await context.close(); line.close(); return result;
}
const results = await Promise.allSettled([visit(400, 400, '/'), visit(400, 400, lesson), visit(100, 800, '/'), visit(100, 800, lesson), interrupted(400, 400, 8000)]);
await browser.close();
for (const result of results) console.log(JSON.stringify(result.value ?? { error: String(result.reason).slice(0, 300) }));
