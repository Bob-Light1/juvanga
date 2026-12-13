// JUV-131: app icons derived from symbol B (ADR-003), one layout per platform.
// - "any" icons (desktop installs, browsers): a rounded tile with a small margin and transparent corners.
// - "maskable" icons (Android): a full-bleed tile; the symbol stays inside the safe zone, a centred circle
//   whose radius is 40% of the icon width, so any launcher shape can crop the rest.
// - Apple touch icon (iPhone, iPad): a full-bleed opaque square; iOS rounds the corners itself.
// - Favicon: a rounded tile that fills the canvas, with a heavier stroke drawn for 16 px.
// `npm run brand:icons` writes the SVG sources and rasterizes the PNG and ICO files with the Playwright
// Chromium already used by the browser tests (`PLAYWRIGHT_CHANNEL=chrome npm run brand:icons`). The build only
// copies the results; it never runs this script.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

export const colors = { night: '#14213D', sand: '#FBF3E4', gold: '#F5B82E' };
// Symbol B in its own 140-unit grid, as in juvanga-symbol.svg: the J stroke and the sun.
const jPath = 'M82 42 V84 Q82 104 62 104 Q46 104 42 90';
// Bounding box of the J (stroke 14, round caps) and the sun: x 35..93, y 15..111.
export const symbolBox = { left: 35, top: 15, width: 58, height: 96 };
// The stem and the sun carry the weight on the right: the symbol is centred 2 units right of its box centre,
// so that the drawing looks centred rather than measures centred.
const optical = { x: symbolBox.left + symbolBox.width / 2 + 2, y: symbolBox.top + symbolBox.height / 2 };

const round = value => Number(value.toFixed(3));

/** Pixel box of the symbol once placed: used by the tests to check margins and the maskable safe zone. */
export function placedBox({ size, symbol }) {
  const scale = (symbol * size) / symbolBox.height;
  const left = size / 2 + (symbolBox.left - optical.x) * scale;
  const top = size / 2 + (symbolBox.top - optical.y) * scale;
  return { left, top, right: left + symbolBox.width * scale, bottom: top + symbolBox.height * scale };
}

/** A superellipse, |x|^n + |y|^n = 1: corners that curve continuously, like system app icons. */
export function squircle(center, radius, exponent = 5, steps = 192) {
  const points = Array.from({ length: steps }, (_, index) => {
    const angle = (index / steps) * 2 * Math.PI;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return [center + radius * Math.sign(cos) * Math.abs(cos) ** (2 / exponent), center + radius * Math.sign(sin) * Math.abs(sin) ** (2 / exponent)];
  });
  return `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`;
}

/**
 * Every layout, in canvas pixels. `symbol` is the symbol height as a share of the canvas; `tile` is the tile's
 * half-width as a share of the canvas, `null` for a full-bleed square.
 */
export const layouts = {
  any: { size: 512, tile: 0.44, exponent: 5, symbol: 0.45, stroke: 14, sun: 11 },
  maskable: { size: 512, tile: null, symbol: 0.5, stroke: 14, sun: 11 },
  apple: { size: 180, tile: null, symbol: 0.52, stroke: 14, sun: 11 },
  favicon: { size: 64, tile: 0.5, exponent: 4, symbol: 0.7, stroke: 14, sun: 11 },
  favicon16: { size: 16, tile: 0.5, exponent: 4, symbol: 0.74, stroke: 17, sun: 12.5 },
};

export function iconSvg({ size, tile, exponent, symbol, stroke, sun }) {
  const scale = (symbol * size) / symbolBox.height;
  const background = tile === null
    ? `<rect width="${size}" height="${size}" fill="${colors.night}"/>`
    : `<path d="${squircle(size / 2, tile * size, exponent, size < 100 ? 96 : 192)}" fill="${colors.night}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${background}`
    + `<g transform="translate(${round(size / 2)} ${round(size / 2)}) scale(${round(scale)}) translate(${-optical.x} ${-optical.y})">`
    + `<path d="${jPath}" fill="none" stroke="${colors.sand}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<circle cx="82" cy="26" r="${sun}" fill="${colors.gold}"/></g></svg>\n`;
}

/** An ICO file holding PNG images, which every current browser reads. */
export function icoFile(pngs) {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, index) => {
    const entry = 6 + 16 * index;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map(png => png.data)]);
}

async function main() {
  const { chromium } = await import('@playwright/test');
  const publicDir = fileURLToPath(new URL('../apps/web/public/', import.meta.url));
  const brand = path.join(publicDir, 'brand');
  const sources = { any: 'juvanga-app-icon.svg', maskable: 'juvanga-app-icon-maskable.svg', apple: 'juvanga-apple-touch-icon.svg', favicon: 'juvanga-favicon.svg', favicon16: 'juvanga-favicon-16.svg' };
  for (const [name, file] of Object.entries(sources)) fs.writeFileSync(path.join(brand, file), iconSvg(layouts[name]));
  // Same browser choice as the browser tests: PLAYWRIGHT_CHANNEL=chrome uses the installed Chrome.
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
  const render = async (name, size) => {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    const source = Buffer.from(iconSvg(layouts[name])).toString('base64');
    await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent"><img alt="" width="${size}" height="${size}" style="display:block" src="data:image/svg+xml;base64,${source}"></body></html>`);
    await page.locator('img').evaluate(image => image.decode());
    const data = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
    await page.close();
    return data;
  };
  try {
    const outputs = [['any', 192, 'icon-192.png'], ['any', 512, 'icon-512.png'], ['maskable', 192, 'icon-maskable-192.png'], ['maskable', 512, 'icon-maskable-512.png'], ['apple', 180, 'apple-touch-icon.png']];
    for (const [name, size, file] of outputs) fs.writeFileSync(path.join(brand, file), await render(name, size));
    const ico = [{ size: 16, data: await render('favicon16', 16) }, { size: 32, data: await render('favicon', 32) }, { size: 48, data: await render('favicon', 48) }];
    fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoFile(ico));
  } finally {
    await browser.close();
  }
  // The provenance record lists every brand file with its SHA-256 (ADR-003).
  const recordFile = path.join(brand, 'manifest.json');
  const record = JSON.parse(fs.readFileSync(recordFile, 'utf8'));
  record.files = Object.fromEntries(fs.readdirSync(brand).filter(file => file !== 'manifest.json').sort()
    .map(file => [file, { sha256: createHash('sha256').update(fs.readFileSync(path.join(brand, file))).digest('hex') }]));
  fs.writeFileSync(recordFile, JSON.stringify(record, null, 2) + '\n');
  console.log('Brand icons and their hashes written to apps/web/public.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
