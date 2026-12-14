# Handoff — 2026-12-14 — Claude

- Ticket(s), branch and commit if any: JUV-132 (`done`); branch `docs/JUV-132-course-design-guide`, based on `main` at `084d73c`.
- Session objective: write the course design guide, create `/juv-course`, and try it on N1 module 1.
- Completed / evidence: [VALIDATION-JUV-132](../delivery/VALIDATION-JUV-132.md):
  - the [guide](../product/COURSE-DESIGN.md);
  - the [skill](../../.claude/skills/juv-course/SKILL.md);
  - the [N1 trial outline](../product/N1-COURSE.md);
  - pointers in CLAUDE.md and the content rule;
  - four guide amendments from the trial.
- Commands actually run and results: `npm run backlog:generate` (106 tickets); `npm run check:docs` passed; `npm run verify` on Node 24.22.3 passed (144 unit tests, PWA cache unchanged at `juvanga-public-f2afbec4e339733ec4a0`). Browser suites not run: no app code changed.
- Not verified: the skill was followed by hand, not invoked; the N1 proposals and vendor facts await the owner and research.
- New decisions (ADR/DEC links): [DEC-31](../product/DECISIONS.md#dec-31-course-prerequisites-learners-own-tasks-and-the-course-design-guide--2026-12-14): no mandatory course, the fictional company, learners' own tasks, and the AGENTS.md pointer.
- Blockers / owner / next action: the owner answered the outline's questions and wants to improve N1's content together; Claude proposes, the owner chooses.
- Files in progress and conflict risks: none beyond this branch.
- Next task and first command: a ticket for the N1 plan, then `/juv-course N1 plan`.
