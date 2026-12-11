# JUV-118 — Visual polish, page transitions, dark scheme and illustrations

Owner: Claude. Branch: `feat/JUV-118-visual-polish` (stacked on the unmerged `docs/JUV-117-closure` branch). Date: 2026-12-10.
Scope: the frontend plan the owner approved on 2026-12-10, first ticket of JUV-118 to JUV-122. Design records: [BRAND.md](../design/BRAND.md#dark-scheme-and-illustrated-states--2026-12-10) and [MOTION.md](../design/MOTION.md).

## Delivered behavior

- **Page transitions:** React's `<ViewTransition>` wraps the page content in `App.tsx`. Focus and scroll now move in a layout effect, so the browser captures the new page already at the top. Page metadata still updates in a passive effect.
- **Dark scheme:**
  - Token overrides are in `packages/design/tokens.css`, with the new `--color-on-gold` token for text on gold.
  - Six gold surfaces now use that token in both schemes.
  - `scripts/contrast.mjs` checks all 17 pairs in each scheme (34 checks).
  - The header uses a `<picture>` that switches to the dark lockup.
  - `index.html` declares `color-scheme: light dark`.
- **Illustrations:**
  - `components/illustrations.tsx` holds `Learner`, extracted from the loop without visual change, and `LearnerScene` with four poses.
  - The scenes appear on the not-found page, the missing lesson, the empty catalogue, the empty resume and the course end, which replaces the former sun drawing.
  - The offline page, written by `scripts/pwa.mjs`, gets the same drawing rendered on the server.
- **Micro-interactions:**
  - A pressed scale on buttons, demo buttons and quiz options.
  - A `haptic()` helper used on a right quiz answer, on a completed quiz and on a fully self-assessed exercise.
- **Typography:** balanced headings, `text-wrap: pretty` paragraphs, a fluid `h3` and tabular numerals in step, score, minute and price figures.
- **Image placeholder:** reserved automatic-image space shows a soft tint until the picture arrives.
- **No new dependency:** course content, the light palette, the symbol and the fonts are unchanged.

## Reproducible validation

All commands ran on Node 24.22.3 (nvm). The host default is Node 20.

**Weight:**
- Public gzipped JavaScript is 171,845 bytes, against 170,636 before (+1,209), for a budget of 256,000.
- Initial images are unchanged at 12,576 bytes. There are 51 public resources.
- Slow 4G home: LCP 828 ms, CLS 0.033.

**Automated suites:**
- `npm run verify` passed: docs, course, contrast in both schemes, 107 unit tests, lint, strict TypeScript and build. It includes a new unit test checking every pair in the light and dark schemes.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` passed 31 scenarios. The six new ones in `tests/browser/visual-polish.spec.ts` cover:
  - axe and no horizontal overflow in the dark scheme on home, catalogue, course, lesson, progress and not-found, at 360 px and 1280 px;
  - the dark lockup;
  - light scheme parity;
  - view transitions actually starting, with focus, scroll and history preserved, in normal and reduced motion;
  - decorative scenes with and without JavaScript, and on the offline page.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:reader` then passed 30 scenarios. Two of them are new: quiz vibration with normal motion (`[12, [12, 70, 18]]`) and with reduced motion (none).

**Pre-existing flaky test, fixed:**
- In `living.spec.ts`, "step, compact progress…" ran axe while a diagram that keyboard focus had scrolled into view was still fading in.
- On the base commit, with the changes stashed, it failed 5 out of 5 runs on the current headless Chrome 148, so the problem existed before this ticket.
- The test now waits for finite, time-based animations before running axe. It then passed 6 out of 6 runs (`--repeat-each 6`) and in the full suite.

**Screenshots:** in light and dark schemes at 390 px, the not-found page and the course end were inspected. The course-end halo was changed to a ring of gold dots after the first look. The dark screenshots of all public pages are produced by the browser suite under `test-results/`.

## Owner phone review and fix — 2026-12-11

**Owner report (owner statement, not reproduced on their device):** on a phone, pressed buttons work, but the background and the text seemed to overflow for about a second, then settled.

**Reproduction:** Chrome 148 headless with the Pixel 7 profile on the local preview, animations slowed 25 times through the DevTools protocol, frames captured during a page change. Two cases: home to catalogue, and "Suivant" at the bottom of a lesson (scroll position 9,880 px). The frames showed three defects in the first transition:
- the page snapshot slid from the old scroll position to the top;
- it was painted over the fixed tab bar and the footer;
- both pages were half transparent at the same time, because the old page faded out in 120 ms while the new one took 240 ms.

**Fix:** in `styles.css`, the frame (root), the old page and the phone tab bar switch at once. Only the new page body fades in and rises 8 px in 200 ms. Below 700 px, the tab bar has its own `view-transition-name` (`juv-tabs`), so it stays above the incoming page. The rule is recorded in [MOTION.md](../design/MOTION.md).

**Evidence:**
- Frames captured after the fix show the header and tab bar steady and the content fading in place, with no sliding or overlap.
- The page-change test in `visual-polish.spec.ts` now records every animation the transition runs. With normal motion, only `juv-page-in` on the new page may run; with reduced motion, none.
- With the old transition CSS restored temporarily, that test failed. The fix was then restored.
- `npm run verify` passed (107 unit tests). `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` passed 31 scenarios, then `test:reader` passed 30.
- Public gzipped JavaScript is unchanged at 171,845 bytes.
- Headless captures taken while the browser prepares a transition are blank, before and after the fix. A real browser keeps the old page on screen during that phase; this was not checked on a phone.

**Audit of the rest of JUV-118, same day:** no other defect found. The audit covered:
- the pressed-state transitions, which keep the original button and quiz-option transitions;
- the haptic triggers, which match the visible feedback;
- the dark-scheme surfaces and hard-coded colors;
- the illustration markup, scripts and tests.

Two gaps remain:
- the exercise vibration is not covered by a browser test;
- an installed app in the dark scheme still opens on the sand splash colour from the manifest, which cannot vary by scheme.

## Not verified

- **Owner review:** on 2026-12-11 the owner approved the report ("Compte rendu validé") and asked for a commit, a merge and a push. The ticket is `done`. This is an owner statement: the owner did not say whether they checked page changes on their phone again after the fix.
- **Not tested:** physical devices, Safari/iOS and Firefox, screen readers and throttled CPU.
- **Actual vibration:** it was checked through an instrumented `navigator.vibrate` only, not felt on a real phone.
- **Remote deployment:** the branch is not merged.
