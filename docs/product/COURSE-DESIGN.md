# Juvanga course design guide

Ticket: JUV-132. Date: 2026-12-14. Status: **in use**; the owner reviewed its first trial on 2026-12-14 ([DEC-31](DECISIONS.md#dec-31-course-prerequisites-learners-own-tasks-and-the-course-design-guide--2026-12-14)). Owner request of 2026-12-13: courses for the next levels follow the same design logic as N0.

This guide is the single source of the course design method. It extracts what N0 proved: the [N0 plan](N0-COURSE.md), course version 2 ([review copy](../reviews/premiers-pas-ia-v2.md)), [ADR-016](../architecture/decisions/016-living-lessons.md), the owner's review passes ([DEC-16](DECISIONS.md#dec-16-n0-review-feedback-and-honest-persuasion--2026-12-03)) and the [copy audit](../reviews/COPY-AUDIT.md) ([DEC-21](DECISIONS.md#dec-21-copy-audit-decisions--2026-12-11)). File formats, fields and validation belong to the [authoring contract](../architecture/PUBLIC-CONTENT.md); this guide does not repeat them. The `/juv-course` skill runs the workflow and links here.

## 1. Fixed rules

These rules apply to every course, every format and every level.

1. **Immutable versions.** A published course version and its rubrics never change. A correction is a new version that keeps the lesson, exercise, rubric and criterion IDs it carries over.
2. **The owner decides publication.** Editorial approval is not publication. Nothing enters the public inventory, and no publication timestamp is set, without an explicit owner decision recorded in [DECISIONS.md](DECISIONS.md).
3. **Self-assessment is not certified competence.** Ticked criteria, quizzes, reading and the course attestation never prove a skill. Paid levels may add human review; even then, no attestation is presented as a diploma or an official certification ([offer open points](OFFERS.md#open-points)).
4. **French product copy, formal address.** Learner-facing text is French, with *vouvoiement*. Repository documents, plans and identifiers are English.
5. **Fictional data only.** Scenarios use invented organizations, roles and figures. No exercise asks a learner to paste real personal, confidential or client data into a public assistant. Every course teaches what must never be pasted.
6. **Honest persuasion.** Use only facts approved in [OFFERS.md](OFFERS.md). No fake urgency, invented scarcity or unverified time-saving claim ([DEC-16](DECISIONS.md#dec-16-n0-review-feedback-and-honest-persuasion--2026-12-03)).
7. **Checked vendor facts.** Interface labels come from dated owner screenshots, not memory. Vendor availability, limits and prices are researched, dated and recorded in [SOURCES.md](../SOURCES.md), or left out. Titles state the outcome, not a vendor; pages say Juvanga is not affiliated with the vendors named.

## 2. Start from an outcome

Write a plan before any lesson. The plan lives in `docs/product/<CODE>-COURSE.md`; [N0-COURSE.md](N0-COURSE.md) is the model. The owner approves the plan before drafting starts.

- **Audience.** Name who the learner is and what they already know. The launch audience is executives, administrators and employees of public, private and parapublic organizations in Cameroon ([OFFERS.md](OFFERS.md)).
- **Entry assumptions.** No course is mandatory ([DEC-31](DECISIONS.md#dec-31-course-prerequisites-learners-own-tasks-and-the-course-design-guide--2026-12-14)). State which skills the level builds on, recommend the earlier level, and remind learners that level N+1 builds on the skills of level N. The reminder comes at the start of each level, never at the end of the previous one ([DEC-32](DECISIONS.md#dec-32-n1-principles-programme-additions-attestation-and-microsoft-365--2026-12-14)). A later level opens with a short recap check, and a one-page summary helps those who skipped the earlier level.
- **Outcome.** One useful work product the learner leaves with, such as "a short office text produced with the assistant and then verified". Then a short list of observable abilities: verbs a trainer could watch, not "understand" or "know about".
- **Prerequisites, honestly.** If a vendor account is needed, say so. Write « sans compte Juvanga », never « sans compte » (copy audit T3).
- **Time.** An estimate is a planning hypothesis until acceptance measures it.
- **Sequence table.** Lesson or session, observable objective, practice in the tool, time.
- **Final assessment.** The criteria of the final task, written before the lessons.
- **Visuals and vendor checks.** The screens needed and the facts still to verify.

## 3. Course shape

- **One skill per lesson.** Each lesson trains one observable skill. The last lesson combines them in one complete, realistic task.
- **Setup first.** Anything every exercise needs (an account, a privacy setting) comes in lesson 1, so later exercises run in the learner's own tool.
- **Build in order.** N0 goes: set up, understand limits, ask clearly, check, protect, give context, get a second opinion, then the final task. Each lesson ends on the question the next one answers.
- **Short lessons.** In self-paced courses, 12 to 15 minutes each; N0 has eight lessons, about 2 hours.
- **One word per concept.** « leçon », never « étape » for the same thing (T1). One rounded total duration everywhere: « environ 2 h » (T2).

## 4. Lesson rhythm

Every N0 lesson follows the same rhythm. Self-paced courses use it as written; [section 8](#8-formats-what-is-shared-and-what-changes) adapts it to in-person sessions.

| Element | Purpose | Rules |
| --- | --- | --- |
| Hook | The question the lesson answers, shown on the previous lesson's « À suivre » card | Concrete workplace stakes; one sentence |
| Objectives | What the learner will be able to do | One to three, observable |
| Time | An honest lesson estimate | Minutes, shown as a badge |
| Explanation | The method, in a few short steps | Short paragraphs; each technical term explained at first use |
| Diagram | The method at a glance | One per lesson; its words are page text |
| Quiz | A quick check right after the explanation | Two to four options, one explanation per item; calibrated so a careful reader succeeds; never stored or scored |
| Notes | A tip, a "try it", a warning | Sparingly; one instruction is said once (C3, C8) |
| Example | The method applied, shown as a played demo | Same fictional scenario as the lesson; adds no new facts; marks highlight errors and additions |
| Exercise | Practice in the learner's real tool | One prompt and three to five numbered instructions with exact fictional facts; a fallback that triggers the lesson's phenomenon if it does not occur by itself |
| Criteria | What the learner checks in their own work | Three to five, first person (« J’ai… »), observable |
| Worked solution | Read after trying | The acceptable range and the common errors, not one model answer; why each point matters |

The end of a lesson (celebration, « À suivre », links to the next level) is app code, not course content, so offer wording can change without a new course version.

N0 lesson 4, « Vérifier et améliorer la réponse », is the reference lesson: a steps diagram with a correction branch, a three-choice quiz, a demo with two marked errors, an exercise whose fallback provokes an invention, four criteria and a solution listing typical errors.

## 5. Writing

- **Tone.** Warm and professional, short sentences, no jargon (T7). Explain a term at first use, then keep it.
- **Say it once.** A fact, warning or instruction appears once per screen. The "no certification" warning appears once on the exercise page and once in help (T5, D5). Before review, run a repetition check, such as N0's audit of repeated four-word sequences.
- **Titles say what is taught.** « Demander un second avis », not « Quand vous ne pouvez pas juger la réponse » (C5, C6).
- **Inclusive without parentheses.** « Me prévenir », not « prévenu(e) » (T8); real plural forms (T12).
- **Local, obviously fictional settings.** Offices in Douala, a *mairie*, an archive office. Names that read as fictional (« M. Exemple Paul », « Mme Modèle Alice »), numbers such as 000 000 or 6 00 00 00 00, and undated weekdays so scenarios stay evergreen.
- **No sales inside lessons.** Lessons teach. Bridges to paid levels are app code and follow fixed rule 6.

## 6. Visuals and motion

- **Diagrams** use the reader's layouts (interface, cards, steps, checklist; [ADR-016](../architecture/decisions/016-living-lessons.md)). No SVG, image or markup in content.
- **Demos** replace textual examples where showing beats telling: a request typed, a file attached, an error marked in the answer and in the source. They stay folded until the learner plays or opens them.
- **Screenshots** only where the real interface matters, such as account creation or privacy settings. The owner captures them with a new, neutral test account. Crops exclude personal data. Captions add only what the image shows, with its capture date; the text alternative describes the steps. Tool-specific images load on request.
- **Films and readings are optional companions.** Each N0 lesson has a captioned film of one to two minutes and a full audio reading, made in the [studio](../../studio/README.md) ([ADR-019](../architecture/decisions/019-lesson-media.md), [DEC-42](DECISIONS.md#dec-42-narrated-videos-and-audio-readings-for-the-free-course--2026-12-24)). They restate the published lesson, add no fact, and say that the voices are synthetic. Make them after the lesson is approved: a new course version needs new recordings.
- **No autoplay, no Lottie, no external player** ([MOTION.md](../design/MOTION.md)). Weight and duration are shown before a download. A lesson stays complete without images, sound or JavaScript.

## 7. Assessment and honesty

- **Self-paced levels** use self-assessment only. Exercise text is never stored. The criteria are a reading aid, not a grade.
- **Paid levels** add trainer feedback against the same criteria, and later the platform's human review (JUV-215). Feedback names what to revise; it is not a score.
- **Paid levels end with an attestation** after a final project reviewed by the trainer ([DEC-32](DECISIONS.md#dec-32-n1-principles-programme-additions-attestation-and-microsoft-365--2026-12-14)). It states what was done and reviewed, and never claims a diploma or an official certification.

## 8. Formats: what is shared and what changes

**Shared by every format:** the fixed rules, the outcome-first plan, one skill per unit, the explain → check → example → practice → criteria → solution rhythm, fictional scenarios, tone and confidentiality.

| Aspect | Self-paced online (N0, N1 online) | In person with follow-up (N1, N2) |
| --- | --- | --- |
| Unit | Lesson of 12–15 min | 2-hour session; a module is one week of two sessions, with its own exercise and handout. N1 is 8 sessions over 4 weeks, N2 is 12 over 6 weeks ([OFFERS.md](OFFERS.md)) |
| Before the first unit | Prerequisites stated on the course page | A pre-work message a few days before: create the account, set the privacy option, bring a charged device; earlier levels recommended |
| Rhythm | Hook, badge, diagram, quiz, demo | A timed session plan in segments of 10 to 30 minutes, with a break |
| Example | Scripted demo played by the reader | Live demo by the trainer, with a prepared fallback (screenshots of the expected answers) if the connection fails or a free plan hits its limit |
| Quick check | Quiz block | Oral or paper quiz, the same items |
| Practice | Alone, in the learner's tool | Guided in pairs, then alone; the trainer circulates |
| Real work | Fictional data only | Fictional data in session. Follow-up work may use the learner's own tasks ([DEC-31](DECISIONS.md#dec-31-course-prerequisites-learners-own-tasks-and-the-course-design-guide--2026-12-14)), with non-sensitive content only, checked by the trainer first. A learner's work is shown to the group only with their agreement |
| Assessment | Self-assessment | Self-assessment, then trainer feedback against the same criteria |
| Between units | Nothing required | Follow-up work with criteria, reviewed at the next session or in follow-up |
| Materials | One course document, authored per the [contract](../architecture/PUBLIC-CONTENT.md) | Session plans; trainer notes with setup, fallbacks, common errors and the expected range; a one-page learner handout per module; follow-up work |
| After the course | Return links and attestation of reading | Follow-up: 1 hour per month individually and 2 group sessions per month ([OFFERS.md](OFFERS.md)) |

**Where paid-level material lives.** The course schema accepts only public, level-0 courses. Until the platform stores and protects paid content (JUV-210, JUV-302, JUV-322), N1 and N2 material is a plan and session outlines in `docs/product/<CODE>-COURSE.md`, never in `content/public`. Their learner-facing French text follows the same writing rules.

**First trial.** [N1-COURSE.md](N1-COURSE.md) is the first outline written with this guide. It added pre-work, tool-limit fallbacks, consent before showing a learner's work, and modules to this section.

**Translation tasks.** Cameroon's offices work in French and English. An exercise that asks the assistant to adapt or translate a text requires a check by someone who reads the target language well.

## 9. Workflow

The `/juv-course` skill runs these steps; each one ends with what the owner must see.

1. **Brief.** The owner states the level, audience and outcome. Claude asks only for missing decisions.
2. **Plan.** `docs/product/<CODE>-COURSE.md`, following sections 2 and 3. Owner approval recorded.
3. **Vendor check.** Screens to capture, facts to verify, sources dated in [SOURCES.md](../SOURCES.md).
4. **Draft.**
   - Self-paced: a French draft in `content/drafts/<course-id>/vN.json` with its README, registered in [course-review.mjs](../../scripts/course-review.mjs) so that the review copy is generated and checked.
   - In person: session plans, trainer notes and handouts in the plan document.
5. **Checks.** `npm run check:content`, `npm run course:review`, `npm run check:course`, then `npm run verify`.
6. **Phone preview** for self-paced drafts: `node scripts/preview-draft.mjs content/drafts/<course-id> 4180 vN.json`.
7. **Owner review passes.** Each pass is applied and its choices recorded; a walkthrough by someone who did not write the course follows.
8. **Publication**, only after the owner's explicit decision: the public copy, review metadata, publication time and catalogue entry, as the contract describes.

## 10. Checklist before the owner's review

- [ ] The plan was approved, and the draft matches it or records why not.
- [ ] Every lesson or session has observable objectives and practice in the real tool.
- [ ] Every exercise has criteria and a worked solution with the acceptable range.
- [ ] All data is fictional, and confidentiality is taught.
- [ ] No vendor fact without a dated source or screenshot.
- [ ] No repeated warning or instruction on the same screen; one word per concept.
- [ ] Nothing claims certification, urgency or unverified savings.
- [ ] Checks pass, and the review copy is regenerated.
