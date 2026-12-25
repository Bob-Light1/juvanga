# Epic public-learning

Generated view. Source: ../backlog.json. Indicative estimates; verify criteria before delivery.

<a id="juv-101"></a>

## JUV-101 — Define the free course and its professional outcome

Milestone **M0** · Education/product · 1–2 person-days · status **done**

Dependencies: JUV-006.

### Work

- Choose a useful office productivity task without sensitive data
- Define objectives, equipment, three lessons and deliverable

### Acceptance criteria

- [ ] A beginner understands what they will be able to do
- [ ] Plan includes observable criteria and worked solution
- [ ] Author and reviewer identified before publication

### Verification

- Review scenario and manually perform the task

Requirements: COUR-04, LEARN-01, USR-08.

References: [docs/product/BRIEF.md](../../../docs/product/BRIEF.md) ; [docs/product/FREE-COURSE.md](../../../docs/product/FREE-COURSE.md) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md).

Owner: Codex ; branch: feat/JUV-101-free-course-outcome.

Evidence: docs/product/FREE-COURSE.md ; docs/delivery/VALIDATION-JUV-101.md ; docs/sessions/2026-11-07-m0-course-plan.md ; Project owner explicitly approved the course plan on 2026-11-07 in this conversation..

---

<a id="juv-102"></a>

## JUV-102 — Create the versioned public content schema

Milestone **M0** · Frontend/education · 1–2 person-days · status **done**

Dependencies: JUV-101.

### Work

- Define IDs/version/blocks/exercises
- Validate data and links at build time

### Acceptance criteria

- [ ] Invalid content fails the build with a precise path
- [ ] Stable IDs and explicit version
- [ ] Arbitrary HTML and dangerous URLs rejected

### Verification

- Valid/invalid fixtures and rejected javascript link

Requirements: COUR-01, DATA-03, SEC-05.

References: [docs/architecture/DATA-MODEL.md](../../../docs/architecture/DATA-MODEL.md) ; [docs/architecture/PUBLIC-CONTENT.md](../../../docs/architecture/PUBLIC-CONTENT.md) ; [docs/architecture/decisions/006-public-content.md](../../../docs/architecture/decisions/006-public-content.md).

Owner: Codex ; branch: feat/JUV-102-public-content-schema.

Evidence: apps/web/src/content/schema.ts ; scripts/content.mjs ; tests/content.test.mjs ; docs/delivery/VALIDATION-JUV-102.md ; docs/sessions/2026-11-07-public-content-schema.md.

---

<a id="juv-103"></a>

## JUV-103 — Produce and review the complete free course

Milestone **M0** · Education · 3–6 person-days · status **done**

Dependencies: JUV-102.

### Work

- Write three lessons, examples and exercises
- Check accuracy, media rights and worked solutions

### Acceptance criteria

- [ ] Every lesson has an objective, example, exercise and worked solution
- [ ] Sources/licenses recorded and reviewer identified
- [ ] No paid or private content included in build

### Verification

- Human review
- Full walkthrough by someone not involved in writing

Requirements: LEARN-01, COUR-04, USR-08.

References: [docs/product/SCOPE.md](../../../docs/product/SCOPE.md) ; [docs/product/FREE-COURSE.md](../../../docs/product/FREE-COURSE.md) ; [docs/architecture/PUBLIC-CONTENT.md](../../../docs/architecture/PUBLIC-CONTENT.md) ; [content/drafts/meeting-notes-action-plan/README.md](../../../content/drafts/meeting-notes-action-plan/README.md).

Owner: Codex ; branch: feat/JUV-103-free-course-content.

Evidence: content/drafts/meeting-notes-action-plan/v1.json ; docs/reviews/meeting-notes-action-plan-v1.md ; content/drafts/meeting-notes-action-plan/README.md ; docs/delivery/VALIDATION-JUV-103.md ; docs/sessions/2026-11-07-free-course-content.md ; Project owner explicitly confirmed full lesson review, completion of all three exercises and approval without corrections on 2026-11-07; see VALIDATION-JUV-103.md..

---

<a id="juv-104"></a>

## JUV-104 — Build accessible course components

Milestone **M0** · Frontend/design · 1.5–3 person-days · status **done**

Dependencies: JUV-004.

### Work

- Create buttons, fields, cards, alerts and navigation
- Apply tokens and states

### Acceptance criteria

- [ ] Visible focus and complete keyboard journey
- [ ] 44 px touch controls; no dependence on color alone
- [ ] Loading/empty/error states documented

### Verification

- Playwright keyboard and axe
- 360 px and 200% zoom review

Requirements: USR-05, USR-07.

References: [docs/design/UX.md](../../../docs/design/UX.md).

Owner: Codex ; branch: feat/JUV-104-accessible-components.

Evidence: apps/web/src/components/ui.tsx ; apps/web/src/components/ComponentWorkshop.tsx ; tests/browser/components.spec.ts ; docs/design/COMPONENTS.md ; docs/architecture/decisions/007-accessible-components.md ; docs/delivery/VALIDATION-JUV-104.md ; docs/sessions/2026-11-07-accessible-components.md.

---

<a id="juv-105"></a>

## JUV-105 — Integrate local fonts and final assets

Milestone **M0** · Frontend/design · 0.5–1 person-days · status **done**

Dependencies: JUV-003, JUV-104.

### Work

- Add Fraunces/Inter WOFF2 and licenses
- Check logo/favicon at small sizes

### Acceptance criteria

- [ ] No Google Fonts request needed
- [ ] Font-display swap; legible fallback
- [ ] Logo recognizable at 24/32 px and no visible CLS

### Verification

- Network inspection and screenshot comparison

Requirements: USR-05, USR-06.

References: [docs/design/BRAND.md](../../../docs/design/BRAND.md).

Owner: Codex ; branch: feat/JUV-105-local-fonts-assets.

Evidence: docs/delivery/VALIDATION-JUV-105.md ; docs/sessions/2026-11-07-local-fonts-assets.md ; apps/web/public/fonts/manifest.json.

---

<a id="juv-106"></a>

## JUV-106 — Deliver indexable home, catalogue and course pages

Milestone **M0** · Frontend · 2–4 person-days · status **done**

Dependencies: JUV-102, JUV-104, JUV-105.

### Work

- Create routes and React Router navigation
- Prerender public pages and metadata

### Acceptance criteria

- [ ] Direct URLs and refresh work
- [ ] No price for undefined offers; free clearly indicated
- [ ] Initial HTML contains course title and description; consistent sitemap and 404

### Verification

- Navigation/deep link/404 E2E
- Inspect HTML without JS

Requirements: COUR-04, USR-04.

References: [docs/design/UX.md](../../../docs/design/UX.md).

Owner: Codex ; branch: feat/JUV-106-indexable-public-pages.

Evidence: docs/delivery/VALIDATION-JUV-106.md ; docs/architecture/decisions/008-public-pages.md ; docs/sessions/2026-11-07-indexable-public-pages.md.

---

<a id="juv-107"></a>

## JUV-107 — Prepare French and future localization

Milestone **M0** · Frontend · 0.5–1 person-days · status **done**

Dependencies: JUV-104.

### Work

