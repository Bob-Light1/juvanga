# ADR-017 — Rive learner animation, loaded late, with the SVG learner as fallback

- Date: 2026-12-13
- Status: rejected on 2026-12-13 ([DEC-26](../../product/DECISIONS.md#dec-26-rive-dropped-the-learner-is-animated-with-motion--2026-12-13)); see the [rejection note](#rejection--2026-12-13). It was proposed on the same day, with preparation adopted and integration waiting for the animation file ([DEC-25](../../product/DECISIONS.md#dec-25-rive-integration-waits-for-the-animation-file--2026-12-13)).
- Owner: Claude, for the project owner's frontend plan approved on 2026-12-10 ("Rive retenu").
- Related tickets: JUV-118 (learner poses), JUV-120 (home hero), JUV-122.

## Context and constraints

The approved frontend plan chose Rive for a living learner in the home hero. The site must keep these properties:
- Prerendered pages are complete without JavaScript, and reduced motion stops every movement ([MOTION](../../design/MOTION.md)).
- The content security policy is `script-src 'self'`, with no inline script and no third-party origin ([SECURITY](../SECURITY.md)).
- Initial-route JavaScript stays within 250 KiB gzip ([QUALITY](../../delivery/QUALITY.md)).
- The public site works offline from an exact snapshot ([ADR-013](013-public-offline.md)).
- The logo symbol is never animated in a loop. The mascot is the learner, not the logo ([BRAND](../../design/BRAND.md)).

The animation file does not exist yet. Only the owner can author or commission it in the Rive editor.

## Decision

**Now (preparation):**
- The PWA build reports initial and deferred JavaScript separately. The 250 KiB budget applies to the scripts that prerendered pages load at first.
- The [asset brief](../../design/RIVE-ASSET.md) tells the owner, or an animator, what to deliver.
- Nothing is added to the shipped site: no runtime, no CSP change, no new file.

**When the owner supplies the `.riv` file and its licence:**
- **Runtime:** `@rive-app/canvas-lite`, pinned to an exact version and installed only then. Its README (consulted 2026-12-13) says this build does not render Rive Text or play audio, which the brief excludes anyway. Version 2.59.0 is MIT-licensed.
- **Self-hosting:** the runtime's WebAssembly file is served from the site's own origin. How to point the runtime at it is checked against the installed version at integration. `connect-src 'self'` stays unchanged, and no CDN is used.
- **CSP:** `script-src 'self' 'wasm-unsafe-eval'`. Compiling WebAssembly needs this keyword; `'unsafe-eval'` stays forbidden. The change goes into `public/_headers`, SECURITY.md and the tests that read the CSP.
- **Loading:** a `RiveStage` component renders the current SVG learner in the prerendered HTML. After hydration and `requestIdleCallback`, it imports the runtime with `import()` only when all of these hold:
  - reduced motion is off;
  - Save-Data is off;
  - the device is online.
  Any failure or a load over a few seconds keeps the SVG, with no visible error.
- **States:** idle breathing, a short wave on pointer or touch, and one celebration at the end of a lesson. No loop on the logo, no sound.
- **Offline:** the runtime chunk, the WebAssembly file and the `.riv` file go into the optional cache, never the precache. Offline without them, the SVG shows.
- **Budget:** the runtime is a deferred chunk. Its size, the WebAssembly size and the `.riv` size, with a cap of 60 KB for the `.riv` file, are recorded at integration.

## Alternatives

- **SVG and CSS only (current):** no dependency and no CSP change, but limited to simple loops, with no state machine.
- **Lottie:** JSON animations played by a JavaScript player, with no WebAssembly. Files are often larger, and interactive states need extra tooling. Not re-measured for this decision.
- **Rive now, before the file exists:** rejected by the owner on 2026-12-13 (DEC-25). It would weaken the CSP and add a runtime with no visible benefit.

## Consequences

- Until the file arrives, the site is unchanged and JUV-122 is blocked on the owner.
- At integration, the CSP gains `'wasm-unsafe-eval'` on every page. This is a real loosening: any script already allowed on the origin could compile WebAssembly. The page still accepts scripts only from the site itself.
- The repository grows by the runtime package, about 3.4 MB unpacked for version 2.59.0 according to the npm registry.

## Validation

- Now: unit tests for the initial/deferred split and the budget failure (`tests/pwa-budget.test.mjs`), plus `npm run verify`.
- At integration, browser scenarios:
  - runtime blocked: the SVG stays and no error shows;
  - runtime allowed: the canvas replaces the SVG after idle;
  - reduced motion and Save-Data: the runtime is never requested;
  - offline: the SVG shows;
  - CSP: no violation in the console.

## Migration and rollback

Integration adds the package, the component, the CSP keyword and the cache entries in one change. Rollback removes the component and the CSP keyword and rebuilds; the SVG learner never left the prerendered HTML.

## Rejection — 2026-12-13

Rive's Free plan exports play a Rive splash screen; only a paid plan removes it ([plan facts](../../SOURCES.md#juv-122-rive-plan-facts--2026-12-13)). The owner would not show another brand on the home page, and chose to animate the existing SVG learner with Motion ([DEC-26](../../product/DECISIONS.md#dec-26-rive-dropped-the-learner-is-animated-with-motion--2026-12-13)).

- Kept: the initial/deferred JavaScript report in `scripts/pwa.mjs` and its tests.
- Dropped: the Rive runtime, the `'wasm-unsafe-eval'` CSP change, the asset brief and the owner action. None of them had reached the shipped site.
- Motion is already in the stack ([MOTION.md](../../design/MOTION.md)). Animating an SVG that is already shipped is not a structural change, so no new ADR is needed. The behaviour is recorded in MOTION.md under "Living learner".
