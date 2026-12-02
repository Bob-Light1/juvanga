# Handoff — 2026-12-02 — Claude

- Ticket(s), branch and commit if any: JUV-117, `feat/JUV-117-n0-course`, pushed at `5c69ce2`.
- Session objective: Complete the owner screenshots for the N0 course draft `premiers-pas-ia`.
- Completed / evidence: All 8 planned screens are covered by 10 annotated WebP files (owner captures of 2026-11-28 and 2026-12-02), listed in the [draft README](../../content/drafts/premiers-pas-ia/README.md#owner-screenshots). Lesson 1 now follows the observed ChatGPT sign-up and settings path. It warns that both vendors' training toggles were on for new accounts and names Claude's “Rename” and “Delete”. The draft is in the [review copy](../reviews/premiers-pas-ia-v1.md).
- Commands actually run and results: On Node 24, `npm run course:review` and `npm run verify` both passed. The phone preview (`node scripts/preview-draft.mjs content/drafts/premiers-pas-ia 4180`) served the lesson and images with HTTP 200, then was stopped.
- Not verified: Browser suites (`test:e2e`, `test:reader`) were not run. The ChatGPT history menu and phone history gestures were not captured, so lesson 1 no longer mentions a long press. Cameroon availability dates from 2026-11-27. The owner has not yet reviewed the lessons on a phone.
- New decisions (ADR/DEC links): Owner, 2026-12-02: keep the ChatGPT captures in English and French as taken ([N0 plan](../product/N0-COURSE.md#visuals)).
- Blockers / owner / next action: Owner review of the six lessons, then a walkthrough by someone who did not write the course.
- Files in progress and conflict risks: None uncommitted. Original screenshots stay in the owner's `~/Pictures/Screenshots` and contain personal data; never commit them.
- Next task and first command: `npm run task -- JUV-117`, then record the owner's review.
