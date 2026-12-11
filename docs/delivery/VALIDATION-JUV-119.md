# JUV-119 — Consented local progress: lessons read and study days

Owner: Claude. Branch: `feat/JUV-119-local-progress-v2`, from `main` at `d429964`. Date: 2026-12-11.
Scope: second ticket of the frontend plan the owner approved on 2026-12-10. Decision records: [DEC-19](../product/DECISIONS.md#dec-19-consented-local-reading-history--2026-12-10) and the [ADR-012 amendment](../architecture/decisions/012-local-progress.md#amendment--2026-12-11-juv-119-dec-19).

## Delivered behavior

- **Storage, schema 2:** `apps/web/src/progress/progress.ts` keeps the reading position and adds:
  - `completed`, at most 200 unique `{ courseId, courseVersion, lessonId }` entries, with the oldest dropped first;
  - `study`, a cumulative count of study days and the last Africa/Douala day.
- **Validation and migration:**
  - Exact-key validation rejects any extra field.
  - A valid version-1 record is read as version 2 and only rewritten by the next consented write.
  - Other versions still fail closed.
- **When a lesson counts as read:** only with durable consent, when the lesson's pagination enters the viewport or when the learner follows "Leçon suivante" or "Revenir au parcours". Exercises never write.
- **Course page:** a sun with one ray per lesson, gold once read, beside "N leçons lues sur M", the time left and the study days.
  - Without consent, and in static HTML, the same block shows the lesson count and the total reading time.
  - The start button becomes "Continuer avec la leçon N", or "Relire le parcours" once every lesson is read.
  - Read lessons in the programme get a check icon and the text "(leçon lue)".
- **Lesson page:**
  - The step bars show the lessons read.
  - The outline marks read lessons.
  - A new "Ce que vous venez d'apprendre" card repeats the objectives with the course sun.
  - When the lesson becomes read, its ray lights up (300 ms, none with reduced motion), a short vibration plays and a hidden status announces it.
- **Resume page:** a "Mon avancement" section shows the study days on this device and, for each course with a lesson read, its sun, the counts and a continue link.
- **Wording:**
  - The privacy text now lists the lessons read and the study days.
  - Lessons are "lues", never validated or mastered.
  - There is no percentage, grade or streak.
- **Budget:** public gzipped JavaScript is 174,276 bytes, up from 171,845 (+2,431), against a budget of 256,000. Initial images are unchanged at 12,576 bytes.

## Deviations from the approved plan

- **Study days:** they are stored as a count and the last day, not as a list of dates. The display is the same and less history is kept ([DEC-19](../product/DECISIONS.md#dec-19-consented-local-reading-history--2026-12-10)).
- **Lesson header:** it keeps its step bars, which now show the lessons read, instead of being replaced by the sun. A sun there would change the header height after hydration and shift the title. The sun appears in the end-of-lesson card instead.
- **End-of-lesson card title:** "Ce que vous venez d'apprendre" replaces "Ce que vous savez faire maintenant". Reading alone does not show what the learner can do, and the practice block that follows says so.

## Reproducible validation

All commands ran on Node 24.22.3 (nvm).

- **`npm run verify` passed:** docs, course, contrast, 111 unit tests, lint, strict TypeScript and build.
  - `tests/progress.test.mjs` now has 11 tests. They cover the version-2 allowlist and caps, the version-1 migration with no write before a consented write, and lessons read deduplicated and capped oldest-first.
  - They also cover Douala day boundaries (22:59Z and 23:00Z), study days counted once, never going back and capped, plural and duration wording, and refusal, erasure, denied storage and cross-tab revocation for the new write.
- **`PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` passed 31 scenarios.**
- **`PLAYWRIGHT_CHANNEL=chrome npm run test:reader` then passed 33 scenarios.** Three of them are new in `progress.spec.ts`:
  - **Opt-in at 360 px:**
    - reaching the end marks the lesson read and announces it, and "Leçon suivante" marks the next one;
    - the stored record has exactly five keys;
    - the course page shows "2 leçons lues sur 3", "Encore environ 10 min", "1 jour d'étude", two gold rays, "Continuer avec la leçon 3" and two "(leçon lue)" marks;
    - axe passes and nothing overflows; reduced motion makes the ray transition instant;
    - the resume page shows the overview and passes axe; erasure restores the plain course facts.
  - **Refusal:** finishing and leaving a lesson store nothing, and the pages show the position and total time only.
  - **Migration:** a version-1 record resumes at once, stays unchanged on `/progress`, and becomes version 2 at the next lesson write.
- **Existing tests:** the existing progress and PWA-update tests still pass with their version-1 fixtures. Two of them check that viewing `/progress` leaves a version-1 record unchanged.
- **Fix during validation:** the end-of-lesson card first repeated "Étape N sur M" from the header. It now says "Leçon N sur M" without consent, so the text is not duplicated on the page.
- **Screens inspected** at 360 px in light and dark schemes, on the real N0 course with a sample record (three lessons read, four study days): course block, programme marks, lesson header bars, end-of-lesson card and resume page. Long fact lines were shortened after the first look. Captures for the owner are outside the repository.

## Owner approval — 2026-12-11

The owner replied "Validé, fais le merge puis le push" to the report, which listed the screens, the three deviations and the test results, and gave the phone-preview steps. The ticket is `done` and was merged into `main` on the owner's instruction. This is an owner statement: the owner did not say which screens or devices they looked at.

## Not verified

- **Not tested:** physical devices, Safari/iOS and Firefox, screen readers, and the vibration felt on a real phone.
- **Remote deployment:** checked after the merge and recorded with the next ticket in the [release record](../operations/M0-RELEASE.md).