- Centralize UI strings and formats
- Define FR fallback and stable keys

### Acceptance criteria

- [ ] No misleading English selector
- [ ] Dates and amounts through Intl; explicit timezone
- [ ] Long text remains readable

### Verification

- XAF/date format tests and pseudo-localization

Requirements: USR-08.

References: [docs/design/UX.md](../../../docs/design/UX.md).

Owner: Codex ; branch: feat/JUV-107-french-localization.

Evidence: apps/web/src/i18n/index.ts ; apps/web/src/i18n/fr.ts ; tests/i18n.test.mjs ; tests/browser/i18n.spec.ts ; docs/architecture/decisions/009-localization.md ; docs/delivery/VALIDATION-JUV-107.md ; docs/sessions/2026-11-07-french-localization.md.

---

<a id="juv-108"></a>

## JUV-108 — Create the lesson reader

Milestone **M0** · Frontend · 2–3 person-days · status **done**

Dependencies: JUV-103, JUV-104, JUV-107.

### Work

- Render typed blocks and previous/next navigation
- Load media on demand

### Acceptance criteria

- [ ] Accessible text, links and illustrations
- [ ] Missing lesson displays help and a way back
- [ ] No heavy media starts automatically

### Verification

- Full keyboard course E2E
- Slow network and unavailable image

Requirements: COUR-02, USR-08.

References: [docs/design/UX.md](../../../docs/design/UX.md).

Owner: Codex ; branch: feat/JUV-108-lesson-reader.

Evidence: apps/web/src/LessonReader.tsx ; apps/web/src/content/reader.ts ; scripts/reader.mjs ; tests/reader.test.mjs ; tests/reader-browser/reader.spec.ts ; tests/browser/reader-boundary.spec.ts ; docs/architecture/decisions/010-lesson-reader.md ; docs/delivery/VALIDATION-JUV-108.md ; docs/sessions/2026-11-07-lesson-reader.md.

---

<a id="juv-109"></a>

## JUV-109 — Enable practice and self-assessment

Milestone **M0** · Frontend/education · 1.5–3 person-days · status **done**

Dependencies: JUV-108.

### Work

- Present instructions and criteria before the result
- Show worked solution and ways to retry

### Acceptance criteria

- [ ] Self-assessment clearly named
- [ ] Reading alone does not validate competence
- [ ] Response and exercise usable without registration

### Verification

- Attempt/retry/solution E2E
- Semantic review of results

Requirements: LEARN-01, LEARN-02.

References: [docs/product/SCOPE.md](../../../docs/product/SCOPE.md).

Owner: Codex ; branch: feat/JUV-109-practice-self-assessment.

Evidence: apps/web/src/ExercisePage.tsx ; apps/web/src/content/practice.ts ; scripts/practice.mjs ; tests/practice.test.mjs ; tests/reader-browser/practice.spec.ts ; docs/architecture/decisions/011-practice.md ; docs/delivery/VALIDATION-JUV-109.md ; docs/sessions/2026-11-07-practice-self-assessment.md.

---

<a id="juv-110"></a>

## JUV-110 — Save reading progress with local consent

Milestone **M0** · Frontend · 1–2 person-days · status **done**

Dependencies: JUV-108.

### Work

- Offer storage on a personal device
- Version progress and add erasure

### Acceptance criteria

- [ ] No persisted progress without opt-in
- [ ] Reload resumes after consent; erasure removes data
- [ ] Denied/corrupt storage does not break reading; no deliverable retained

### Verification

- Opt-in/refusal/reload/clear/incompatible-version tests

Requirements: DATA-07, USR-08.

References: [docs/design/UX.md](../../../docs/design/UX.md).

Owner: Codex ; branch: feat/JUV-110-consented-reading-progress.

Evidence: apps/web/src/ProgressPanel.tsx ; apps/web/src/progress/progress.ts ; apps/web/src/progress/use-progress.ts ; tests/progress.test.mjs ; tests/reader-browser/progress.spec.ts ; tests/browser/progress.spec.ts ; docs/architecture/decisions/012-local-progress.md ; docs/delivery/VALIDATION-JUV-110.md ; docs/sessions/2026-11-07-consented-reading-progress.md.

---

<a id="juv-111"></a>

## JUV-111 — Add help, privacy and real feedback

Milestone **M0** · Product/frontend · 1–2 person-days · status **done**

Dependencies: JUV-106.

### Work

- Write help and notice based on M0 data
- Configure support channel and minimal feedback

### Acceptance criteria

- [ ] No fictional address or form
- [ ] User understands local retention and host logs
- [ ] Feedback requests no sensitive document or unnecessary data

### Verification

- Actually test the support channel
- Review notice and erasure

Requirements: DATA-06, DATA-07.

References: [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md).

Owner: Claude ; branch: docs/JUV-111-closure.

Evidence: docs/delivery/VALIDATION-JUV-111.md ; docs/sessions/2026-11-07-help-privacy-feedback.md ; docs/sessions/2026-11-10-email-support.md ; docs/sessions/2026-11-10-email-contact-integration.md ; docs/sessions/2026-11-20-public-operator.md ; docs/sessions/2026-11-20-account-security.md ; docs/sessions/2026-11-20-technical-bootstrap.md ; docs/sessions/2026-11-21-technical-deployment.md.

---

<a id="juv-112"></a>

## JUV-112 — Optimize slow networks, public PWA and motion

Milestone **M0** · Frontend · 1.5–3 person-days · status **done**

Dependencies: JUV-108, JUV-110, JUV-105.

### Work

- Add manifest and public-allowlist service worker
- Measure bundle and images; apply reduced motion

### Acceptance criteria

- [ ] Cache limited to assets and explicitly public courses
- [ ] Honest offline state; new version offered without losing reading progress
- [ ] No essential effect or autoplay; initial JS target ≤250 KiB gzip

### Verification

- Offline/update/reduced-motion E2E
- Network and build-size measurements

Requirements: USR-04, USR-07.

References: [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/delivery/QUALITY.md](../../../docs/delivery/QUALITY.md).

Owner: Codex ; branch: feat/JUV-112-public-offline-pwa.

Evidence: docs/architecture/decisions/013-public-offline.md ; docs/delivery/VALIDATION-JUV-112.md ; docs/sessions/2026-11-07-public-offline-pwa.md.

---

<a id="juv-113"></a>

## JUV-113 — Run acceptance testing with real testers

Milestone **M0** · QA/produit · 1.5–3 person-days · status **in_progress**

Dependencies: JUV-106, JUV-109, JUV-110, JUV-111, JUV-112, JUV-107, JUV-115, JUV-117.

### Work

- Execute mobile/keyboard/network matrix
- Observe five consenting testers and fix blockers

### Acceptance criteria

- [ ] Course can be completed from start to finish
- [ ] No unresolved critical or serious accessibility defect
- [ ] Observed results and limitations recorded without invented figures

### Verification

- M0 report with devices, scenarios and fixes

Requirements: USR-04, USR-08.

References: [docs/delivery/QUALITY.md](../../../docs/delivery/QUALITY.md).

Owner: Claude ; branch: docs/JUV-113-entry-and-network-feedback.

