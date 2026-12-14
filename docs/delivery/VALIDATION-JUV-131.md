# JUV-131 — Rounded and maskable app icons

Owner: Claude · Branch: `feat/JUV-131-app-icons`, stacked on `feat/JUV-130-sharing-fixes` · Date: 2026-12-13 · Status: `done` with owner approval (2026-12-14).

## Owner request

"Ameliore les icones de Presentation de l'application Juvanga, sur telephone et sur Desktop... Je les trouve trop carrees... Propose des icones plus professionnelles." The same message asked Claude to commit, merge into `main`, push and delete the branches no longer needed ([DEC-28](../product/DECISIONS.md#dec-28-rounded-and-maskable-app-icons--2026-12-13)).

## Before

- One full-bleed square icon at 192 and 512 px, declared with the purpose `any`. Android shows such an icon shrunk on a white background ([facts](../SOURCES.md#juv-131-app-icon-facts--2026-12-13)).
- No Apple touch icon was declared.
- Computers and browser tabs showed hard square corners.

## What changed

- `scripts/brand-icons.mjs` (`npm run brand:icons`) draws every icon from symbol B, whose drawing, proportions and colours are unchanged. It writes the SVG sources and rasterizes the PNG and ICO files with Chrome. The build only copies the results.
- Computers and browsers: a night superellipse tile with transparent corners and a 6% margin (`icon-192.png`, `icon-512.png`).
- Android: separate maskable icons (`icon-maskable-192.png`, `icon-maskable-512.png`). The symbol stays inside the safe zone, so each launcher crops its own shape.
- iPhone and iPad: `apple-touch-icon.png`, 180 px and opaque.
- Browser tabs: a rounded SVG favicon, and an ICO with 16, 32 and 48 px images. The 16 px image has a heavier stroke.
- `manifest.webmanifest` declares the four PNG icons. Every page links the ICO, the SVG favicon and the Apple touch icon. The offline cache holds all of them.
- `brand/manifest.json` records every brand file's SHA-256. [BRAND](../design/BRAND.md#selected-logo) describes the icon set.

## Acceptance criteria

- [x] **Symbol B unchanged:** same path, sun, stroke and colours as `juvanga-symbol.svg`. Only its placement and size change per platform.
- [x] **Maskable safe zone; opaque Android and Apple icons:** `tests/brand-icons.test.mjs` decodes every PNG and checks it.
- [x] **Every page links the icons:** the unit test reads the page template. The built home and catalogue pages carry the three links.
- [x] **Owner review:** approved by the owner on 2026-12-14 (below).

## Evidence

All on 2026-12-13 with Node 24.

- `npm run verify`: passed, 144 unit tests (6 new). Initial images 23,506 bytes, against 21,141 before and a 300 KiB budget. 75 public resources (68 before); JavaScript unchanged at 197,091 bytes gzip.
- Chrome's `Page.getAppManifest` on a local preview reported no manifest error. `Page.getInstallabilityErrors` reported only `in-incognito`, which is expected in a test browser. All seven icon files answered 200 with the right content type.
- Before/after sheet: a scratchpad page simulating Android launcher shapes, the iOS mask, a desktop dock and taskbar, and browser tabs in light and dark. Checked by eye; it is kept outside the repository.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`: 82 passed in 10.8 min. The brand asset check now loads the computer, Android, Apple and SVG icons.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:reader`: 33 passed, then `npm run build` restored the public build (same cache name as in `verify`).
- Running `npm run brand:icons` a second time produced byte-identical files, provenance record included.

## Owner approval — 2026-12-14

The owner wrote: "JUV-122, 130 et 131 ont ete relu et valides par moi seul." This is owner-reported review by the owner alone; no other person reviewed the ticket. The devices and browsers used for the review were not reported.

## Not verified

- Real Android launchers, iPhone and iPad home screens, Windows, macOS and ChromeOS installs.
- Whether an already installed app picks up the new icons: browsers refresh installed icons on their own schedule.
