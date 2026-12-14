# JUV-122 — Living learner with Motion

Owner: Claude · Branch: `feat/JUV-122-living-learner`, which stacks on `feat/JUV-122-rive-preparation` and the unpushed `docs/JUV-121-deployment-evidence` · Date: 2026-12-13 · Status: `done` with owner approval (2026-12-14).

## Owner decisions

1. Asked whether to add Rive before the file existed, the owner chose "Préparer, intégrer à l'arrivée du fichier" ([DEC-25](../product/DECISIONS.md#dec-25-rive-integration-waits-for-the-animation-file--2026-12-13)).
2. The owner then asked whether Rive's Free plan would cause a branding problem. Claude read Rive's plan pages: Free exports play a Rive splash screen ([plan facts](../SOURCES.md#juv-122-rive-plan-facts--2026-12-13)).
3. The owner replied "Nous ne pouvons pas utiliser RIVE dans ce cas", then chose "Oui, abandonne Rive et anime l'apprenante avec Motion" ([DEC-26](../product/DECISIONS.md#dec-26-rive-dropped-the-learner-is-animated-with-motion--2026-12-13)).

## What changed

- **Preparation commits, kept:**
  - `scripts/pwa.mjs` reports initial and deferred JavaScript apart; the 250 KiB budget covers the scripts that prerendered pages load at first;
  - SECURITY.md now also lists the install-invitation refusal that JUV-121 added to local progress.
- **Rive records:** ADR-017 is rejected. The asset brief and owner action 5 are marked as superseded or withdrawn and kept as records. No Rive code ever reached the site.
- **The learner:** `components/learner-motion.ts` drives the existing learner with Motion's `useAnimateMini` ([MOTION](../design/MOTION.md#living-learner-juv-122-2026-12-13)).
  - On the home loop she waves once when the loop is in view, and again on mouse hover or tap.
  - In each lesson recap except the last, a small learner cheers once in view.
  - `illustrations.tsx` gains movable eyes, a hidden raised arm and a `ref` on `LearnerScene`.
- **Unchanged:** no new dependency, no CSP change and no new product copy.

## Acceptance criteria

- [x] **Initial JavaScript within budget, deferred reported apart:** 196,465 bytes gzip initial after the audit (194,485 before JUV-122; +1,980), 0 deferred, budget 256,000.
- [x] **Greeting and cheer; nothing repeats by itself:** browser test, the home check waits 2.5 s after the greeting. Frame captures at 360 px (light) and 1280 px (dark).
- [x] **At rest with reduced motion, without JavaScript and in prerendered pages; the logo never moves:** browser tests. The animated parts belong to the learner, not to the logo.
- [x] **No CSP change and no violation:** the new tests run under the production CSP header and record no violation. No inline `style` attribute appears in prerendered SVG.
- [x] **Owner review of the motion:** approved by the owner on 2026-12-14 (below).

## Evidence

All on 2026-12-13 with Node 24.

- **Motion commit (`b09d2fd`):**
  - `npm run verify`: passed, 134 unit tests;
  - `test:e2e`: 73 passed (69 plus 4 new);
  - `test:reader`: 33 passed after the fix below.
- **After the audit:**
  - `npm run verify`: passed, 134 unit tests, with the budget report above.
  - `PLAYWRIGHT_CHANNEL=chrome npm run test:reader`: 33 passed, then `npm run build` restored the public build.
  - `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`, first run: 76 passed, 2 failed.
    - The new hover test sampled the arm before the page transition had brought the home page back. The test now waits for the drawing.
    - "every public control… at 360px" timed out after 4 minutes, waiting for network idle; it usually takes about 50 s. The trace was overwritten by the next suite, so the cause is unknown. It passed in four reruns (49 to 51 s).
  - `learner-motion.spec.ts`: 9 passed.
  - `test:e2e`, second full run: 78 passed.
- Frame captures: a scratchpad script on a local preview, outside the repository. Both runs logged no page errors. After each wave the arm opacity is back to 0 and the hand opacity to 1.
- Preparation commits, before the Motion work: `npm run verify` passed with 134 unit tests, `test:e2e` passed 69 tests, `test:reader` passed 33, and the build matched the live site file for file (90 files).

## Pre-existing unstable test, fixed

- **Symptom:** in `reader.spec.ts`, "entire course by keyboard… at 360px" failed 2 of 3 full `test:reader` runs. Axe reported low contrast on the lesson 3 warning note.
- **Cause:** notes fade in as they enter from the bottom edge, through a scroll-driven animation. Depending on font timing, that note can sit half-transparent at the edge when axe runs.
- **Not caused by this ticket:** on `b574d3c`, before the Motion work, the test failed 2 of 8 repeated runs (`--repeat-each 8`, in a temporary worktree). With this branch, before the fix, it failed 4 of 8. The note sits above the recap, so the recap learner does not move it.
- **Fix:** the test runs axe with reduced motion, as `visual-polish.spec.ts` already does, then restores normal motion. It then passed 16 of 16 repeated runs at both widths, and the full reader suite passed.

## Audit and fixes — 2026-12-13

The owner asked for an audit of the animated learner, with improvements where needed. All points below come from reading the code and measuring in Chrome. None was reported by a user.

| # | Finding | Fix |
| --- | --- | --- |
| 1 | Motion's `useReducedMotion` reads the preference once, at mount. Turning reduced motion on during a visit did not stop hover or tap waves; checked in the installed source. | The preference is read when each movement starts, as `haptic.ts` does. |
| 2 | A page opened in a background tab never greeted: the observer gave up while the tab was hidden. | The greeting waits until the loop is in view and the tab is visible, and leaving the loop first cancels the pending start. |
| 3 | The greeting replayed on every return to the home page during a visit. | It plays by itself once per page load; a click or a tap still replays it. |
| 4 | Every mouse pass over her replayed the wave, which could distract while reaching the buttons. | A hover replays it at most once every 5 s after the last wave. |
| 5 | A pointer press started the wave, so a scroll gesture starting on her made her wave. | A click or a tap starts it instead. |
| 6 | The cheer could start while she sat at the very bottom edge, before the reader looked there. The specification, unlike Chrome, also reports an element as soon as one pixel shows. In Chrome, 50% visible did not trigger it (measured); Firefox and Safari were not tested. | She cheers when at least 90% shows, above the bottom fifth of the screen. The ratio is checked in code, so every browser behaves the same. |
| 7 | On phones the recap title wrapped to three lines beside her (seen on the 360 px capture). | Where the title would get narrower than 16rem, she moves above it. At 320 to 1,280 px the title keeps one or two lines: she is above it up to 414 px and beside it from 480 px (measured). |

- **Not changed:** the lesson page remounts for each lesson (`key={page.path}`), so the recap learner never keeps a previous lesson's pose.
- **New browser tests:** in `learner-motion.spec.ts`, 9 scenarios now, one for each fix above.
- **Size:** 196,465 bytes gzip initial JavaScript after the fixes, 165 more.

## CI failure after the merge — 2026-12-13

- **Symptom:** after `main` was pushed at `01f5ff8`, GitHub's `verify` job failed in `npm run test:e2e`; `npm run verify` itself passed. The job log needs admin rights, so it was not read.
- **Reproduced locally** with Playwright's own Chromium 158 (build 1254), the browser CI uses; local runs had used the installed Chrome 148. "the recap title keeps two lines at most…" failed at 320 px with three lines.
- **Cause:** at 320 px the recap title has 230 px. "Ce que vous venez" measures about 227 px in Chrome 148 and 231 px in Chromium 158, so the title wraps once more.
- **Fix:** below 360 px the recap card keeps 16 px side padding instead of 24 px, which leaves 246 px. The learner-motion tests then passed in both browsers.
- **Checks on the fix:** the full `test:e2e` passed 82 tests in Chromium 158 without `PLAYWRIGHT_CHANNEL`, as CI runs it. `npm run verify` passed (144 unit tests), `test:reader` passed 33 with Chrome, then `npm run build` restored the public build.

## Owner approval — 2026-12-14

The owner wrote: "JUV-122, 130 et 131 ont ete relu et valides par moi seul." This is owner-reported review by the owner alone; no other person reviewed the ticket. The devices and browsers used for the review were not reported.

## Not verified

- Real phones, Safari/iOS, Firefox, screen readers, throttled CPU. System Firefox is a snap package: in headless mode it timed out without producing a capture, so finding 6 was not reproduced there.
- Whether hover replays feel intrusive on desktop: the owner approved the motion, but did not say whether they checked hover on a desktop.
