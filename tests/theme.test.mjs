import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { applyTheme, appliedTheme, readStoredTheme, storeTheme, themeChoices, themeKey } from '../apps/web/src/theme/theme.ts';
import { ratio, schemes } from '../scripts/contrast.mjs';

// JUV-124 (DEC-20, ADR-018): one stored appearance value, applied before the first paint.
const memory = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return { values, getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key) };
};
const refusing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('quota'); }, removeItem() { throw new Error('denied'); } };
const fakeRoot = () => {
  const meta = { content: 'light dark', setAttribute(name, value) { if (name === 'content') this.content = value; } };
  return { meta, root: { dataset: {}, ownerDocument: { querySelector: selector => selector === 'meta[name="color-scheme"]' ? meta : null } } };
};

test('only an exact stored light or dark value counts; anything else follows the device', () => {
  assert.deepEqual(themeChoices, ['auto', 'light', 'dark']);
  assert.equal(readStoredTheme(memory({ [themeKey]: 'dark' })), 'dark');
  assert.equal(readStoredTheme(memory({ [themeKey]: 'light' })), 'light');
  for (const value of ['auto', 'DARK', ' dark', '', '{"theme":"dark"}']) assert.equal(readStoredTheme(memory({ [themeKey]: value })), 'auto');
  assert.equal(readStoredTheme(memory()), 'auto');
  assert.equal(readStoredTheme(refusing), 'auto');
  assert.equal(readStoredTheme(null), 'auto');
});

test('choosing light or dark stores one key, automatic removes it, and refused storage is reported', () => {
  const storage = memory({ 'juvanga.reading-progress': '{"kept":true}' });
  assert.equal(storeTheme(storage, 'dark'), true);
  assert.deepEqual(Object.fromEntries(storage.values), { 'juvanga.reading-progress': '{"kept":true}', [themeKey]: 'dark' });
  assert.equal(storeTheme(storage, 'light'), true);
  assert.equal(storage.values.get(themeKey), 'light');
  assert.equal(storeTheme(storage, 'auto'), true);
  assert.deepEqual(Object.fromEntries(storage.values), { 'juvanga.reading-progress': '{"kept":true}' });
  assert.equal(storeTheme(refusing, 'dark'), false);
  assert.equal(storeTheme(null, 'dark'), false);
});

test('applying a choice sets html[data-theme] and the color-scheme meta; automatic restores both', () => {
  const { root, meta } = fakeRoot();
  applyTheme(root, 'dark');
  assert.deepEqual([root.dataset.theme, meta.content, appliedTheme(root)], ['dark', 'dark', 'dark']);
  applyTheme(root, 'light');
  assert.deepEqual([root.dataset.theme, meta.content, appliedTheme(root)], ['light', 'light', 'light']);
  applyTheme(root, 'auto');
  assert.deepEqual([root.dataset.theme, meta.content, appliedTheme(root)], [undefined, 'light dark', 'auto']);
  root.dataset.theme = 'sepia';
  assert.equal(appliedTheme(root), 'auto');
});

test('the boot script applies the same key before the application loads, and never throws', () => {
  const source = fs.readFileSync(new URL('../apps/web/public/theme.js', import.meta.url), 'utf8');
  assert.ok(source.includes(`'${themeKey}'`), 'theme.js and theme.ts must use the same key');
  assert.ok(source.length < 1024, 'theme.js blocks parsing: keep it small');
  const run = storage => {
    const { meta } = fakeRoot();
    const attributes = {};
    const document = { documentElement: { setAttribute: (name, value) => { attributes[name] = value; } }, querySelector: () => meta };
    const window = {};
    Object.defineProperty(window, 'localStorage', { get() { if (storage === 'blocked') throw new Error('SecurityError'); return storage; } });
    vm.runInNewContext(source, { window, document });
    return { theme: attributes['data-theme'], meta: meta.content };
  };
  assert.deepEqual(run(memory({ [themeKey]: 'dark' })), { theme: 'dark', meta: 'dark' });
  assert.deepEqual(run(memory({ [themeKey]: 'light' })), { theme: 'light', meta: 'light' });
  for (const storage of [memory(), memory({ [themeKey]: 'auto' }), memory({ [themeKey]: '<script>' }), refusing, 'blocked']) {
    assert.deepEqual(run(storage), { theme: undefined, meta: 'light dark' });
  }
});

