---
name: juv-course
description: Design or revise a Juvanga course with the method proven by N0, from brief to owner review.
argument-hint: "[course code or course-id] [step: brief|plan|draft|review|publish]"
disable-model-invocation: true
---

Design or revise the Juvanga course `$ARGUMENTS`.

The method is in `docs/product/COURSE-DESIGN.md`; file formats and validation are in `docs/architecture/PUBLIC-CONTENT.md`. Read the guide section that matches the current step; do not copy either document here or into the course files.

1. **Locate.** Run `npm run --silent context`, then find the course's ticket with `npm run next` or `npm run --silent task -- JUV-xxx`. Check its owner and branch; if another owner holds it, ask the project owner first. Find the plan (`docs/product/<CODE>-COURSE.md`) and any draft (`content/drafts/<course-id>/`). Say in French which step the course is at.
2. **Brief** (guide §2). If there is no plan, ask the owner only for what is missing: level, format, audience, outcome, time. Offer a recommended answer for each question.
3. **Plan** (guide §2, §3, §8). Write or update the plan with the outcome, entry assumptions, sequence table, final criteria, visuals and vendor checks. Stop and ask for the owner's approval; record it in the plan.
4. **Vendor check** (guide fixed rule 7). List the screens the owner must capture and the facts to research. Record dated sources in `docs/SOURCES.md`. Never write an interface label from memory.
5. **Draft** (guide §4 to §8).
   - Self-paced: write the French draft in `content/drafts/<course-id>/vN.json` with its README, and register it in `scripts/course-review.mjs`.
   - In person: write session plans, trainer notes, handouts and follow-up work in the plan document.
   - A correction to a published version is always a new version that keeps the carried-over IDs.
6. **Check.** On Node 24: `npm run check:content`, `npm run course:review`, `npm run check:course`, then `npm run verify`. Fix every failure before review. Walk the guide's §10 checklist and report each item.
7. **Preview** (self-paced). Run `node scripts/preview-draft.mjs content/drafts/<course-id> 4180 vN.json` and give the owner the local network address for a phone.
8. **Owner review.** Present what changed, the open questions and the checklist result in French. Apply each pass, and record the owner's choices in `docs/product/DECISIONS.md`. A walkthrough by someone who did not write the course follows.
9. **Publish** only after the owner's explicit decision in this conversation. Follow the authoring contract for the public copy, review metadata, publication time and catalogue entry. Paid-level material is never published to `content/public`.

At the end of each session, update the ticket, `docs/STATUS.md` and a short handoff, as `/juv-close` describes. Do not commit, push or deploy unless the owner asks.
