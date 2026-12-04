# JUV-117 — Free N0 course on AI assistants

Owner: Claude. Branch: `feat/JUV-117-n0-course`. Date: 2026-12-04.
Plan: [N0-COURSE.md](../product/N0-COURSE.md). Decisions: [DEC-16](../product/DECISIONS.md#dec-16-n0-review-feedback-and-honest-persuasion--2026-12-03), [DEC-17](../product/DECISIONS.md#dec-17-n0-editorial-approval--2026-12-04), [DEC-18](../product/DECISIONS.md#dec-18-n0-publication-and-withdrawal--2026-12-04). Reader changes: [ADR-016](../architecture/decisions/016-living-lessons.md). Editorial record: [draft README](../../content/drafts/premiers-pas-ia/README.md). History: [handoff](../sessions/2026-12-03-n0-owner-feedback.md).

## Delivered

- `premiers-pas-ia` v1 is in the public inventory, published at `2026-12-04T12:17:43Z`. It has eight lessons in schema 3, with folded conversation demos, quizzes and an exercise per lesson. Its N1 page tells no fake urgency.
- The public file equals the approved draft except `status` and `publishedAt`. Its ten screenshots under `apps/web/public/media/` equal the reviewed draft assets. `tests/content.test.mjs` checks both.
- `meeting-notes-action-plan` v1 left the public inventory; its published file is unchanged in Git history (`d48370a`).

## Acceptance criteria

- **Reading needs no account or payment; vendor exercises work on free plans.** The course states this, and every exercise can be done by pasting text. The owner reported checking free-plan features and availability (DEC-17). Exact attachment limits remain unverified and are not stated.
- **Screenshots contain no personal data, have text alternatives and capture dates, and stay within budgets.** All ten are cropped owner captures from test accounts (draft README). They load on request only, and verify's budget checks pass.
- **Pages state that Juvanga is not affiliated with the vendors.** Done, in the course and on the N1 page.
- **Owner review and non-author walkthrough recorded before publication.** Recorded in DEC-17 on the owner's statement; no observation sheet is in the repository.

## Validation (Node 24.22.3)

- `npm run verify`: 106 unit tests passed, check:course and check:docs OK, budgets passed.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`: 25 passed. `PLAYWRIGHT_CHANNEL=chrome npm run test:reader`, run afterwards: 28 passed.
- The owner tested the draft on a phone and on a second browser (2026-12-04).

## Deployment

PR #9 was merged on 2026-12-04 (`main` `22d97b5`), and its CI passed. The live `pages.dev` site matches a local build file for file, and headless Chrome checks passed ([deployment evidence](../operations/M0-RELEASE.md#n0-course-deployment-evidence--2026-12-04)).

## Not verified

- Screen readers and independent tester observations (JUV-113).
