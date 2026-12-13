import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { iconSvg, layouts, placedBox } from '../scripts/brand-icons.mjs';
import { appIcons } from '../scripts/pwa.mjs';

// JUV-131: app icons for phones, computers and browser tabs, derived from symbol B.
const publicFile = file => new URL(`../apps/web/public/${file.replace(/^\//u, '')}`, import.meta.url);

/** Decodes an 8-bit, non-interlaced RGBA or RGB PNG into its size and a pixel reader. */
function decodePng(data) {
  assert.equal(data.subarray(1, 4).toString(), 'PNG');
  let offset = 8, width = 0, height = 0, channels = 0;
  const idat = [];
  while (offset < data.length) {
    const length = data.readUInt32BE(offset), type = data.subarray(offset + 4, offset + 8).toString();
    const body = data.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      assert.equal(body[8], 8, '8-bit channels');
      assert.equal(body[12], 0, 'not interlaced');
      channels = { 2: 3, 6: 4 }[body[9]];
      assert.ok(channels, `colour type ${body[9]}`);
    }
    if (type === 'IDAT') idat.push(body);
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat)), stride = width * channels, pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x += 1) {
      const value = raw[y * (stride + 1) + 1 + x];
      const left = x >= channels ? pixels[y * stride + x - channels] : 0;
      const up = y ? pixels[(y - 1) * stride + x] : 0;
      const corner = y && x >= channels ? pixels[(y - 1) * stride + x - channels] : 0;
      const paeth = () => {
        const estimate = left + up - corner, a = Math.abs(estimate - left), b = Math.abs(estimate - up), c = Math.abs(estimate - corner);
        return a <= b && a <= c ? left : b <= c ? up : corner;
      };
      const predictor = [0, left, up, (left + up) >> 1, paeth()][filter];
      pixels[y * stride + x] = (value + predictor) & 0xff;
    }
  }
  const alpha = (x, y) => channels === 4 ? pixels[(y * width + x) * 4 + 3] : 255;
  return { width, height, alpha };
}
const png = file => decodePng(fs.readFileSync(publicFile(file)));

test('the manifest declares rounded and maskable icons at 192 and 512 px, and each file has that size', () => {
  assert.deepEqual(appIcons.map(icon => `${icon.purpose} ${icon.sizes}`), ['any 192x192', 'maskable 192x192', 'any 512x512', 'maskable 512x512']);
  for (const icon of appIcons) {
    const { width, height } = png(icon.src);
    assert.equal(`${width}x${height}`, icon.sizes, icon.src);
  }
  const apple = png('brand/apple-touch-icon.png');
  assert.deepEqual([apple.width, apple.height], [180, 180]);
});

test('Android and Apple icons are opaque squares; the computer icon has transparent corners around an opaque tile', () => {
  for (const file of ['brand/icon-maskable-192.png', 'brand/icon-maskable-512.png', 'brand/apple-touch-icon.png']) {
    const image = png(file);
    for (let y = 0; y < image.height; y += 1) for (let x = 0; x < image.width; x += 1) assert.equal(image.alpha(x, y), 255, `${file} ${x},${y}`);
  }
  for (const file of ['brand/icon-192.png', 'brand/icon-512.png']) {
    const image = png(file), last = image.width - 1;
    for (const [x, y] of [[0, 0], [last, 0], [0, last], [last, last]]) assert.equal(image.alpha(x, y), 0, `${file} corner ${x},${y}`);
    assert.equal(image.alpha(image.width >> 1, image.height >> 1), 255, `${file} centre`);
  }
});

test('the symbol stays inside the Android safe zone and clear of every edge', () => {
  // Safe zone: a centred circle whose radius is 40% of the icon width (web.dev, read 2026-12-13).
  const maskable = layouts.maskable, box = placedBox(maskable), centre = maskable.size / 2;
  for (const [x, y] of [[box.left, box.top], [box.right, box.top], [box.left, box.bottom], [box.right, box.bottom]]) {
    assert.ok(Math.hypot(x - centre, y - centre) <= 0.4 * maskable.size, `corner ${Math.round(x)},${Math.round(y)}`);
  }
  // iOS rounds the touch icon itself: at least a fifth of the width stays clear on every side.
  const apple = placedBox(layouts.apple);
  assert.ok(Math.min(apple.left, apple.top, layouts.apple.size - apple.right, layouts.apple.size - apple.bottom) >= 0.2 * layouts.apple.size);
  // On computers the symbol keeps a fifth of the tile clear above and below.
  const any = layouts.any, tile = placedBox(any), edge = any.size / 2 - any.tile * any.size, side = 2 * any.tile * any.size;
  assert.ok(Math.min(tile.top - edge, any.size - edge - tile.bottom) >= 0.2 * side);
});

test('the committed SVG sources are those the generator writes', () => {
  const sources = { any: 'juvanga-app-icon.svg', maskable: 'juvanga-app-icon-maskable.svg', apple: 'juvanga-apple-touch-icon.svg', favicon: 'juvanga-favicon.svg', favicon16: 'juvanga-favicon-16.svg' };
  for (const [name, file] of Object.entries(sources)) assert.equal(fs.readFileSync(publicFile(`brand/${file}`), 'utf8'), iconSvg(layouts[name]), file);
});

test('the favicon holds 16, 32 and 48 px images, and every page links it with the SVG and Apple icons', () => {
  const ico = fs.readFileSync(publicFile('favicon.ico'));
  assert.deepEqual([ico.readUInt16LE(0), ico.readUInt16LE(2)], [0, 1]);
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, index) => {
    const entry = 6 + 16 * index, start = ico.readUInt32LE(entry + 12), image = decodePng(ico.subarray(start, start + ico.readUInt32LE(entry + 8)));
    assert.equal(image.width, ico[entry]);
    return image.width;
  });
  assert.deepEqual(sizes, [16, 32, 48]);
  const template = fs.readFileSync(new URL('../apps/web/index.html', import.meta.url), 'utf8');
  for (const link of ['<link rel="icon" href="/favicon.ico" sizes="32x32" />', '<link rel="icon" href="/brand/juvanga-favicon.svg" type="image/svg+xml" />', '<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />']) {
    assert.ok(template.includes(link), link);
    assert.ok(fs.existsSync(publicFile(link.match(/href="([^"]+)"/u)[1])), link);
  }
});

test('the brand provenance record lists every brand file with its current hash', () => {
  const record = JSON.parse(fs.readFileSync(publicFile('brand/manifest.json'), 'utf8'));
  const files = fs.readdirSync(publicFile('brand')).filter(file => file !== 'manifest.json').sort();
  assert.deepEqual(Object.keys(record.files).sort(), files);
  for (const file of files) assert.equal(record.files[file].sha256, createHash('sha256').update(fs.readFileSync(publicFile(`brand/${file}`))).digest('hex'), file);
});
