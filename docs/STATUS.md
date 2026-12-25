# Current status — Juvanga

Updated on 2026-12-25. **F0 complete; M0 underway. JUV-101–112 and JUV-115–117 done; N0 course v1 published (DEC-18), v2 published beside it (DEC-22); frontend plan JUV-118–122, JUV-130 (audit fixes) and JUV-131 (app icons) done; JUV-123–128 (owner corrections, appearance, copy audit, interface copy, course v2, home fix) done; JUV-113 and JUV-137 in progress, JUV-133, JUV-135, JUV-136, JUV-138, JUV-139, JUV-143, JUV-144, JUV-145 and JUV-146 in review, JUV-132 done, JUV-114 blocked. M1 local database foundation (JUV-201) done.**

## Stable decisions

Juvanga; symbol B (J + sun); night/sand/gold; React/TypeScript/Vite/Motion. M0 is free and anonymous; M1 adds accounts/reviews; M2 is the commercial pilot. Published course versions and rubrics remain immutable.

## Repository

Latest deployment: JUV-143 and JUV-144 on `main`; `31291b0` passed CI on 2026-12-24 and all 97 live files match its build ([evidence](operations/M0-RELEASE.md#juv-143-and-juv-144-deployment-evidence--2026-12-24)). Use isolated Node 24/npm 11. Pages serves `main` with automatic deployments, so every merge to `main` republishes the public nonindexable technical site.

## Current work and evidence

**JUV-145** (Claude, `feat/JUV-145-course-media`, 2026-12-24, `in_review`, publication approved): every lesson of the free course offers a captioned film and a full audio reading, made on the owner's computer with synthetic voices ([DEC-42](product/DECISIONS.md#dec-42-narrated-videos-and-audio-readings-for-the-free-course--2026-12-24), [ADR-019](architecture/decisions/019-lesson-media.md), [evidence](delivery/VALIDATION-JUV-145.md)). Corrected after the owner's viewing, for Opera on Linux, then on the pages, where the presenter has the arms of the films. The owner approved the words and films, then the publication, on 2026-12-25.

**JUV-146** (Claude, `feat/JUV-146-phone-home`, from JUV-145, 2026-12-25, `in_review`, publication approved): on phones the home page opens on a welcome screen, then the challenge alone ([DEC-43](product/DECISIONS.md#dec-43-the-phone-home-page-opens-on-a-welcome-screen--2026-12-25), [evidence](delivery/VALIDATION-JUV-146.md)). The owner approved publishing it with JUV-145.

**JUV-143** (Claude, `feat/JUV-143-home-steps`, 2026-12-24, `in_review`, merged): home page in three steps, papers around the title, realistic demo phones ([DEC-41](product/DECISIONS.md#dec-41-home-page-in-steps-no-line-under-the-title-realistic-demo-phones--2026-12-24), [evidence](delivery/VALIDATION-JUV-143.md)); [visual strategy](design/VISUAL-STRATEGY.md) stage 1 chosen.

**JUV-144** (Claude, `feat/JUV-144-exercise-cards`, 2026-12-24, `in_review`, live): exercises as cards, one instruction at a time, with material to copy; published words unchanged ([evidence](delivery/VALIDATION-JUV-144.md)). The same change repairs the browser tests behind the failed GitHub check of `74fd91e`.

**JUV-137** (Claude, `feat/JUV-137-home-challenge`, 2026-12-24, `in_progress`): "find the two AI errors" challenge on the first home screen; shorter title and one blue action colour ([DEC-39](product/DECISIONS.md#dec-39-shorter-home-title-one-minute-challenge-and-one-action-colour--2026-12-24)); live; the exercise page links to ChatGPT and Claude and says how to come back ([evidence](delivery/VALIDATION-JUV-137.md)). JUV-139: the installed app's bars follow the phone's light or dark setting ([evidence](delivery/VALIDATION-JUV-139.md)).

**JUV-136** (Claude, `feat/JUV-136-visual-upgrade`, 2026-12-21, `in_review`): richer design; its colours are superseded by DEC-39; adopted on 2026-12-20 ([DEC-38](product/DECISIONS.md#dec-38-visual-design-the-juv-136-proposal-is-adopted--2026-12-20)), audited, live since 2026-12-21; real-phone check and tester retest remain ([evidence](delivery/VALIDATION-JUV-136.md)).

**Done and live** (Claude): dark scheme, reading history and home demo ([JUV-118](delivery/VALIDATION-JUV-118.md), [JUV-119](delivery/VALIDATION-JUV-119.md), [JUV-120](delivery/VALIDATION-JUV-120.md)); sharing and attestation ([JUV-121](delivery/VALIDATION-JUV-121.md); images moved to JUV-129); animated learner ([JUV-122](delivery/VALIDATION-JUV-122.md)); controls and appearance ([JUV-123](delivery/VALIDATION-JUV-123.md), [JUV-124](delivery/VALIDATION-JUV-124.md)); [copy audit](reviews/COPY-AUDIT.md) and course v2 ([JUV-126](delivery/VALIDATION-JUV-126.md), [JUV-127](delivery/VALIDATION-JUV-127.md), JUV-128): v1 stays listed, and v1 read marks do not count in v2; audit fixes and app icons ([JUV-130](delivery/VALIDATION-JUV-130.md), [JUV-131](delivery/VALIDATION-JUV-131.md)). Decisions: DEC-19 to DEC-28 in [DECISIONS.md](product/DECISIONS.md).

**JUV-201** (Codex, `done`): local PostgreSQL 17 with forced RLS and fictional seed; [ADR-014](architecture/decisions/014-local-database.md), [evidence](delivery/VALIDATION-JUV-201.md).

**JUV-111** (Claude, `done`): support contact, retention rule, operator and owner-validated Cloudflare notice live on `260ddbf` ([remote checks](operations/M0-RELEASE.md#corrected-notice-deployment-evidence--2026-11-21), [evidence](delivery/VALIDATION-JUV-111.md)). Not legal review.

Earlier: [reader](delivery/VALIDATION-JUV-108.md), [practice](delivery/VALIDATION-JUV-109.md), [local resume](delivery/VALIDATION-JUV-110.md), [offline snapshot](delivery/VALIDATION-JUV-112.md) ([ADR-013](architecture/decisions/013-public-offline.md)).

## Release gates and next work

**JUV-116** (Claude, `done`): launch offer on AI at work approved; nothing is on sale ([launch offer](product/OFFERS.md), [DEC-15](product/DECISIONS.md#dec-15-launch-offer--2026-11-27)). **JUV-117** (Claude, 2026-12-04, `done`): four owner review passes applied ([DEC-16](product/DECISIONS.md#dec-16-n0-review-feedback-and-honest-persuasion--2026-12-03), [ADR-016](architecture/decisions/016-living-lessons.md)). Owner-reported approval and walkthrough ([DEC-17](product/DECISIONS.md#dec-17-n0-editorial-approval--2026-12-04)); publication decided ([DEC-18](product/DECISIONS.md#dec-18-n0-publication-and-withdrawal--2026-12-04)), `meeting-notes-action-plan` withdrawn. [Evidence](delivery/VALIDATION-JUV-117.md).

JUV-113: owner Claude (reassigned from Codex, 2026-11-26); branch `docs/JUV-113-entry-and-network-feedback`; date 2026-12-24; status `in_progress`. Five testers recruited; the owner facilitates ([DEC-30](product/DECISIONS.md#dec-30-m0-acceptance-testers-facilitator-and-participant-records--2026-12-14)). Four testers observed on 2026-12-16. All were blocked at the attestation ([JUV-133](delivery/VALIDATION-JUV-133.md)); they want a fuller free course ([summary](reviews/M0-ACCEPTANCE.md#sessions-of-2026-12-16-owners-summary)). [Feedback of 2026-12-24](reviews/M0-ACCEPTANCE.md#feedback-reported-outside-sessions): two target users failed at the entry (JUV-137); a weak connection slowed a student ([JUV-138](delivery/VALIDATION-JUV-138.md), merged 2026-12-24). JUV-114: owner Codex, reassigned for repository preparation; branch `feat/JUV-114-domain-record`; date 2026-11-20; status `blocked` (preparation only). **`juvanga.com` is purchased and active at Cloudflare Registrar**, evidenced by owner-supplied screenshots; see [registration facts and limits](operations/M0-RELEASE.md#domain-registration-evidence--2026-11-12). Custom-domain DNS/HTTPS attachment and email verification remain unverified. No official production origin or rollback exists. Official release requires completed acceptance; the separately authorized technical bootstrap is described in [the release record](operations/M0-RELEASE.md#technical-bootstrap-authorized--2026-11-20). Real testers, physical devices, non-Chromium, screen readers and independent learner review remain unverified.

No business backend, hosted database, real accounts, SMTP, synchronization or English translation. ADR-005 requires review before real accounts. M0 course accountable owner/reviewer: project owner, self-appointed on 2026-11-07. Maintainer/C1 roles remain unassigned; the M0 hosting/support operator is confirmed; [decisions](product/DECISIONS.md).

Commands: `npm run context`, `npm run next`, `npm run verify`, `node scripts/preview-draft.mjs content/drafts/premiers-pas-ia 4180 v2.json` (phone preview), `npm run db:start`, `npm run test:db`, `npm run db:stop`, `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`, `PLAYWRIGHT_CHANNEL=chrome npm run test:reader`. Run browser suites sequentially.

**Next:** the owner watches and listens to JUV-145, then decides on publication; owner's look at the exercise cards and their words, then three newcomers alone (JUV-144); [DEC-40](product/DECISIONS.md#dec-40-three-proposals-adopted-for-a-first-test-acquisition-videos-lesson-audio-a-visible-human-side--2026-12-24) tests JUV-140–142 (P0); retest JUV-138 on Android; JUV-139 check on the owner's phone; JUV-137 unassisted retest; a tester retests JUV-133 (copy approved); remaining JUV-113 sessions; [N1 plan](product/N1-COURSE.md) approved ([DEC-34](product/DECISIONS.md#dec-34-n1-plan-approved-workshops-in-person--2026-12-17)); its French materials need a ticket. JUV-409 (P1) plans notifications ([DEC-29](product/DECISIONS.md#dec-29-notifications-limited-to-new-courses-and-course-promotions--2026-12-13)). JUV-202 depends on JUV-114.

Latest handoffs: [phone home page](sessions/2026-12-25-phone-home.md), [films and readings](sessions/2026-12-24-course-media.md).
