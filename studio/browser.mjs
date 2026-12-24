// Opens the studio pages in headless Chrome. Files are served from this repository by request interception:
// no local server, no network.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const flags = ['--disable-gpu', '--force-color-profile=srgb', '--font-render-hinting=none', '--hide-scrollbars'];
export const keepBrowser = port => chromium.launchServer({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined, args: flags, port, wsPath: 'studio' });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };

export async function openBrowser() {
  // A browser kept open between previews (studio/keep-browser.mjs) saves its slow start.
  if (process.env.STUDIO_BROWSER) return chromium.connect(process.env.STUDIO_BROWSER);
  return chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined, args: flags });
}
/** extra: { '/work/': '/absolute/directory' } maps more folders, such as generated timings. */
export async function openPage(browser, { width = 1080, height = 1350, scale = 1, extra = {} } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'studio.test') return route.abort();
    const mapped = Object.entries(extra).find(([prefix]) => url.pathname.startsWith(prefix));
    const base = mapped ? mapped[1] : url.pathname.startsWith('/fonts/') || url.pathname.startsWith('/brand/') ? path.join(root, 'apps/web/public') : path.join(root, 'studio');
    const file = path.join(base, decodeURIComponent(mapped ? url.pathname.slice(mapped[0].length) : url.pathname));
    if (!file.startsWith(path.resolve(base)) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ contentType: types[path.extname(file)] ?? 'application/octet-stream', body: fs.readFileSync(file) });
  });
  const page = await context.newPage();
  page.on('pageerror', error => { console.error('page error:', error.message); process.exitCode = 1; });
  page.on('console', message => { if (['error', 'warning'].includes(message.type())) console.error('console:', message.text()); });
  return page;
}
