# JUV-120 — A home page that convinces within five seconds

Owner: Claude. Branch: `feat/JUV-120-home-page`, from `main` at `3aea029`. Date: 2026-12-11.
Scope: third ticket of the frontend plan the owner approved on 2026-12-10. The JUV-119 deployment was checked first and recorded in the [release record](../operations/M0-RELEASE.md#juv-119-deployment-evidence--2026-12-11).

## Delivered behavior

- **Hero facts:** under the main action, the hero states the lesson count, the total reading time, "gratuit" and "sans compte Juvanga". All figures are computed from the published course.
- **Returning learners:** with consented progress, the same row shows the course sun, "N leçons lues sur M" and the time left. The action becomes "Continuer avec la leçon N", or "Relire le parcours" once every lesson is read.
  - A version-1 record with a position but no lesson read offers that lesson and is not rewritten.
  - The row keeps one fixed height in both states, so the swap after hydration moves nothing.
- **Before/after:** the vague and the clear request from lesson 3 are shown with the assistant's replies, their marks and notes, and the lesson's own note between them.
  - On phones, a native radio pair switches the versions with CSS alone, so it works without JavaScript.
  - Wide screens show both versions side by side. Browsers without `:has()` show both versions stacked.
- **Demo:** the lesson 6 demo ("Joindre le courrier et demander les citations") plays once by itself when 40% of it is in view.
  - Pause, "Tout afficher" and "Revoir la démo" stay available.
  - Reduced motion, and pages without JavaScript, show the complete transcript and never start the film.
  - The controls row, screen and composer have fixed sizes on the home page. The composer shows the last two typed lines.
- **Challenge:** the one-question quiz from lesson 6 answers in place and links to lesson 1. The choice is never stored, scored or sent.
- **Excerpt references:** they live in `apps/web/src/content/showcase.ts` and point to one published course version. A missing excerpt hides its section; no other content replaces it.
- **Shared component fixes:** they also apply to lessons.
  - Quiz options are rounded rectangles, so long answers no longer form ellipses, and their radio buttons no longer shrink.
  - The demo caret moved to an inner `demo-typed` span.
- **Budget:** public gzipped JavaScript is 176,220 bytes, up from 174,276 (+1,944), against 256,000. Initial images are unchanged at 12,576 bytes.

## Deviations from the approved plan

- **Before/after source:** it uses the vague/clear request pair from lesson 3 instead of an e-mail written for the page. Every excerpt therefore comes from owner-approved course content ([DEC-17](../product/DECISIONS.md#dec-17-n0-editorial-approval--2026-12-04)).
- **Demo script:** the demo is the lesson 6 excerpt (about 20 s), not a new "mairie or SME in Douala" script.
- **Challenge:** it keeps the three options of the lesson quiz, not two. It is called "Défi express", with no time claim.
- **Facts:** they omit "hors ligne", because the site does not guarantee offline reading, and say "sans compte Juvanga", because the course itself asks learners to create a ChatGPT or Claude account.
- **Resume:** it lives in the hero row instead of a separate banner, which keeps layout shift at zero.
- **Rive slot:** no empty slot was added. The learning-loop illustration stays the hero visual until JUV-122 wraps it.
- **Tester reviews:** no section was added; it waits for real, consented JUV-113 quotes.

## Reproducible validation

All commands ran on Node 24.22.3 (nvm).

- **`npm run verify` passed** with 115 unit tests. Four are new in `tests/home.test.mjs`:
  - every excerpt resolves in the published version;
  - a missing or mistyped excerpt hides its section;
  - the before/after pairs the first and last exchanges;
  - the home copy contains no figure of its own and no streak, percentage, testimonial, certification or scarcity wording.
- **`PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` passed 38 scenarios.** Seven are new in `tests/browser/home.spec.ts`:
  - **Without JavaScript:** the facts, both versions through the radio switch, the demo transcript and the challenge with its answers.
  - **Autoplay at 360 px:** it starts in view, layout shift stays below 0.01, pause, show all and replay work, and it does not restart by itself.
  - **Reduced motion:** no autoplay and an instant switch.
  - **Resume row:** it appears only with a consented record, in the same box as the facts and with zero layout shift; it covers all-read and version-1 records.
  - **Challenge:** it stores nothing in `localStorage` or `sessionStorage`.
  - **Accessibility:** axe passes and nothing overflows at 360 and 1280 px, and the demo screen is keyboard-focusable.
- **`PLAYWRIGHT_CHANNEL=chrome npm run test:reader` then passed 33 scenarios.**
- **Font-swap finding:**
  - The first full `test:e2e` run failed the existing font test at both widths: 0.031 at 360 px, against a limit of 0.01.
  - Cause: Georgia and Arial, the metric-matched fallbacks, are missing on this Linux machine, and on Android. The hero title therefore gains a line when Fraunces arrives, and the taller hero row carried that shift into the next section.
  - Fix: wide screens now place the facts beside the action at the button's height.
  - Measured with the test's procedure: 0 at 360 px and 0.0072 at 1280 px, against 0.006 for `main`.
  - Without the full-page capture, phones measure 0.031, against 0.057 on `main`.
- **Screens inspected:**
  - at 360, 390 and 1280 px, in light and dark schemes, including the demo mid-play and the returning-learner hero;
  - captures for the owner are outside the repository.

## Owner approval — 2026-12-11

The owner replied "Validé, fais le merge puis le push" to the report, which listed the sections, the deviations, the font-swap finding and the test results, and gave the capture paths and the phone-preview steps. The ticket is `done` and was merged into `main` on the owner's instruction. This is an owner statement: the owner did not say which screens or devices they looked at.

## Not verified

- **Remote deployment:** checked after the merge and recorded with the next ticket in the [release record](../operations/M0-RELEASE.md).
- **Not tested:**
  - physical devices, Safari/iOS and Firefox, and screen readers;
  - throttled CPU during autoplay;
  - whether the autoplay feels intrusive to real visitors.
- **Follow-up, not in this ticket:**
  - The missing fallback fonts on Linux and Android still let the hero title rewrap after the font swap.
  - A fallback tuned to fonts available on Android would remove that shift.
