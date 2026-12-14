# JUV-132 — Course design guide and the /juv-course skill

Owner: Claude · Branch: `docs/JUV-132-course-design-guide` · Date: 2026-12-14 · Status: `done` after the owner's review of the N1 trial outline (2026-12-14).

## Owner request

On 2026-12-13 the owner asked that courses for the next levels follow N0's design logic, and that a skill be created. On 2026-12-14 the owner wrote: "Avance avec JUV 132".

## What changed

- **Guide:** [COURSE-DESIGN.md](../product/COURSE-DESIGN.md), the single source of the method. It holds the fixed rules, outcome-first plans, course shape, the lesson rhythm with N0 lesson 4 as reference, writing, visuals, assessment, a shared-versus-format table for self-paced and in-person levels, the workflow and a review checklist. It points to the authoring contract for formats instead of repeating it.
- **Skill:** [.claude/skills/juv-course/SKILL.md](../../.claude/skills/juv-course/SKILL.md), invoked by the owner as `/juv-course`. Nine steps from locating the course to publication on an explicit owner decision. Each step cites the guide section it applies.
- **Pointers:** the CLAUDE.md reading table and `.claude/rules/content.md` now point to the guide. They pointed to the superseded `FREE-COURSE.md`.
- **Trial:** [N1-COURSE.md](../product/N1-COURSE.md), the plan of N1 with module 1 outlined session by session. It stays a draft. Writing it found four gaps, which were added to guide §8: pre-work, tool-limit fallbacks, consent before showing a learner's work, and modules.

## Acceptance criteria

- [x] **The skill exists and covers the whole workflow:** brief, plan, vendor check, draft, checks, phone preview, owner review and publication.
- [x] **One canonical source:** the skill and the content rule link to the guide and copy none of its rules.
- [x] **Fixed rules kept:** guide §1 lists immutable versions and rubrics, publication only on an owner decision, self-assessment never certified, and French product copy.
- [x] **Trial:** the N1 outline follows the guide, and the guide was amended where the trial found gaps.
- [x] **Owner review of the trial outline:** the owner answered its four questions on 2026-12-14 ([DEC-31](../product/DECISIONS.md#dec-31-course-prerequisites-learners-own-tasks-and-the-course-design-guide--2026-12-14)).

## Owner review — 2026-12-14

The owner answered the outline's questions ([DEC-31](../product/DECISIONS.md#dec-31-course-prerequisites-learners-own-tasks-and-the-course-design-guide--2026-12-14)):

- No course is mandatory; N0 is recommended, and every level reminds learners that level N+1 builds on level N. Guide §2, the N1 plan and the N2 line of OFFERS.md now say so.
- « Exemple Logistique SA » is approved, and learners may use their own work tasks in follow-up work.
- The module structure is not settled: the owner wants to improve N1's content together, from Claude's proposals. That work continues outside this ticket.
- At the owner's request, `AGENTS.md` now points to the guide and states the core course rules.

## Evidence

- `npm run check:docs`: passed, including the links of the new files and of `.claude/`.
- `npm run verify` on Node 24.22.3: passed, 144 unit tests; the public build is unchanged (PWA cache `juvanga-public-f2afbec4e339733ec4a0`).
- Browser suites not run: no app code changed.

## Not verified

- **How the trial ran:** the skill is owner-invoked (`disable-model-invocation`). Claude followed its steps by hand on N1 module 1; nobody typed `/juv-course`. The first real invocation is still to come.
- **N1 content:** the module structure, sessions 2 to 8 and the timings remain proposals, to improve with the owner.
- **Vendor facts:** Copilot, the offered subscription and free-plan limits are listed as checks, not researched.
- **Codex:** `AGENTS.md` points to the guide, but no Codex session has used it yet.
