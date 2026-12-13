# JUV-122 — Living learner with Motion

Owner: Claude · Branch: `feat/JUV-122-living-learner`, which stacks on `feat/JUV-122-rive-preparation` and the unpushed `docs/JUV-121-deployment-evidence` · Date: 2026-12-13 · Status: `in_review`, awaiting the owner's review of the motion.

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

- [x] **Initial JavaScript within budget, deferred reported apart:** 196,300 bytes gzip initial (194,485 before; +1,815), 0 deferred, budget 256,000.
- [x] **Greeting and cheer; nothing repeats by itself:** browser test, the home check waits 2.5 s after the greeting. Frame captures at 360 px (light) and 1280 px (dark).
- [x] **At rest with reduced motion, without JavaScript and in prerendered pages; the logo never moves:** browser tests. The animated parts belong to the learner, not to the logo.
- [x] **No CSP change and no violation:** the new tests run under the production CSP header and record no violation. No inline `style` attribute appears in prerendered SVG.
- [ ] **Owner review of the motion:** pending.

## Evidence

All on 2026-12-13 with Node 24.

- `npx tsc -p apps/web --noEmit` and `npm run lint`: exit 0.
- `npm run build`: the report above.
- `PLAYWRIGHT_CHANNEL=chrome npx playwright test tests/browser/learner-motion.spec.ts`: 4 passed.
- `npm run verify`: passed, 134 unit tests, with the budget report above.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`: 73 passed (69 plus the 4 new ones).
- `PLAYWRIGHT_CHANNEL=chrome npm run test:reader`, after the fix below: 33 passed. `npm run build` then restored the public build.
- Frame captures: a scratchpad script on a local preview, outside the repository. Both runs logged no page errors. After each wave the arm opacity is back to 0 and the hand opacity to 1.
- Preparation commits, before the Motion work: `npm run verify` passed with 134 unit tests, `test:e2e` passed 69 tests, `test:reader` passed 33, and the build matched the live site file for file (90 files).

## Pre-existing unstable test, fixed

- **Symptom:** in `reader.spec.ts`, "entire course by keyboard… at 360px" failed 2 of 3 full `test:reader` runs. Axe reported low contrast on the lesson 3 warning note.
- **Cause:** notes fade in as they enter from the bottom edge, through a scroll-driven animation. Depending on font timing, that note can sit half-transparent at the edge when axe runs.
- **Not caused by this ticket:** on `b574d3c`, before the Motion work, the test failed 2 of 8 repeated runs (`--repeat-each 8`, in a temporary worktree). With this branch, before the fix, it failed 4 of 8. The note sits above the recap, so the recap learner does not move it.
- **Fix:** the test runs axe with reduced motion, as `visual-polish.spec.ts` already does, then restores normal motion. It then passed 16 of 16 repeated runs at both widths, and the full reader suite passed.

## Not verified

- Real phones, Safari/iOS, Firefox, screen readers, throttled CPU.
- Whether hover replays feel intrusive on desktop: owner review.