Evidence: docs/reviews/M0-ACCEPTANCE.md ; docs/sessions/2026-11-07-acceptance-preparation.md ; docs/sessions/2026-11-26-course-publication.md ; docs/operations/M0-RELEASE.md#acceptance-candidate-deployment-evidence--2026-11-27 ; docs/sessions/2026-11-27-acceptance-artifact.md ; docs/product/DECISIONS.md#dec-30-m0-acceptance-testers-facilitator-and-participant-records--2026-12-14 ; docs/sessions/2026-12-14-acceptance-session-tasks.md ; docs/sessions/2026-12-24-entry-and-network-feedback.md.

---

<a id="juv-114"></a>

## JUV-114 — Publish M0 for free and test rollback

Milestone **M0** · Operations · 0.5–1.5 person-days · status **blocked**

Dependencies: JUV-113, JUV-005.

### Work

- Create Pages project with owner account
- Deploy validated commit and test rollback

### Acceptance criteria

- [ ] Public HTTPS URL and deep links work
- [ ] Headers and CSP verified remotely
- [ ] Free quotas and version/URL/support recorded; actual rollback succeeds

### Verification

- Production smoke and return to previous version

Requirements: USR-04.

References: [docs/operations/DEPLOYMENT.md](../../../docs/operations/DEPLOYMENT.md).

Owner: Codex ; branch: feat/JUV-114-domain-record.

Evidence: docs/operations/M0-RELEASE.md ; docs/sessions/2026-11-07-release-preparation.md ; docs/sessions/2026-11-12-domain-registration.md ; docs/sessions/2026-11-20-cloudflare-repository-preparation.md ; docs/sessions/2026-11-20-technical-bootstrap.md.

Blocker: Official release remains blocked by JUV-113 acceptance and operational verification. On 2026-11-20 the owner separately authorized a public nonindexable pages.dev technical bootstrap under JUV-111, without the custom domain; see DEC-10 and M0-RELEASE. No successful deployment, remote smoke or rollback is yet evidenced.

---

<a id="juv-115"></a>

## JUV-115 — Add orientation illustrations, icons and motion before acceptance

Milestone **M0** · Frontend/design · 2–4 person-days · status **done**

Dependencies: JUV-104, JUV-105, JUV-112.

### Work

- Design a home illustration that explains the learning loop at a glance: useful task, clear criteria, practice, worked solution
- Add a consistent icon set for course, lesson, exercise, solution, offline and progress states using existing tokens
- Add purposeful Motion transitions within MOTION.md budgets with a reduced-motion equivalent
- Measure route budgets and offline precache impact; justify any new asset or library with an ADR

### Acceptance criteria

- [ ] Brand palette, symbol and typography unchanged; assets are original and owned by the project
- [ ] Decorative art is hidden from assistive technology; meaningful icons have text labels; contrast checks pass
- [ ] Reduced-motion mode removes translation, zoom and progress animation; no animation is essential to understanding
- [ ] Route budgets in QUALITY.md and offline behavior from ADR-013 still hold at 360 px width

### Verification

- npm run verify; browser suites in normal and reduced-motion modes; before/after mobile screenshots reviewed by the owner

Requirements: USR-04, USR-05, USR-07.

References: [docs/design/BRAND.md](../../../docs/design/BRAND.md) ; [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/design/UX.md](../../../docs/design/UX.md) ; [docs/delivery/QUALITY.md](../../../docs/delivery/QUALITY.md).

Owner: Claude ; branch: feat/JUV-115-orientation-visuals.

Evidence: docs/delivery/VALIDATION-JUV-115.md ; docs/sessions/2026-11-26-orientation-visuals.md.

---

<a id="juv-116"></a>

## JUV-116 — Define the launch offer catalogue for AI at work

Milestone **M0** · Product/finance · 0.5–1 person-days · status **done**

Dependencies: JUV-101.

### Work

- Analyze the owner's six-level proposal, its prices and its capacity commitments
- Record the approved launch range, common rules, durations, follow-up and prices excluding tax
- Keep the dual-control payment rule and mark nothing as on sale
- Supersede the M0 course direction and sequence the new N0 course before acceptance

### Acceptance criteria

- [ ] The project owner explicitly approved the range, group pricing rule, durations, follow-up and launch prices
- [ ] Paid access keeps separate payment entry and approval; a screenshot never grants access
- [ ] No offer is presented as on sale before JUV-301 and M2
- [ ] The previous course plan is marked superseded and its history is kept

### Verification

- npm run verify; owner answers recorded in DEC-15

Requirements: cross-cutting.

References: [docs/product/OFFERS.md](../../../docs/product/OFFERS.md) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md) ; [docs/product/BRIEF.md](../../../docs/product/BRIEF.md).

Owner: Claude ; branch: docs/JUV-116-launch-offer.

Evidence: docs/product/OFFERS.md ; docs/sessions/2026-11-27-launch-offer.md.

---

<a id="juv-117"></a>

## JUV-117 — Plan and author the free N0 course on AI assistants

Milestone **M0** · Education/product · 5–10 person-days · status **done**

Dependencies: JUV-116.

### Work

- Plan the outcome, lesson sequence, exercises and worked solutions for the N0 course and obtain the owner's approval
- Explain the ChatGPT and Claude interfaces step by step with dated, annotated screenshots captured by the project, icons and illustrations using the existing image block
- Teach data confidentiality: what must never be pasted into a public AI assistant
- Author the French course under a new course id at version 1, with owner review and a walkthrough by someone who did not write it
- Apply the owner's 2026-12-03 review: repetition audit, one-line page tops, clearer exercise draft and optional reset, lessons on context and second opinions, inline animated diagrams and quizzes (ADR-016), and an honest N1 page with no fake urgency (DEC-16)
- Publish it and withdraw meeting-notes-action-plan from the public inventory without changing its immutable version 1

### Acceptance criteria

- [ ] Reading needs no Juvanga account or payment; any exercise using a vendor tool works on its free plan and says so
- [ ] Screenshots contain no personal data, have text alternatives, state their capture date and stay within route budgets
- [ ] Pages state that Juvanga is not affiliated with the vendors named
- [ ] Owner review and non-author walkthrough are recorded before publication

### Verification

- npm run verify; check:course; browser suites run sequentially; owner review recorded

Requirements: COUR-04, LEARN-01, USR-08.

References: [docs/product/N0-COURSE.md](../../../docs/product/N0-COURSE.md) ; [docs/product/OFFERS.md](../../../docs/product/OFFERS.md) ; [docs/architecture/PUBLIC-CONTENT.md](../../../docs/architecture/PUBLIC-CONTENT.md) ; [docs/product/FREE-COURSE.md](../../../docs/product/FREE-COURSE.md) ; [docs/architecture/decisions/016-living-lessons.md](../../../docs/architecture/decisions/016-living-lessons.md).

Owner: Claude ; branch: feat/JUV-117-n0-course.

Evidence: docs/delivery/VALIDATION-JUV-117.md.

---

<a id="juv-118"></a>

## JUV-118 — Polish visuals with page transitions, dark mode and original illustrations

Milestone **M0** · Frontend/design · 2–3 person-days · status **done**

Dependencies: JUV-115, JUV-117.

### Work

