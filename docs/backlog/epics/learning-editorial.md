# Epic learning-editorial

Generated view. Source: ../backlog.json. Indicative estimates; verify criteria before delivery.

<a id="juv-125"></a>

## JUV-125 — Audit every product text for clarity, length and repetition

Milestone **M0** · Editorial/UX · 1–2 person-days · status **done**

Dependencies: JUV-117.

### Work

- Owner request, 2026-12-11: list every awkward wording, useless repetition, avoidable length, text that a less experienced administrator could misread, and text that can be removed without hiding what Juvanga offers
- Cover the interface catalogue, the published course, the course overview, the N1 offer, the home excerpts and the offline page
- Give each finding a location, the current text, the problem and a proposed French text, and group decisions that need the owner
- Mark findings in the published course as candidates for a new course version, because published versions are immutable

### Acceptance criteria

- [ ] Every learner-facing text source is listed as covered or explicitly out of scope
- [ ] Each finding has a stable ID, location, current text, problem type and proposal or removal
- [ ] Nothing is changed in the product until the owner chooses which findings to apply

### Verification

- npm run check:docs; owner review of the audit

Requirements: USR-04.

References: [apps/web/src/i18n/fr.ts](../../../apps/web/src/i18n/fr.ts) ; [docs/product/FREE-COURSE.md](../../../docs/product/FREE-COURSE.md) ; [docs/design/BRAND.md](../../../docs/design/BRAND.md).

Owner: Claude ; branch: docs/JUV-125-copy-audit.

Evidence: docs/reviews/COPY-AUDIT.md ; docs/sessions/2026-12-11-copy-audit.md ; docs/product/DECISIONS.md#dec-21-copy-audit-decisions--2026-12-11.

---

<a id="juv-126"></a>

## JUV-126 — Apply the copy audit to the interface

Milestone **M0** · Frontend/editorial · 1–2 person-days · status **done**

Dependencies: JUV-125.

### Work

- Owner request, 2026-12-11: apply every interface finding of the copy audit (T, I and S) with decisions D1 to D5 (DEC-21)
- Rewrite the French catalogue, remove dead keys and the home approach section, and rename the progress page and the N1 offer
- Make the small code changes: duration rounding, real quiz plurals, essential label only when criteria are mixed, a save prompt without a status line before any choice, one-placeholder saved date, the privacy link inside its sentence, image descriptions hidden before loading
- Add the missing DEC-19 data and an « En bref » summary to the privacy notice, for the owner's validation
- Update browser tests that quote the old text

### Acceptance criteria

- [ ] Every T, I and S finding is applied or explicitly left out with a reason in the validation note
- [ ] The privacy notice lists every value that local progress stores (DEC-19)
- [ ] The certification warning appears on the exercise page and the help page only
- [ ] No published course file changes

### Verification

- npm run verify; PLAYWRIGHT_CHANNEL=chrome npm run test:e2e then test:reader; owner review of captures

Requirements: USR-04.

References: [docs/reviews/COPY-AUDIT.md](../../../docs/reviews/COPY-AUDIT.md) ; [apps/web/src/i18n/fr.ts](../../../apps/web/src/i18n/fr.ts) ; [docs/product/DECISIONS.md](../../../docs/product/DECISIONS.md).

Owner: Claude ; branch: feat/JUV-126-interface-copy.

Evidence: docs/delivery/VALIDATION-JUV-126.md.

---

<a id="juv-127"></a>

## JUV-127 — Prepare version 2 of the N0 course from the copy audit

Milestone **M0** · Education/editorial · 1–2 person-days · status **done**

Dependencies: JUV-126.

### Work

- Owner decision D6, 2026-12-11: prepare course version 2 now (DEC-21)
- Author content/drafts/premiers-pas-ia/v2.json from version 1 with findings C1 to C11, keeping IDs of unchanged entities and version 1 untouched
- Generate the review copy and list the differences from version 1 for the owner
- Publish only after the owner's editorial approval and publication decision, then point the home excerpts and offer bridges at version 2

### Acceptance criteria

- [ ] Version 1 files are byte-identical to their published state
- [ ] The version 2 draft passes check:course and its review copy is current
- [ ] Owner approval and publication decision are recorded before version 2 enters the public catalogue

### Verification

- npm run verify; check:course; owner review of the version 2 review copy

Requirements: COUR-04, LEARN-01.