test('the chosen and automatic dark token blocks must match, or the contrast check refuses to run', () => {
  const tokens = fs.readFileSync(new URL('../packages/design/tokens.css', import.meta.url), 'utf8');
  const { light, dark } = schemes(tokens);
  assert.equal(light.sand, '#FFFFFF');
  assert.equal(dark.sand, '#0E1830');
  assert.equal(dark.gold, light.gold);
  // Changing one value in only one of the two dark blocks is refused.
  const automatic = tokens.indexOf(':root:not([data-theme="light"])');
  const drifted = tokens.slice(0, automatic) + tokens.slice(automatic).replace('--color-sand: #0E1830;', '--color-sand: #0E1831;');
  assert.throws(() => schemes(drifted), /differ/);
  // Comments and spacing may differ.
  const spaced = tokens.slice(0, automatic) + tokens.slice(automatic).replace('--color-sand: #0E1830;', '--color-sand: #0E1830; /* night page */');
  assert.doesNotThrow(() => schemes(spaced));
  // The automatic copy must stay inside the device media query.
  assert.throws(() => schemes(tokens.replace('@media (prefers-color-scheme: dark)', '@media (min-width: 1px)')), /directly inside/);
});

// JUV-136 audit (DEC-38): small orange headings also sit on the light behind the first screen, at its strongest on phones.
test('light eyebrows keep 4.5:1 on the strongest point of the first-screen light', () => {
  const tokens = fs.readFileSync(new URL('../packages/design/tokens.css', import.meta.url), 'utf8');
  const { light } = schemes(tokens);
  const mix = tokens.match(/--eyebrow-color: color-mix\(in srgb, var\(--color-([a-z-]+)\) (\d+)%, var\(--color-([a-z-]+)\)\);/);
  const glow = tokens.match(/--sky-glow: rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\);/);
  assert.ok(mix && glow, 'the light eyebrow is a mix of two palette colours and the glow is one rgb value');
  const rgb = hex => hex.slice(1).match(/../g).map(part => parseInt(part, 16));
  const hex = values => '#' + values.map(value => Math.round(value).toString(16).padStart(2, '0')).join('');
  const share = Number(mix[2]) / 100, alpha = Number(glow[4]);
  const eyebrow = hex(rgb(light[mix[1]]).map((value, i) => value * share + rgb(light[mix[3]])[i] * (1 - share)));
  const behind = hex(rgb(light.white).map((value, i) => value * (1 - alpha) + Number(glow[i + 1]) * alpha));
  assert.ok(ratio(eyebrow, behind) >= 4.5, `${eyebrow} on ${behind} is ${ratio(eyebrow, behind).toFixed(2)}:1`);
});

test('the phone bars take the page colour of the device scheme, so their icons stay readable (JUV-139)', () => {
  const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const css = read('packages/design/tokens.css');
  const [light, dark] = [...css.matchAll(/--color-sand: (#[0-9A-F]{6});/gu)].map(match => match[1]);
  for (const file of ['apps/web/index.html', 'scripts/pwa.mjs']) {
    const tags = [...read(file).matchAll(/<meta name="theme-color" media="\(prefers-color-scheme: (light|dark)\)" content="(#[0-9A-F]{6})"/gu)].map(match => [match[1], match[2]]);
    assert.deepEqual(tags, [['light', light], ['dark', dark]], file);
  }
  assert.match(read('scripts/pwa.mjs'), new RegExp(`theme_color: '${light}'`, 'u'));
});
