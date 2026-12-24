import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { fr } from '../apps/web/src/i18n/fr.ts';

function files(root, prefix) {
  const directory = path.join(root, prefix);
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.isSymbolicLink()) throw new Error('PWA resources must not be symlinks');
    const name = `${prefix}/${entry.name}`;
    return entry.isDirectory() ? files(root, name) : [name];
  });
}
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
// JUV-131: rounded "any" icons for computers and browsers, full-bleed "maskable" icons that Android crops to the
// launcher's shape. A maskable icon is declared apart: one icon with both purposes would suit neither.
export const appIcons = [192, 512].flatMap(size => [
  { src: `/brand/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any' },
  { src: `/brand/icon-maskable-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'maskable' },
]);
export function writePwa(out, routes) {
  const copy = fr.pwa;
  // JUV-139: Android paints its status and navigation bars with theme_color. The page's white keeps the phone's dark icons
  // readable; the theme-color tags of the pages give the night colour to phones set to dark.
  const manifest = { id: '/', name: 'Juvanga', short_name: 'Juvanga', lang: 'fr', start_url: '/', scope: '/', display: 'standalone', background_color: '#FFFFFF', theme_color: '#FFFFFF', icons: appIcons };
  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');
  const styles = files(out, 'assets').filter(file => file.endsWith('.css'));
  const offline = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" media="(prefers-color-scheme: light)" content="#FFFFFF"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0E1830"><meta name="color-scheme" content="light dark"><title>${escape(copy.offlineTitle)} — Juvanga</title>${styles.map(file => `<link rel="stylesheet" href="/${file}">`).join('')}</head><body class="static-page"><div class="page-glow" aria-hidden="true"></div><main class="shell page-intro support-page state-scene">${routes.offlineArt ?? ''}<h1>${escape(copy.offlineTitle)}</h1><p>${escape(copy.offlineDetail)}</p><p><a class="button" href="/courses">${escape(copy.catalogue)}</a></p><p><a class="text-link" href="/">${escape(copy.home)}</a></p></main></body></html>`;
  fs.writeFileSync(path.join(out, 'offline.html'), offline);
  const fileOf = url => path.join(out, url === '/' ? 'index.html' : path.extname(url) ? url.slice(1) : `${url.slice(1)}.html`);
  const pageHtml = routes.pages.map(fileOf).filter(file => fs.existsSync(file)).map(file => fs.readFileSync(file, 'utf8')).join('');
  const assets = ['assets', 'fonts'].flatMap(prefix => files(out, prefix)).filter(file => /\.(?:js|css|woff2)$/.test(file));
  const brand = files(out, 'brand').filter(file => /\.(?:svg|png|ico)$/.test(file)).map(file => `/${file}`);
  // JUV-138 (ADR-013 amendment): what every page needs is installed at once; the pages follow one at a time, in reading order.
  // Older course versions, address aliases, install icons and published media are kept only once opened.
  // theme.js applies a stored appearance before the first paint (JUV-124); it lives at the root, outside the hashed assets.
  const core = [...new Set(['/offline', ...['/', '/courses'].filter(url => routes.pages.includes(url)), '/favicon.ico', '/theme.js', ...assets.map(file => `/${file}`), ...brand.filter(url => pageHtml.includes(`src="${url}"`))])];
  const pages = [...new Set(routes.offline ?? routes.pages)].filter(url => !core.includes(url));
  const optional = [...new Set([...routes.pages, ...brand, '/manifest.webmanifest', ...(routes.media ?? [])])].filter(url => !core.includes(url) && !pages.includes(url)).sort();
  const source = fs.readFileSync(new URL('./public-worker.js', import.meta.url), 'utf8');
  const hash = createHash('sha256').update(source);
  const digests = {};
  for (const url of [...core, ...pages, ...optional]) {
    if (!url.startsWith('/') || url.includes('..') || /[?#]/.test(url)) throw new Error('Invalid public cache path');
    hash.update(url);
    if (optional.includes(url) && !fs.existsSync(fileOf(url))) continue;
    const bytes = fs.readFileSync(fileOf(url));
    hash.update(bytes);
    digests[url] = createHash('sha256').update(bytes).digest('hex').slice(0, 20);
  }
  const cacheName = `juvanga-public-${hash.digest('hex').slice(0, 20)}`;
  fs.writeFileSync(path.join(out, 'sw.js'), source.replace('__PUBLIC_CONFIG__', JSON.stringify({ cacheName, core, pages, optional, digests })));
  // JUV-122 (ADR-017): the budget covers the scripts a prerendered page loads at first. Chunks loaded later,
  // such as a future animation runtime, are reported apart and never count as initial.
  const pageFiles = routes.pages.map(route => route === '/' ? 'index.html' : `${route.slice(1)}.html`).filter(file => fs.existsSync(path.join(out, file)));
  const initialJs = new Set(['theme.js']);
  for (const file of pageFiles) {
    for (const match of fs.readFileSync(path.join(out, file), 'utf8').matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="\/(assets\/[^"?#]+\.js)"/g)) initialJs.add(match[1]);
  }
  const gzipBytes = files => files.reduce((sum, file) => sum + gzipSync(fs.readFileSync(path.join(out, file))).length, 0);
  const javascriptGzipBytes = gzipBytes([...initialJs]);
  const deferredJavascriptGzipBytes = gzipBytes(assets.filter(file => file.endsWith('.js') && !initialJs.has(file)));
  const homeHtml = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const homeImages = [...new Set([...homeHtml.matchAll(/<(?:img|link)[^>]+(?:src|href)="(\/[^\"]+\.(?:svg|png|ico))"/g)].map(match => match[1]))];
  const initialImageBytes = homeImages.reduce((sum, file) => sum + fs.statSync(path.join(out, file)).size, 0);
  if (javascriptGzipBytes > 250 * 1024 || initialImageBytes > 300 * 1024) throw new Error('Public build exceeds the JavaScript or initial-image budget');
  const report = { cacheName, javascriptGzipBytes, deferredJavascriptGzipBytes, javascriptBudgetBytes: 250 * 1024, initialImageBytes, initialImageBudgetBytes: 300 * 1024, coreCount: core.length, pageCount: pages.length, optionalCount: optional.length };
  console.log(`Public PWA: ${cacheName}; ${javascriptGzipBytes} bytes gzip initial JS; ${deferredJavascriptGzipBytes} bytes gzip deferred JS; ${initialImageBytes} bytes initial images; ${core.length} core files, then ${pages.length} pages; ${optional.length} kept once opened.`);
  return { cacheName, core, pages, optional, report };
}
