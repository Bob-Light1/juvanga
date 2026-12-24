# JUV-136 — Raise the visual design with the approved colours

Owner: Claude · Branch: `feat/JUV-136-visual-upgrade`, from `main` at `d89984e` with the JUV-135 changes · Dates: 2026-12-19 to 2026-12-21 · Status: `in_review`; adopted by the owner on 2026-12-20 ([DEC-38](../product/DECISIONS.md#dec-38-visual-design-the-juv-136-proposal-is-adopted--2026-12-20)). Not committed, not deployed.

## Origin

The owner reviewed JUV-135 on 2026-12-19. The application is clear and airy, as the testers wanted, but too dull: it does not make people want to stay, and looks like beginner work. The owner asked for a much more professional, captivating and fuller design with the same colours, without returning to earlier versions and without making it worse.

## What was missing

Colour appeared only as thin lines and small marks on white. Every section had the same weight, cards were outlined in grey, and the right half of wide screens was often empty.

## Changes

- **Design language:** [BRAND.md](../design/BRAND.md#depth-and-light--2026-12-19-juv-136-dec-38) describes the bands, the sun, the relief and the two new quiet surfaces. [MOTION.md](../design/MOTION.md#depth-and-light-juv-136-2026-12-19-dec-38) lists the movements, [COMPONENTS.md](../design/COMPONENTS.md) the new pieces.
- **Every public page is restyled,** in both schemes, with the offline page and `/workshop`. `apps/web/src/styles.css` is rewritten as 16 ordered sections.
- **Content shown in new places,** all from the published course: the lesson list with minutes on the course card, and each lesson's opening question in the course programme.
- **The learner drawing** now also appears on the catalogue, progress, help, feedback and exercise pages. A small decorative attestation stands where the real one will be created.
- **Interface copy:** no word changed. Non-breaking spaces now hold French punctuation and time units in place; a unit test checks it.
- **Course page:** the attestation block now follows the objectives instead of the header. It appears only after the script runs, and used to push the page down under the reader's eyes. Once every lesson is read, the attestation stays at the top as before (JUV-133). The "Gratuit" label disappears once a course is started.
- **Loading:** the stylesheet is requested first and the script last (`scripts/site-output.mjs`). The temporary heading font was 9% too narrow, also in the previous version, so titles changed height when the real font arrived; its width is corrected.
- **Unchanged:** palette values, logo, typefaces, course content, routes, storage and course rules. No dependency, image or font is added.

Defects of the previous version fixed on the way: words cut in the middle on 320 px phones, and lines starting with a lone `:` or `»`.

## Evidence

Run on 2026-12-19 and 2026-12-20 with Node 24 and Chrome:

- `npm run verify`: passed, 146 unit tests. All 43 contrast pairs pass; the lowest in the new light surfaces is 4.66:1 (leaf on mint, minimum 4.5).
- `npm run test:e2e`, full run: 83 passed, 2 failed. Both failures were in the tests, and only test files changed afterwards: one pattern did not accept the new non-breaking space; one demo test ended too late on a busy computer. That second test failed in the same way on the previous version (5 of 18 runs, against 7 of 18 here). It now plays its film more slowly and passed 20 of 20 repeats. The three files concerned were run again: 23 passed. The full suite was not run again.
- `npm run test:reader`: 33 passed.
- Cut words, off-screen text and sideways scroll: 444 page views from 320 to 1920 px, for a new, a returning and a finishing learner. One cut word was found at 820 px and fixed; the affected range was checked again without any issue.
- Claude looked at captures of every public page in both schemes, on phone and computer, and of the main pages on tablet and at 320 px.

Simulated slow phone (390 px, processor four times slower, 1.6 Mbit/s), median of nine loads:

| Page | First display before | after | Layout shift before | after |
| --- | --- | --- | --- | --- |
| Home | 1008 ms | 1192 ms | 0.030 | 0.000 |
| Catalogue | 900 ms | 1068 ms | 0.052 | 0.000 |
| Course | 928 ms | 1088 ms | 0.000 | 0.000 |
| Lesson 5 | 956 ms | 1144 ms | 0.012 | 0.016 |

**Known cost:** the first display takes 0.16 to 0.19 s longer, because the stylesheet grew from about 11 to 19 KB compressed and pages hold more elements. An experiment that left the lesson styles out of the home and course pages recovered the difference. Splitting the stylesheet that way changes the build and needs an ADR; it is proposed as a follow-up, not decided (DEC-38).

## Audit after adoption — 2026-12-21

The owner adopted the design and asked for an audit of what was created, with every gap fixed and none created. The audit went beyond the checks above: real pixel contrast under every text line, the keyboard, high contrast mode, paper, a phone held sideways, enlarged text, no JavaScript and Firefox.

Gaps found and fixed:

| Where | Gap | Correction |
| --- | --- | --- |
| Phones, light scheme | Small orange labels over the light behind the first screen measured 4.18 to 4.47:1 (minimum 4.5) | Labels mix the action colour with 14% night (`#AA3D13`); lowest measured now 5.0:1. A unit test checks the strongest point of the light |
| High contrast mode | The footer lockup disappeared on a white system background; the current tab and the chosen appearance were not marked | The lockup keeps its night field; both use the system highlight. A first version of this fix hid the focus ring on the current tab; the keyboard audit caught it, and the ring now uses the system colours |
| Paper | Night areas printed as pale text; the menu, footer and decorative light were printed; cards could split across pages | Print rules: ink on white, white button faces, those parts left out, cards kept whole. A first version made a pill and two medallions black on black when backgrounds are printed; corrected |
| Paper, also in the previous version | The lesson tip and quiz printed as blank space, because their entrance animation had not run | Animations are off on paper |
| Phone held sideways (740 × 360) | The pinned header took 88 of 360 px | The header is pinned only in windows at least 560 px tall; the course outline and programme follow |
| Keyboard | A quiz option could stop half under the window's edge | Options keep a 28 px margin when scrolled to |
| Text enlarged to 150–200% | Home facts covered the button; "Le programme" ran off a 360 px screen; the steps around the learner overlapped; "Ma progression" and the menu items broke mid-word | Facts grow downwards; the title keeps its words whole; facing steps are limited to 59% of the window; menu items stay whole and phone tab labels stop growing at 15 px |
| 701 px wide, normal text | Steps 1 and 2 overlapped by a few pixels | Same 59% limit |
| 1280 px, enlarged text | The right-hand steps passed the window edge by about 5 px | The window around the learner keeps a margin for them |

Checked without a gap: copy (no word changed); code (no unused class, custom property or animation, no undefined property; identical dark token blocks); every keyboard stop on 12 pages (8 for a new learner, 4 for one who has finished) in five configurations (3,748 stops: focus always visible and never under the pinned header or tab bar, order follows the page); pages without JavaScript; Firefox 145 (home, course and lesson at 360 and 1280 px, same layout as Chrome).

Final measurements, on 2026-12-21, after every correction:

- **Test runs:** `npm run verify` passed (147 unit tests, including a new one for the label contrast); `npm run test:e2e`, full run: 89 passed, including four new tests for paper, forced colours, a low window and 200% text; `npm run test:reader`: 33 passed. The four new tests fail against a build without the corrections they cover.
- **Real contrast:** 14,229 text lines on 21 page states, in both schemes at 320, 360, 820 and 1280 px; every line below the minimum is captured a second time before it counts. None is below the minimum except three reviewed cases: a label hidden on phones (read by screen readers only), the gold underline under the dark-scheme home title, and the home label at 320 px, which measures 5.17:1 on the untouched page (the measurement had moved the tab bar over it).
- **axe** with best practices: 80 analyses (20 page states, both schemes, 360 and 1280 px), no violation.
- **Normal text unchanged by the enlarged-text corrections:** a pixel comparison of 357 full pages at 17 width and scheme pairs, against a build without those corrections, found only the intended change at 701 px and anti-aliasing differences of 1 to 5 pixels on 8 pages. One page differed entirely once and was identical in four replays.
- **Simulated slow phone,** measured again with the same conditions plus 150 ms latency and no cache, median of nine interleaved loads. The known cost is unchanged:

| Page | First display before | after | Layout shift before | after |
| --- | --- | --- | --- | --- |
| Home | 1032 ms | 1220 ms | 0.000 | 0.000 |
| Catalogue | 924 ms | 1088 ms | 0.000 | 0.000 |
| Course | 956 ms | 1136 ms | 0.000 | 0.000 |
| Lesson 5 | 1028 ms | 1204 ms | 0.012 | 0.016 |

Known limit: with text enlarged to 175% or more in a window 701 to 720 px wide, two steps on the same side of the learner can still touch.

## CI failure after the merge — 2026-12-21 to 2026-12-24

At the owner's request, JUV-135 and JUV-136 were merged into `main` and pushed as `6785e69`. Cloudflare Pages and `database` passed, and all 97 served public files matched the local build by SHA-256. `verify` failed in `test:e2e`, which CI runs with Playwright's bundled Chromium on Ubuntu. CI logs need an authenticated account; the owner downloaded the `playwright-results` artifact of the `fc735a1` run on 2026-12-24.

- **CI's cause.** Only `public navigation, history and accessible layout at 360px` failed, on its run and its retry: axe found the third learning-loop step at a contrast of 1.81, then 2.73. JUV-136 fades the four steps in (360 ms, starting 60 to 300 ms after load). The CI trace shows axe starting about 300 ms after the home page loaded, so it measured that step half-transparent; at rest the step passes. This workstation is slower to start axe and never caught the fade, even with a throttled CPU.
- **Fix.** `tests/browser/animations.ts` waits until no CSS animation that ends on the clock is still running (10 s at most, then the test fails); looping, scroll-driven and the learner's script-driven animations, which restart themselves, are left alone. The five specs that run axe on the home page call it first. Measured: the step's opacity is 0 to 0.71 right after load and 1 after the wait, which took under 0.8 s.
- **Two other defects found on the way, both fixed and pushed.** `808dddd`: with the bundled Chromium, the 360 px control audit sometimes waited forever for Playwright's `networkidle` state on `/offline` (2 of 4 runs here), though every request had finished; it now waits for load, fonts and 500 ms without a pending request (15 of 15). `fc735a1`: in Playwright's Ubuntu image (`v1.65.0-noble`), which has neither Arial nor Georgia, the metric-adjusted fallbacks never applied and the home title gained a line when Fraunces arrived (shift 0.035, limit 0.01; the pre-JUV-136 build shifted by 0.031 and passed by timing). `Inter Fallback` now also accepts Liberation Sans and Arimo, which have Arial's metrics, and a `Fraunces Fallback Liberation` face uses Liberation Serif or Tinos, with Georgia's adjustment scaled by the measured width ratio on the site's 74 headings. In that image the shift fell to 0.0001 on the home page and at most 0.0097 elsewhere except the offer page, and the browser suite passed 89 of 89. Where Arial and Georgia exist, 24 captures are pixel-identical before and after.
- **Known limits.** The N1 offer page still shifts at 360 px when its title gains a line (0.023 even with Georgia, as before JUV-136; not covered by a test). Android has neither Arial, Georgia nor Liberation: its fallbacks remain unadjusted, as before JUV-136, until Roboto and Noto Serif faces are measured on real phones.

## Not verified

Physical phones and tablets, Safari and Opera; screen readers; real printers (PDF output was checked), and printing with the dark appearance chosen; the text-size setting of real phones, simulated here by enlarging the page's root font; the testers' opinion. Browsers without scroll timelines show the same pages without the scroll movements; Firefox, which has none, was checked only on still captures.