- Add same-document view transitions between public pages with a plain fallback
- Add a dark color scheme through token variants and checked contrast pairs
- Add pressed states and an optional haptic helper that respects reduced motion
- Extract the learner drawing into reusable poses for not-found, offline, empty and course-end states
- Refine the fluid heading scale, balanced titles and tabular numerals

### Acceptance criteria

- [ ] Palette, symbol and typefaces unchanged; dark pairs pass check:contrast; artwork is original and decorative
- [ ] Pages render complete without JavaScript and without view-transition support
- [ ] Reduced motion removes transitions, pressed scaling and haptics
- [ ] Initial-route JavaScript stays within the QUALITY.md budget at 360 px width

### Verification

- npm run verify; both browser suites sequentially in light, dark and reduced-motion modes; before/after phone screenshots reviewed by the owner

Requirements: USR-04, USR-05, USR-07.

References: [docs/design/BRAND.md](../../../docs/design/BRAND.md) ; [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/design/UX.md](../../../docs/design/UX.md) ; [docs/delivery/QUALITY.md](../../../docs/delivery/QUALITY.md).

Owner: Claude ; branch: feat/JUV-118-visual-polish.

Evidence: docs/delivery/VALIDATION-JUV-118.md ; docs/sessions/2026-12-10-visual-polish.md.

---

<a id="juv-119"></a>

## JUV-119 — Extend consented local progress with completed lessons and study days

Milestone **M0** · Frontend/design · 2–3 person-days · status **done**

Dependencies: JUV-110, JUV-118.

### Work

- Record the decision and amend ADR-012 and UX.md before changing storage
- Migrate the local record to schema 2 with capped completed lessons and Africa/Douala study days
- Mark a lesson complete when its end is reached or the learner moves on, only with consent
- Show a course sun, study days and remaining minutes on the course, lesson and resume pages
- Close each lesson with what the learner can now do

### Acceptance criteria

- [ ] No personal data or deliverable is stored; refusal and erase behave as before
- [ ] Version 1 records migrate; corrupt, incompatible and unavailable storage stay handled
- [ ] Study days are cumulative and never framed as a lost streak
- [ ] Progress visuals have text equivalents and reduced-motion equivalents

### Verification

- npm run verify including progress unit tests; browser progress scenarios; both browser suites sequentially

Requirements: DATA-07, USR-04, USR-07.

References: [docs/architecture/decisions/012-local-progress.md](../../../docs/architecture/decisions/012-local-progress.md) ; [docs/design/UX.md](../../../docs/design/UX.md) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md).

Owner: Claude ; branch: feat/JUV-119-local-progress-v2.

Evidence: docs/delivery/VALIDATION-JUV-119.md ; docs/sessions/2026-12-11-local-progress-v2.md.

---

<a id="juv-120"></a>

## JUV-120 — Make the home page convince within five seconds

Milestone **M0** · Frontend/design · 2–3 person-days · status **done**

Dependencies: JUV-118, JUV-119.

### Work

- Add a before/after comparison of a real administrative e-mail improved with an AI assistant
- Play a short scripted demo when it enters the view, with pause and replay
- Add a thirty-second challenge that reuses the quiz component
- Show facts derived from the published course and a resume banner for returning learners

### Acceptance criteria

- [ ] Every claim is true and derived from content; no invented counter or testimonial
- [ ] Both versions and the demo transcript are readable without JavaScript and in reduced motion
- [ ] The resume banner causes no layout shift and appears only with consented progress
- [ ] Home route budget, CLS and accessibility checks still pass

### Verification

- npm run verify; browser home scenarios in normal and reduced-motion modes; owner screenshot review

Requirements: USR-04, USR-07, USR-08.

References: [docs/design/UX.md](../../../docs/design/UX.md) ; [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md).

Owner: Claude ; branch: feat/JUV-120-home-page.

Evidence: docs/delivery/VALIDATION-JUV-120.md ; docs/sessions/2026-12-11-home-page.md.

---

<a id="juv-121"></a>

## JUV-121 — Help learners share their progress and come back

Milestone **M0** · Frontend/design · 2–4 person-days · status **done**

Dependencies: JUV-119.

### Work

- Generate a local completion attestation image once every lesson is complete, without storing the name
- Offer native or WhatsApp sharing at lesson end, course end and on the attestation
- Offer a local calendar reminder for the next lesson in Africa/Douala
- Offer a dismissible install invitation after the second completed lesson
- Open Graph images moved to JUV-129 by owner decision DEC-24 (2026-12-13)

### Acceptance criteria

- [ ] The attestation states course completion, never mastery or certification
- [ ] Nothing is sent to a server; the typed name never enters storage
- [ ] No blocking prompt, notification or sound; every invitation can be dismissed
- [ ] Build-only dependencies stay out of the shipped bundle

### Verification

- npm run verify; browser scenarios for attestation, share fallback, calendar file and install card

Requirements: USR-04, USR-08, DATA-07.

References: [docs/design/BRAND.md](../../../docs/design/BRAND.md) ; [docs/architecture/decisions/013-public-offline.md](../../../docs/architecture/decisions/013-public-offline.md).

Owner: Claude ; branch: feat/JUV-121-share-and-return.

Evidence: docs/delivery/VALIDATION-JUV-121.md ; docs/sessions/2026-12-13-share-and-return.md.

---

<a id="juv-122"></a>

## JUV-122 — Animate the learner with Motion (Rive dropped, DEC-26)

Milestone **M0** · Frontend/design · 2–3 person-days · status **done**

Dependencies: JUV-118.

### Work

- Report initial and deferred JavaScript separately in the PWA build (kept from the Rive preparation)
- Record the Rive rejection: Free-plan exports play a Rive splash screen (DEC-26, ADR-017 rejected)
- Animate the existing SVG learner with Motion: a greeting on the home loop and a cheer in the lesson recap
- Keep prerendered, no-JavaScript and reduced-motion pages at rest

### Acceptance criteria

- [ ] Initial-route JavaScript stays within budget and is reported apart from deferred chunks
- [ ] The learner greets on the home loop and cheers in the lesson recap; nothing repeats by itself
- [ ] Reduced motion, no JavaScript and prerendered pages show her at rest; the logo symbol never moves
- [ ] No CSP change, no inline style attribute and no violation under the production CSP

### Verification

- npm run verify; browser scenarios in normal and reduced motion, without JavaScript and under the production CSP; budget report; owner review of the motion

Requirements: USR-04, USR-07, SEC-05.

References: [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/architecture/SECURITY.md](../../../docs/architecture/SECURITY.md) ; [docs/delivery/QUALITY.md](../../../docs/delivery/QUALITY.md).

Owner: Claude ; branch: feat/JUV-122-living-learner.

Evidence: docs/delivery/VALIDATION-JUV-122.md ; tests/browser/learner-motion.spec.ts.

---

<a id="juv-123"></a>

## JUV-123 — Audit every control, keep demo phones at a fixed height and let learners zoom course images

Milestone **M0** · Frontend/design · 2–3 person-days · status **done**

Dependencies: JUV-120.

### Work