References: [docs/reviews/COPY-AUDIT.md](../../../docs/reviews/COPY-AUDIT.md) ; [docs/architecture/PUBLIC-CONTENT.md](../../../docs/architecture/PUBLIC-CONTENT.md) ; [content/drafts/premiers-pas-ia/README.md](../../../content/drafts/premiers-pas-ia/README.md).

Owner: Claude ; branch: feat/JUV-127-course-v2.

Evidence: docs/delivery/VALIDATION-JUV-127.md ; docs/reviews/premiers-pas-ia-v2.md ; docs/sessions/2026-12-13-copy-and-course-v2.md.

---

<a id="juv-132"></a>

## JUV-132 — Write the Juvanga course design guide and create the /juv-course skill

Milestone **M0** · Education/editorial · 1–2 person-days · status **done**

Dependencies: JUV-127.

### Work

- Owner request, 2026-12-13: courses for the next levels must follow the same design logic as N0; to be worked on as early as possible, and the skill must be created
- Extract the design method proven by N0 into one canonical guide, docs/product/COURSE-DESIGN.md: learner outcome, lesson rhythm, demos, diagrams, quizzes, notes and recaps, exercise with criteria, worked solution and self-assessment, tone and honest persuasion. Sources: course v2, FREE-COURSE.md, PUBLIC-CONTENT.md, ADR-016, DEC-16, DEC-21, the copy audit and the owner review passes
- Separate what every course shares from what depends on the format: the free self-paced online course (N0) and the paid in-person levels N1 and N2 with follow-up (session plans, trainer notes, follow-up work)
- Create the Claude Code skill .claude/skills/juv-course/SKILL.md, invoked as /juv-course: brief, outline, drafts in content/drafts, npm run check:content and check:course, phone preview, owner review, and publication only on an explicit owner decision. The skill links to the guide and the authoring contract instead of copying them
- Point to the guide from CLAUDE.md's reading table and .claude/rules/content.md; propose to the owner a pointer in AGENTS.md so that Codex finds it too
- Try /juv-course on the outline of the first N1 module, then adjust the guide from what the trial shows; the outline stays a draft

### Acceptance criteria

- [ ] The /juv-course skill exists in .claude/skills/juv-course/ and runs the whole workflow (owner requirement)
- [ ] The guide is the single canonical source of the method; the skill and the rules only point to it
- [ ] The guide keeps the fixed rules: published versions and rubrics are immutable, no publication without an owner decision, self-assessment is never certified competence, product copy in French
- [ ] The trial N1 outline follows the guide, or the guide is amended where the trial found a gap

### Verification

- npm run verify; a dry run of /juv-course on the first N1 module, reviewed by the owner

Requirements: COUR-04, LEARN-01.

References: [docs/architecture/PUBLIC-CONTENT.md](../../../docs/architecture/PUBLIC-CONTENT.md) ; [docs/product/FREE-COURSE.md](../../../docs/product/FREE-COURSE.md) ; [docs/architecture/decisions/016-living-lessons.md](../../../docs/architecture/decisions/016-living-lessons.md) ; [docs/product/OFFERS.md](../../../docs/product/OFFERS.md) ; [docs/reviews/COPY-AUDIT.md](../../../docs/reviews/COPY-AUDIT.md).

Owner: Claude ; branch: docs/JUV-132-course-design-guide.

Evidence: docs/delivery/VALIDATION-JUV-132.md ; docs/product/COURSE-DESIGN.md ; .claude/skills/juv-course/SKILL.md ; docs/product/N1-COURSE.md ; docs/sessions/2026-12-14-course-design-guide.md ; docs/product/DECISIONS.md#dec-31-course-prerequisites-learners-own-tasks-and-the-course-design-guide--2026-12-14.

---

<a id="juv-208"></a>

## JUV-208 — Import catalogue and public versions into the database

Milestone **M1** · Backend · 1.5–3 person-days · status **todo**

Dependencies: JUV-201, JUV-102, JUV-205.

### Work

- Map M0 IDs and versions
- Create API reading of publications

### Acceptance criteria

- [ ] Same content retains IDs
- [ ] Drafts never accessible publicly
- [ ] Referenced levels cannot be deleted; archiving preserves authorized access

### Verification

- Repeated migration without duplicates
- State and FK tests

Requirements: COUR-01, COUR-02, DATA-03.