- Inventory every button, link-button, disclosure and form control on the public pages and check each one works as expected
- Give every demo phone one fixed height with an inner scrollbar, while shown, playing and finished
- Let the reader scroll inside a playing demo without being pulled back, and keep "Masquer la démo" available
- Audit every published demo phone and improve its behavior where it falls short
- Owner phone review, 2026-12-11: remove the browser tap highlight from every control, give each control its own pressed feedback, and check that computers show no blue flash either
- Owner request, 2026-12-11: let learners enlarge every shown course image in a full-screen viewer with zoom and pan on phones and computers

### Acceptance criteria

- [ ] No public control is dead, unnamed, too small or clipped at 360 and 1280 px; every internal link resolves
- [ ] A demo phone never grows while it is shown, plays or finishes; overflowing text scrolls inside it and stays keyboard reachable
- [ ] Reduced motion and pages without JavaScript keep a readable, complete transcript
- [ ] No control shows the browser tap highlight; every control keeps visible pressed feedback; a mouse click leaves no focus ring, a control stays under the pointer and its label is not selected by a double click
- [ ] Every shown course image opens a full-screen viewer that fits the image, zooms by button, key, pinch, double tap, wheel and double click, pans by drag and arrow keys, closes with Fermer or Escape back to its link, makes no new request, and works without JavaScript as a link to the image file

### Verification

- npm run verify; both browser suites sequentially; control sweep at 360 and 1280 px; desktop mouse check; every published demo played to the end; viewer gestures at 360 and 1280 px; owner review on a phone

Requirements: USR-04, USR-07.

References: [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/design/COMPONENTS.md](../../../docs/design/COMPONENTS.md) ; [docs/architecture/decisions/016-living-lessons.md](../../../docs/architecture/decisions/016-living-lessons.md).

Owner: Claude ; branch: feat/JUV-123-buttons-demo-phone.

Evidence: docs/delivery/VALIDATION-JUV-123.md ; docs/sessions/2026-12-11-buttons-demo-phone.md.

---

<a id="juv-124"></a>

## JUV-124 — Let learners choose an automatic, light or dark appearance

Milestone **M0** · Frontend/design · 1–1 person-days · status **done**

Dependencies: JUV-118.

### Work

- Owner request, 2026-12-11: record the decision to store an explicit appearance choice on the device and update the privacy notice
- Add an Automatique / Clair / Sombre choice to every public page; Automatique follows the device setting and is the default
- Apply a stored choice before the first paint, including the header lockup, with no flash and no change to the content security policy; the offline fallback page stays script-free and follows the device
- Keep scheme-specific values in the design tokens only, and check that the automatic and explicit dark values cannot drift apart
- Explain how to change the appearance on the help page

### Acceptance criteria

- [ ] Choosing Clair or Sombre changes colours and lockup at once, survives page changes and reloads, and is the only value stored; Automatique removes it and follows the device again
- [ ] A reload with a stored choice paints the chosen scheme before the application script runs; every dark-scheme contrast pair still passes
- [ ] The choice is a native radio group with a visible name, keyboard use, 44 px targets and no axe violation in either scheme; pages without JavaScript show no dead control and follow the device
- [ ] The privacy notice and help page describe the stored choice, how to remove it, and that clearing the reading history does not touch it

### Verification

- npm run verify; both browser suites sequentially; reload with the application script blocked in both schemes, under the production CSP; owner review on a phone

Requirements: USR-04, USR-07.

References: [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md) ; [docs/design/BRAND.md](../../../docs/design/BRAND.md) ; [docs/architecture/decisions/012-local-progress.md](../../../docs/architecture/decisions/012-local-progress.md).

Owner: Claude ; branch: feat/JUV-124-theme-switch.

Evidence: docs/delivery/VALIDATION-JUV-124.md ; docs/sessions/2026-12-11-theme-switch.md.

---

<a id="juv-128"></a>

## JUV-128 — Remove the before/after section from the home page

Milestone **M0** · Frontend/design · 0.5–0.5 person-days · status **done**

Dependencies: JUV-127.

### Work

- Owner request on 2026-12-13 with a screenshot of the home section « Avant · après » (DEC-23)
- Remove the section, its copy, styles and the unused comparison helper; keep lesson 3 and its demo unchanged
- Update home tests and design docs, then let the owner recheck the phone preview before merging

### Acceptance criteria

- [ ] The home page no longer shows the before/after section, with or without JavaScript
- [ ] Lesson 3, its demo and the published course files are unchanged
- [ ] Home accessibility, layout shift and route budget checks still pass

### Verification

- npm run verify; both browser suites sequentially; owner phone preview

Requirements: USR-04.

References: [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md) ; [docs/design/COMPONENTS.md](../../../docs/design/COMPONENTS.md).

Owner: Claude ; branch: feat/JUV-128-remove-home-compare.

Evidence: docs/delivery/VALIDATION-JUV-128.md ; docs/sessions/2026-12-13-copy-and-course-v2.md.

---

<a id="juv-129"></a>

## JUV-129 — Add Open Graph share images once the official origin is configured

Milestone **M0** · Frontend/design · 0.5–1 person-days · status **todo**

Dependencies: JUV-114, JUV-121.

### Work

- Owner decision DEC-24 (2026-12-13): postponed from JUV-121 until the official domain is attached
- Choose and record how images are rendered: a build-time renderer whose installation the owner approves, or images prepared ahead of time
- Emit og:image and its size and alt text with absolute URLs from SITE_URL only

### Acceptance criteria

- [ ] og:image uses the configured official origin and never a pages.dev address
- [ ] Any build-only dependency is recorded in an ADR and stays out of the shipped bundle
- [ ] Share images stay out of the offline cache and the initial image budget

### Verification

- npm run verify; a link-preview check once the official domain is live

Requirements: USR-08.

References: [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md) ; [scripts/site-output.mjs](../../../scripts/site-output.mjs).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-130"></a>

## JUV-130 — Fix the sharing, reminder, install and attestation gaps found in the JUV-121 audit

Milestone **M0** · Frontend/design · 1–2 person-days · status **done**

Dependencies: JUV-121.

### Work

- Owner request, 2026-12-13: fix the points found in Claude's JUV-121 audit
- Offer Google Calendar's prefilled event page next to the calendar file (owner decision DEC-27) and end the file's description with the lesson address
- Keep the reminder time true while the page stays open, past midnight and after sleep
- Show the iPhone install instructions on iPads that present themselves as Macs
- Attestation: keep long names inside the image, focus the empty name field, draw without roundRect, create event identifiers without randomUUID
- Offer WhatsApp when native sharing fails

### Acceptance criteria

- [ ] Nothing is sent anywhere unless the learner chooses it; the privacy page names what Google receives
- [ ] A name of 60 characters without spaces stays inside the image
- [ ] No layout shift when the reminder opens; keyboard, reduced motion and 360px width keep working

### Verification

- npm run verify; browser scenarios for the reminder choices and clock, share failure, iPad invitation and attestation edge cases

Requirements: USR-04, USR-08, DATA-07.

References: [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md) ; [docs/delivery/VALIDATION-JUV-121.md](../../../docs/delivery/VALIDATION-JUV-121.md).

Owner: Claude ; branch: feat/JUV-130-sharing-fixes.

Evidence: docs/delivery/VALIDATION-JUV-130.md ; docs/sessions/2026-12-13-sharing-fixes.md.

---

<a id="juv-131"></a>

## JUV-131 — Give the app rounded and maskable icons for phones and computers

Milestone **M0** · Frontend/design · 0.5–1 person-days · status **done**

Dependencies: JUV-112.

### Work

- Owner request, 2026-12-13: the app icons look too square on phones and computers (DEC-28)
- Derive rounded any icons, maskable Android icons, an Apple touch icon and a rounded favicon from symbol B with a reproducible script
- Declare them in the web app manifest and every page head; record hashes in the brand provenance file

### Acceptance criteria

- [ ] Symbol B, its proportions and colours are unchanged
- [ ] The symbol stays inside the maskable safe zone; Android and Apple icons are opaque
- [ ] Every page links the favicon, the SVG icon and the Apple touch icon

### Verification

- npm run verify; tests/brand-icons.test.mjs; brand asset browser check; a before/after sheet of the icons in context

Requirements: USR-08.

References: [docs/design/BRAND.md](../../../docs/design/BRAND.md) ; [docs/architecture/decisions/003-brand.md](../../../docs/architecture/decisions/003-brand.md).

Owner: Claude ; branch: feat/JUV-131-app-icons.

Evidence: docs/delivery/VALIDATION-JUV-131.md ; docs/sessions/2026-12-13-app-icons.md.

---

<a id="juv-133"></a>

## JUV-133 — Make the course attestation easy to find and to earn

Milestone **M0** · Frontend/design · 1–2 person-days · status **in_review**

Dependencies: JUV-121.

### Work

- Found in JUV-113: all four testers observed on 2026-12-16 were blocked at the attestation; Claude reproduced it on 2026-12-17 (owner asked for the ticket the same day)
- End of the last lesson: show the attestation, or a direct link to it, before the paid offer
- Course page: once every lesson is read, place the attestation at the top
- Name each unread lesson with a link, instead of a count only
- Say in the reading-progress question that the attestation needs consent, and let the learner give consent from the course page; lessons read before consent still never count (DEC-19)
- Owner reviews the new French copy before merge

### Acceptance criteria

- [ ] After reading every lesson with consent, the learner sees the attestation or a direct link to it on the first screen past the last lesson's end, before the paid offer
- [ ] On the course page the attestation is above the fold once every lesson is read, on a 360px phone and on a computer
- [ ] Unread lessons are listed by title, each with a link
- [ ] Before consent, both the question and the course page say that the attestation needs it; consent can be given from the course page
- [ ] Nothing is stored without consent; keyboard, reduced motion, no-JavaScript output and 360px width keep working

### Verification

- npm run verify; PLAYWRIGHT_CHANNEL=chrome npm run test:e2e, then PLAYWRIGHT_CHANNEL=chrome npm run test:reader; browser scenarios for the reproduced paths (consent accepted, declined or unanswered; lessons skipped or not read to the end); a focused retest with a tester

Requirements: USR-04, USR-08, DATA-07.

References: [docs/reviews/M0-ACCEPTANCE.md](../../../docs/reviews/M0-ACCEPTANCE.md) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md).

Owner: Claude ; branch: feat/JUV-133-attestation-access.

Evidence: docs/delivery/VALIDATION-JUV-133.md ; docs/sessions/2026-12-17-tester-feedback-and-attestation.md.

---

<a id="juv-135"></a>

## JUV-135 — Brighten the light scheme with the owner's chosen variant

Milestone **M0** · Frontend/design · 1–2 person-days · status **in_review**

Dependencies: JUV-124.

### Work

- Owner choice, 2026-12-19: light variant B, dark scheme unchanged (DEC-37)
- Move variant B into shared tokens, with the dark value of each new role equal to the current one
- Extend the same treatment to the pages and components the comparison did not show
- Extend the contrast pairs and browser tests, then compare the dark scheme before and after
- Owner reviews the result before merge: on 2026-12-20 the owner adopted JUV-136, which builds on these changes (DEC-38); merged into main and pushed with it on 2026-12-21

### Acceptance criteria

- [ ] The light scheme matches variant B on the home page, lessons and exercises, and is consistent on every public page
- [ ] The dark scheme is identical to the previous one
- [ ] Every contrast pair passes in both schemes, and automated accessibility checks find no violation on public pages
- [ ] The owner approves the result

### Verification

- npm run verify; npm run test:e2e; npm run test:reader; before/after captures of the dark scheme

Requirements: USR-05.

References: [docs/design/BRAND.md](../../../docs/design/BRAND.md) ; [docs/architecture/decisions/018-appearance-choice.md](../../../docs/architecture/decisions/018-appearance-choice.md).

Owner: Claude ; branch: feat/JUV-135-brighter-light-scheme.

Evidence: docs/delivery/VALIDATION-JUV-135.md.

---

<a id="juv-136"></a>

## JUV-136 — Raise the visual design with the approved colours

Milestone **M0** · Frontend/design · 2–4 person-days · status **in_review**

Dependencies: JUV-124.

### Work

- Owner review of JUV-135, 2026-12-19: clear and airy as the testers asked, but too dull and not engaging enough; propose a much more professional, richer design with the same colours
- Work from the JUV-135 changes in a separate folder, so that both versions can be compared
- Use the approved colours as areas, light and relief on every public page, in both schemes, without changing course content
- Check tablet and very small phone widths, contrast, accessibility, motion preferences and page weight
- Owner compares both versions, then decides: the owner adopted this design on 2026-12-20 (DEC-38)
- Audit after adoption, as the owner asked: fix every gap found without creating new ones; merged into main and pushed on 2026-12-21 at the owner's request

### Acceptance criteria

- [ ] The approved colour values, the logo and the course text are unchanged, and the page background stays white in the light scheme
- [ ] Every public page works from 320 to 1920 px without sideways scroll, cut words or overlapping content
- [ ] Every contrast pair passes in both schemes, and automated accessibility checks find no violation on public pages
- [ ] Initial JavaScript stays under 250 KiB compressed, and no image, font or dependency is added
- [ ] The owner approves the result

### Verification

- npm run verify; npm run test:e2e; npm run test:reader; before/after captures at phone, tablet and desktop widths in both schemes

Requirements: USR-05.

References: [docs/design/BRAND.md](../../../docs/design/BRAND.md) ; [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/design/COMPONENTS.md](../../../docs/design/COMPONENTS.md).

Owner: Claude ; branch: feat/JUV-136-visual-upgrade.

Evidence: docs/delivery/VALIDATION-JUV-136.md.

---

<a id="juv-137"></a>

## JUV-137 — Let a newcomer understand and act within two minutes

Milestone **M0** · Frontend/design · 2–4 person-days · status **in_progress**

Dependencies: JUV-120.

### Work