References: [docs/architecture/DATA-MODEL.md](../../../docs/architecture/DATA-MODEL.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-209"></a>

## JUV-209 — Create learner area and synchronized progress

Milestone **M1** · Fullstack · 2–4 person-days · status **todo**

Dependencies: JUV-207, JUV-208.

### Work

- Save reading per account
- Offer explicit import of local progress

### Acceptance criteria

- [ ] Two devices recover progress
- [ ] Idempotent import, revocable before confirmation
- [ ] Imported reading creates no validated competence

### Verification

- Two-session and version-conflict E2E

Requirements: LEARN-02, DATA-04.

References: [docs/architecture/DATA-MODEL.md](../../../docs/architecture/DATA-MODEL.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-210"></a>

## JUV-210 — Create course drafts and level management

Milestone **M1** · Fullstack · 2–4 person-days · status **todo**

Dependencies: JUV-205, JUV-208.

### Work

- Build authorized-block editor
- Add preview and content validation

### Acceptance criteria

- [ ] Learners cannot edit
- [ ] Concurrent save returns an explicit conflict
- [ ] Editing does not modify published versions

### Verification

- Permission, If-Match and immutability tests

Requirements: COUR-01, COUR-02, DATA-03.

References: [docs/architecture/API.md](../../../docs/architecture/API.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-211"></a>

## JUV-211 — Implement review, publication and archiving

Milestone **M1** · Fullstack · 1.5–3 person-days · status **todo**

Dependencies: JUV-210.

### Work

- Assign distinct publication permissions
- Freeze snapshot and change log

### Acceptance criteria

- [ ] Publication requires validation and authorized role
- [ ] Published correction creates a new version
- [ ] Archiving removes sale without breaking existing entitlements

### Verification

- Transition tests and before/after snapshot

Requirements: COUR-02, DATA-03.

References: [docs/architecture/DATA-MODEL.md](../../../docs/architecture/DATA-MODEL.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-212"></a>

## JUV-212 — Manage private media and controlled uploads

Milestone **M1** · Backend · 2–4 person-days · status **todo**

Dependencies: JUV-205, JUV-206.

### Work

- Create private bucket and authorized upload/quarantine
- Check type/size and short-lived URLs

### Acceptance criteria

- [ ] Out-of-scope users retrieve neither files nor metadata
- [ ] Rejected/quarantined content not served
- [ ] Expired tokens and misleading types rejected

### Verification

- Malicious upload, size, expiry and cross-account access tests

Requirements: SEC-04, SEC-05.

References: [docs/architecture/SECURITY.md](../../../docs/architecture/SECURITY.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-213"></a>

## JUV-213 — Version exercises, criteria and rubrics

Milestone **M1** · Backend/education · 1.5–3 person-days · status **todo**

Dependencies: JUV-211.

### Work

- Model RubricVersion and critical criteria
- Define thresholds and explicit migration

### Acceptance criteria

- [ ] Published exercise references an immutable rubric
- [ ] Missed critical criterion blocks milestone
- [ ] New rubric displayed before a new submission

### Verification

- Tests where threshold is met but a critical criterion is missing

Requirements: LEARN-01, LEARN-02, LEARN-04.

References: [docs/architecture/DATA-MODEL.md](../../../docs/architecture/DATA-MODEL.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-214"></a>

## JUV-214 — Submit and resume an exercise

Milestone **M1** · Fullstack · 2–4 person-days · status **todo**

Dependencies: JUV-213, JUV-212, JUV-209.

### Work

- Create draft/submission/version
- Handle interrupted network and explicit retry

### Acceptance criteria

- [ ] Submission freezes ExerciseVersion and RubricVersion
- [ ] Retry does not create two submissions
- [ ] Local draft for nonsensitive text only after opt-in; no private attachment queue

### Verification

- Network interruption, conflict, retry and revocation E2E

Requirements: LEARN-03, LEARN-04, DATA-04.

References: [docs/design/UX.md](../../../docs/design/UX.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-215"></a>

## JUV-215 — Review work and request revision

Milestone **M1** · Fullstack · 2–4 person-days · status **todo**

Dependencies: JUV-214, JUV-205.

### Work

- Create trainer-assigned queue
- Apply rubric, feedback, appeal and history

### Acceptance criteria

- [ ] Only assigned trainer may review
- [ ] REWORK retains the cycle rubric
- [ ] Timestamped decision and appeal; reading alone never yields PASS

### Verification

- Review/rework/appeal E2E and out-of-cohort access

Requirements: LEARN-02, LEARN-03, LEARN-04, LEARN-05.

References: [docs/architecture/DATA-MODEL.md](../../../docs/architecture/DATA-MODEL.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-216"></a>

## JUV-216 — Present a course in presentation mode

Milestone **M1** · Frontend · 1–2 person-days · status **todo**

Dependencies: JUV-211, JUV-108.

### Work

- Create full-screen rendering from the same CourseVersion
- Add keyboard navigation and exit

### Acceptance criteria

- [ ] No private grade/submission/message projected
- [ ] Same content/version as reader
- [ ] Usable when full-screen mode is denied

### Verification

- Presentation E2E and inspection for absence of private data

Requirements: USR-08.

References: [docs/design/UX.md](../../../docs/design/UX.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-322"></a>

## JUV-322 — Produce the first complete paid C1 course

Milestone **M2** · Education · 15–30 person-days · status **todo**

Dependencies: JUV-213, JUV-301, JUV-330.

### Work

- Define depth/prerequisites/competencies
- Write lessons, exercises, licensed media and worked solutions

### Acceptance criteria

- [ ] Distinct author and reviewer recorded
- [ ] Every competency has a deliverable and rubric
- [ ] No sale of an incomplete course presented as complete

### Verification

- Full educational acceptance testing and review consistency

Requirements: LEARN-01, LEARN-05, COUR-04.

References: [docs/product/BRIEF.md](../../../docs/product/BRIEF.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-323"></a>

## JUV-323 — Issue a certificate based on competencies

Milestone **M2** · Fullstack/education · 2–4 person-days · status **todo**

Dependencies: JUV-322, JUV-215, JUV-317.

### Work

- Define published criteria and traceable generation
- Provide minimized verification and revocation

### Acceptance criteria

- [ ] Attendance/reading alone insufficient
- [ ] Missing critical criterion blocks issuance
- [ ] Document name does not imply unestablished accredited certification

### Verification

- Satisfied-criteria/missing-critical/version/revocation tests

Requirements: LEARN-02, LEARN-05.

References: [docs/architecture/DATA-MODEL.md](../../../docs/architecture/DATA-MODEL.md).

Owner: unassigned ; branch: —.

Evidence: none — task not delivered.

---

<a id="juv-330"></a>

## JUV-330 — Co-design the N1 course plan with the owner

Milestone **M2** · Education · 3–6 person-days · status **done**

Dependencies: JUV-132.

### Work

- Owner request, 2026-12-14: improve the N1 content together, from Claude's best proposals (DEC-31, DEC-32)
- Rewrite docs/product/N1-COURSE.md with the adopted principles, the eight-session programme with the owner's additions, the follow-up workshops and the attestation
- Detail each session with the owner: objectives, timed plan, demos, practice, criteria, trainer notes and handout
- Run the vendor checks: Microsoft 365 Copilot, file handling on free plans, web search and image generation

### Acceptance criteria

- [ ] The plan follows docs/product/COURSE-DESIGN.md and records each owner choice
- [ ] Every session and workshop has observable objectives, a deliverable and criteria
- [ ] Vendor facts are dated in docs/SOURCES.md or left out
- [ ] The owner approves the complete plan

### Verification

- npm run verify; owner review of the complete plan

Requirements: LEARN-01, COUR-04.

References: [docs/product/COURSE-DESIGN.md](../../../docs/product/COURSE-DESIGN.md) ; [docs/product/OFFERS.md](../../../docs/product/OFFERS.md).

Owner: Claude ; branch: docs/JUV-330-n1-modules.

Evidence: docs/product/N1-COURSE.md ; docs/product/DECISIONS.md#dec-32-n1-principles-programme-additions-attestation-and-microsoft-365--2026-12-14 ; docs/sessions/2026-12-14-n1-course-plan.md ; docs/SOURCES.md#juv-330-n1-vendor-facts--2026-12-14 ; docs/sessions/2026-12-14-n1-vendor-checks.md ; docs/product/DECISIONS.md#dec-33-n1-module-2-and-the-offered-subscriptions--2026-12-17 ; docs/product/DECISIONS.md#dec-34-n1-plan-approved-workshops-in-person--2026-12-17 ; docs/SOURCES.md#juv-330-n1-voice-facts--2026-12-17 ; docs/sessions/2026-12-17-n1-plan-approved.md.