- Found in JUV-113 feedback R2 and R3 (2026-12-24): two young professionals in the target audience failed at the entry; one stopped because it felt too formal, the other understood nothing and could do nothing
- Before designing, the owner watches the R3 person for about ten minutes without helping, and asks R2 which screen ended the visit; adjust this ticket to what is observed
- Home: one plain sentence saying what the visitor can do here, one main button, and a short challenge on the first screen that needs no account; the current challenge sits several screens down
- Shorten the path from the home page to the first lesson, now three buttons
- Explain before the first exercise that it is done in ChatGPT or Claude, and how to come back
- Propose warmer French copy that keeps the formal address (vouvoiement); the owner approves it before merge
- List separately what would need a new course version, such as showing a result before account creation in lesson 1; published version 2 stays unchanged and version 3 needs an owner decision
- Consider asking to save progress at the end of the first lesson; this changes DEC-19 and needs an owner decision
- Owner review, 2026-12-24 (DEC-39): shorter title; fewer colours, one blue action colour

### Acceptance criteria

- [ ] On a 360px phone, the first screen of the home page says what the visitor can do and offers an action that needs no account
- [ ] The first lesson opens in at most two taps from the home page
- [ ] At least three people from the target audience, alone and on their own phone, say correctly what the site is for and complete a first action without help; every failure is recorded
- [ ] Keyboard, reduced motion, no-JavaScript output and 360px width keep working
- [ ] The owner approves the copy and the result

### Verification

- npm run verify; PLAYWRIGHT_CHANNEL=chrome npm run test:e2e, then PLAYWRIGHT_CHANNEL=chrome npm run test:reader; phone captures before and after; anonymous notes of the unassisted retest in M0-ACCEPTANCE

Requirements: USR-04, USR-08.

References: [docs/reviews/M0-ACCEPTANCE.md](../../../docs/reviews/M0-ACCEPTANCE.md) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md) ; [docs/design/UX.md](../../../docs/design/UX.md).

Owner: Claude ; branch: feat/JUV-137-home-challenge.

Evidence: docs/delivery/VALIDATION-JUV-137.md ; docs/sessions/2026-12-24-home-challenge.md.

---

<a id="juv-143"></a>

## JUV-143 — Home page in steps, title animation and realistic demo phones

Milestone **M0** · Frontend/design · 2–4 person-days · status **in_review**

Dependencies: JUV-120.

### Work

- Owner request, 2026-12-24 (DEC-41): present the home page as steps with next and previous controls
- Remove the gold line under the home title; add a small animation around the title
- Propose a strategy to replace most of the text with images, icons, demos and charts; the owner chooses before any further stage
- Make the demos and examples closer to real life, with real phone screens; published course content stays unchanged

### Acceptance criteria

- [ ] The home page shows one step at a time; next, previous and the browser's Back button move by one step
- [ ] The first step keeps the one-minute challenge above the fixed bars on a 360px phone
- [ ] Without JavaScript every step is readable, and the steps work before the script arrives
- [ ] The title animation plays once, for less than three seconds, and never with reduced motion
- [ ] Every published demo shows a phone with a status bar, an app bar, a message box and a keyboard while typing, without any vendor's brand
- [ ] The owner approves the result, the new French words and one option of the visual strategy

### Verification

- npm run verify; main and reader browser suites; captures at 360 and 1280 px in both schemes

Requirements: USR-04, USR-07, USR-08.

References: [docs/design/VISUAL-STRATEGY.md](../../../docs/design/VISUAL-STRATEGY.md) ; [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md).

Owner: Claude ; branch: feat/JUV-143-home-steps.

Evidence: docs/delivery/VALIDATION-JUV-143.md ; docs/sessions/2026-12-24-home-steps.md.

---

<a id="juv-144"></a>

## JUV-144 — Exercises as cards, one instruction at a time

Milestone **M0** · Frontend/design · 3–5 person-days · status **in_review**

Dependencies: JUV-109.

### Work

- Owner request, 2026-12-24 (DEC-41): start stage 1 of the visual strategy
- Share the step navigation of the home page with the exercise page
- Show one instruction per card with a pictured action; draw the material to use as a message, a document or a list of facts with a copy button
- Keep the published words, the course versions and the rule that no answer is stored

### Acceptance criteria

- [ ] Every published instruction appears once, with all its words, on its own card
- [ ] Next, previous and the browser's Back button move by one card and keep the draft and the ticked criteria
- [ ] The material is copied exactly; a refused clipboard falls back or says so
- [ ] The original text of the anonymisation exercise is not offered on the card that sends the anonymous version
- [ ] Without JavaScript the whole exercise is readable and usable
- [ ] The owner approves the result and the new French words

### Verification

- npm run verify; main and reader browser suites; captures at 360 and 1280 px

Requirements: USR-04, USR-07, USR-08.

References: [docs/design/VISUAL-STRATEGY.md](../../../docs/design/VISUAL-STRATEGY.md) ; [docs/architecture/decisions/011-practice.md](../../../docs/architecture/decisions/011-practice.md).

Owner: Claude ; branch: feat/JUV-144-exercise-cards.

Evidence: docs/delivery/VALIDATION-JUV-144.md ; docs/sessions/2026-12-24-exercise-cards.md.

---

<a id="juv-145"></a>

## JUV-145 — N0 course: a narrated video and an audio reading for every lesson

Milestone **M0** · Frontend/education/design · 5–10 person-days · status **in_review**

Dependencies: JUV-109.

### Work

- Owner request, 2026-12-24 (DEC-42): produce all the videos and sounds of the free course without the owner's intervention, with free tools, and raise the media weight limits where needed
- ADR-019: local studio, synthetic voices that may be used commercially, file formats, weights, hosting and playback; amend ADR-016
- Write eight short narrations and eight spoken versions of the published lessons, with no new fact
- Compose, narrate, score and render one video for each lesson; speak each lesson in full
- Show both at the top of the lesson page: nothing plays or downloads before a request, weights are written, and the passage being read is marked in the page
- After the owner's first viewing on 2026-12-24, and at their request: correct five words that sound wrong and the presenter's hands, only where the result is surely better
- After the owner's report on 2026-12-24 that nothing plays in Opera on their Linux computer: add a copy in open formats for the browsers without H.264 and AAC, and say it plainly when a browser reads neither
- After the owner's answer on 2026-12-25 (words and films approved): give the presenter of the pages the same arms and hands as in the films

### Acceptance criteria

- [ ] Each lesson of N0 v2 offers a video with burnt-in captions and a transcript, and an audio reading
- [ ] Nothing is requested and nothing plays before the learner asks; the weight is written next to each choice
- [ ] Playback works with a host that answers without byte ranges, with the public security policy, and offline reading is unchanged
- [ ] The page states that the voices are synthetic; no real product screen is presented as genuine
- [ ] Published course documents are unchanged
- [ ] The owner watches and listens to the result, then decides to publish, change or stop

### Verification

- npm run verify; main and reader browser suites; captures of every scene; loudness, duration and speech-recognition checks; playback on a real Android phone and in Safari

Requirements: USR-04, DATA-03.

References: [docs/architecture/decisions/016-living-lessons.md](../../../docs/architecture/decisions/016-living-lessons.md) ; [docs/architecture/decisions/013-public-offline.md](../../../docs/architecture/decisions/013-public-offline.md) ; [docs/product/COURSE-DESIGN.md](../../../docs/product/COURSE-DESIGN.md) ; [docs/design/MOTION.md](../../../docs/design/MOTION.md).

Owner: Claude ; branch: feat/JUV-145-course-media.

Evidence: docs/delivery/VALIDATION-JUV-145.md ; docs/sessions/2026-12-24-course-media.md.

---

<a id="juv-146"></a>

## JUV-146 — Phone home page: a welcome screen, then the challenge alone

Milestone **M0** · Frontend/design · 0.5–1 person-days · status **in_review**

Dependencies: JUV-120.

### Work

- Owner request, 2026-12-25 (DEC-43), before publishing JUV-145: make the first phone screen airier and better presented, as two screens or as one
- Two screens on phones: a welcome with the title and the four papers, then the challenge alone; computers keep one screen
- The welcome moves on by itself after five seconds, once, and stays at the first touch
- Better presentation and hook for the challenge

### Acceptance criteria

- [ ] On a phone the welcome shows its title and its button without scrolling
- [ ] It opens the challenge after five seconds, only once per visit, and never after a touch, a key or a scroll, with reduced motion, on a computer, or for a returning learner
- [ ] The whole challenge can be played above the fixed bars on a 360 x 800 phone
- [ ] Without JavaScript the welcome and the challenge follow each other, and both screens work before the script arrives
- [ ] The owner approves the two screens and the new French words

### Verification

- npm run verify; main and reader browser suites; captures at 320, 360, 392, 600 and 1280 px

Requirements: USR-04, USR-07.

References: [docs/design/MOTION.md](../../../docs/design/MOTION.md) ; [docs/design/UX.md](../../../docs/design/UX.md) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md).

Owner: Claude ; branch: feat/JUV-146-phone-home.

Evidence: docs/delivery/VALIDATION-JUV-146.md ; docs/sessions/2026-12-25-phone-home.md.

---

<a id="juv-138"></a>

## JUV-138 — Keep the site usable on a very weak connection

Milestone **M0** · Frontend · 1.5–3 person-days · status **in_review**

Dependencies: JUV-112.

### Work

- Found in JUV-113 feedback R5 (2026-12-24): on a very weak connection in Cameroon, a student reloaded the page several times and waited a few minutes
- Reproduce with the service worker active: slow connection, a cut during installation, then a reload; record what the reader sees
- Amend ADR-013: compare a smaller first download (page shell and current lesson), resuming with the files already received, and leaving out older course versions
- Start the offline download only once the page is usable, and do not fetch again what the page has just loaded
- Reduce the JavaScript and fonts needed before the first lesson can be read, where the measurements justify it

### Acceptance criteria

- [ ] Before and after figures are recorded under the same conditions: 400 kbit/s with 400 ms latency, and 100 kbit/s with 800 ms latency
- [ ] A cut during the offline download does not discard the files already received, and pages never mix two releases
- [ ] The offline download does not delay the page being read
- [ ] Lesson text can be read before JavaScript has finished loading
- [ ] Offline reading, the update notice and the privacy limits of ADR-013 keep working

### Verification

- npm run verify; PLAYWRIGHT_CHANNEL=chrome npm run test:e2e, then PLAYWRIGHT_CHANNEL=chrome npm run test:reader; a browser scenario that cuts the connection during installation; a retest on a real Android phone with a weak connection

Requirements: USR-04, USR-07.

References: [docs/architecture/decisions/013-public-offline.md](../../../docs/architecture/decisions/013-public-offline.md) ; [docs/reviews/M0-ACCEPTANCE.md](../../../docs/reviews/M0-ACCEPTANCE.md) ; [docs/delivery/QUALITY.md](../../../docs/delivery/QUALITY.md).

Owner: Claude ; branch: feat/JUV-138-weak-connection.

Evidence: docs/delivery/VALIDATION-JUV-138.md ; docs/architecture/decisions/013-public-offline.md ; docs/sessions/2026-12-24-weak-connection.md.

---

<a id="juv-139"></a>

## JUV-139 — Keep the phone's bar icons visible in the installed app

Milestone **M0** · Frontend · 0.25–0.5 person-days · status **in_review**

Dependencies: JUV-112.

### Work

- Reported by the owner on 2026-12-24 with a screenshot: in the installed app, the time, battery and Back/Home buttons are black on night-blue bars
- Give the bars the page colour of the phone's own light or dark setting

### Acceptance criteria

- [ ] In the installed Android app, the phone's status icons and navigation buttons stay readable in its light and dark settings
- [ ] The owner confirms on the phone that showed the problem

### Verification

- npm run verify; the installed app on the owner's phone, in both settings

Requirements: USR-04.

References: [docs/architecture/decisions/013-public-offline.md](../../../docs/architecture/decisions/013-public-offline.md) ; [docs/design/BRAND.md](../../../docs/design/BRAND.md).

Owner: Claude ; branch: feat/JUV-139-system-bars.

Evidence: docs/delivery/VALIDATION-JUV-139.md.

---

<a id="juv-141"></a>

## JUV-141 — Test an audio version of lesson 1, read by the owner

Milestone **M0** · Frontend/education · 2–4 person-days · status **todo**

Dependencies: none.

### Work

- Owner decision, 2026-12-24 (DEC-40): an optional audio reading of each lesson in the owner's voice; the first test covers lesson 1 of the N0 course
- Write an ADR before any code, amending ADR-016: file format and bitrate that play on Android Chrome and Safari, size per minute, where the file lives, Content-Security-Policy media source, and whether adding audio to a published course version needs a new version (DATA-03)
- In the ADR, keep audio out of the first offline download (ADR-013, JUV-138): it is fetched only when the learner presses play or asks to keep it offline
- Claude adapts the lesson text into a reading script; the owner records it on a phone in a quiet room; this workstation had no audio encoder on 2026-12-24, so the ADR names the tool
- Native audio player with French labels in the i18n catalogue, no autoplay, keyboard operable; the lesson text stays the full transcript
- Test with at least three testers, on a weak connection where possible
- Note, 2026-12-24: JUV-145 delivers the ADR (ADR-019), the player and a synthetic reading of every lesson (DEC-42); what remains is the test with three testers and, if the owner still wants it, their own voice in the same player

### Acceptance criteria

- [ ] The ADR is accepted by the owner before the player is built
- [ ] Lesson 1 offers the owner's recording at no more than 300 KB per minute of speech, unless the ADR justifies another figure
- [ ] The audio never starts on its own and nothing of it is downloaded before the learner asks
- [ ] Offline reading and the JUV-138 weak-connection figures do not get worse
- [ ] For each tester: lesson finished or not, quiz result, preference between reading and listening, and the connection used; no names stored
- [ ] The owner decides to continue, change or stop, and the decision is recorded

### Verification

- npm run verify; PLAYWRIGHT_CHANNEL=chrome npm run test:e2e, then PLAYWRIGHT_CHANNEL=chrome npm run test:reader; playback checked on a real Android phone and in Safari

Requirements: DATA-03, USR-04.

References: [docs/architecture/decisions/016-living-lessons.md](../../../docs/architecture/decisions/016-living-lessons.md) ; [docs/architecture/decisions/013-public-offline.md](../../../docs/architecture/decisions/013-public-offline.md) ; [docs/product/COURSE-DESIGN.md](../../../docs/product/COURSE-DESIGN.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.
