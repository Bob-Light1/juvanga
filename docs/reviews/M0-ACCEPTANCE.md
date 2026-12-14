# M0 acceptance report and observation protocol

Date: 2026-11-07. Preparation owner: Codex. Branch: `feat/JUV-113-acceptance-preparation`.
Status (updated 2026-12-14): **in progress; no session run yet**. The owner reports five recruited testers and runs the sessions ([DEC-30](../product/DECISIONS.md#dec-30-m0-acceptance-testers-facilitator-and-participant-records--2026-12-14)). No participant has been observed and no completion rate is available. An automated scenario is not a human participant.

## Entry gates

JUV-111 must be done, including an actual support URL, authorized reception test and accurate retention notice. JUV-112 is done; its [technical results and limits](../delivery/VALIDATION-JUV-112.md) are supporting evidence only. Do not activate JUV-113 before all backlog dependencies are done.

Course gate satisfied on 2026-11-26: `meeting-notes-action-plan` version 1, published `2026-11-26T07:50:59Z` by [owner decision](../product/DECISIONS.md#dec-07-publication-decision--2026-11-26), identical to the approved text. Recorded on 2026-11-27: the course is live on `https://juvanga.pages.dev` from `main` at `5e80fcc`, PWA cache `juvanga-public-2f9ae5e6c3ec725358ff` ([deployment evidence](../operations/M0-RELEASE.md#acceptance-candidate-deployment-evidence--2026-11-27)). JUV-115 visuals are included. If `main` changes before a session, record the new commit and cache first. Superseded by DEC-15 and DEC-18: acceptance uses the N0 course `premiers-pas-ia`, live since 2026-12-04, now in version 2 (DEC-22). The session tasks below were adapted to N0 version 2 on 2026-12-14.

Appoint a facilitator/reviewer, obtain five consenting real participants, and provide a working browser/device for each planned session. Update 2026-12-14 ([DEC-30](../product/DECISIONS.md#dec-30-m0-acceptance-testers-facilitator-and-participant-records--2026-12-14)): the owner reports five recruited testers, facilitates and reviews; consent is collected at the start of each session; participant records are deleted once the anonymous report is written. No account is needed. Keep participant names/contact details and any consent evidence under the facilitator's controlled records, not in the repository. Explain the purpose, voluntary participation, ability to stop, use of redacted observations and the chosen retention/deletion date before starting. Recording audio/video/screenshots requires separate explicit agreement; it is not necessary for this protocol. Choose and record actual retention terms rather than claiming an unapproved policy.

## Session tasks (planned, not observed)

Adapted on 2026-12-14 to N0 `premiers-pas-ia` version 2: eight lessons of 12 to 15 minutes, 114 minutes in all by the course's estimates, each with an exercise done in ChatGPT or Claude. Use the course's fictional scenarios and no personal work documents. Do not coach participants through the interface; note assistance when it is needed, and record `not_run` for anything skipped. Reading completion, ticked criteria and the course attestation do not establish competence or certification.

Each participant follows the whole course in **two sittings of about one hour**, on the same device and browser: lessons 1 to 4, then lessons 5 to 8. The second sitting tests resuming for real. Claude proposed this format; the owner approved it on 2026-12-14: "Oui je valide." The facilitator observes both. The scenario identifiers below go in the `scenario_id` column of the [observation sheet](M0-OBSERVATIONS.csv).

**Before each sitting.** Record the deployed commit and PWA cache name if `main` changed. Before the first sitting, use a browser profile with no Juvanga data, so that the progress question appears. Collect consent ([DEC-30](../product/DECISIONS.md#dec-30-m0-acceptance-testers-facilitator-and-participant-records--2026-12-14)).

**Third-party AI accounts.** The exercises need a free ChatGPT or Claude account. The participant creates or uses their own account, on their own device or profile. The facilitator never sees, types or records a password or a conversation. A participant who already has an account does lesson 1's exercise with it. Use only the course's fictional scenarios; lesson 8 forbids real names.

### Sitting 1 — lessons 1 to 4

- **S1-home:** from `https://juvanga.pages.dev`, say what the free course offers, then open its first lesson without any Juvanga account. Note whether the express challenge or the demo is noticed; do not point them out.
- **S1-consent:** when the lesson page asks « Reprendre ici la prochaine fois ? », the participant decides alone. Note the choice and whether it was understood. If they refused, ask later in the sitting where they could change it. Only lessons read after consent count for the attestation; note whether the participant notices this.
- **S1-lessons:** read lessons 1 to 4 to the end, with their quizzes. Use previous/next and the links between a lesson and its exercise.
- **S1-exercises:** do each exercise in the participant's assistant: use or skip the draft field, copy the draft, tick the criteria, compare with the solution, and try « Recommencer l’exercice ? » at least once.
- **S1-address:** open a lesson from its address, then a wrong lesson address, and get back to the course.
- **S1-appearance:** find « Apparence » at the bottom of a page and switch between light and dark.

### Sitting 2 — lessons 5 to 8

- **S2-resume:** reopen Juvanga from the home page or the installed app. Find where to continue; check the lesson position, the lessons read and the study days.
- **S2-lessons:** read lessons 5 to 8 to the end and do their exercises, as in S1-lessons and S1-exercises.
- **S2-attestation:** after lesson 8, create the attestation image with a name of the participant's choice, then download or share it. If lessons are missing, note whether « Encore N leçons à lire » is understood.
- **S2-share:** try « Partager » and « Bloquer 15 min demain » (Google Agenda or the calendar file). Sending a message or saving the event stays optional. Note what the install invitation offers on this device, and whether the participant installs or declines.
- **S2-offline:** cut the connection, reload a lesson already read, then open a page never opened, and read the messages. Restore the connection.
- **S2-help:** find « Aide », « Confidentialité » and « Faire un retour ». Describe a problem aloud, without sending anything. A delivery test needs separate authorization.
- **S2-erase:** erase the progress from « Ma progression », then check that the resume row and the lessons read are gone. On a shared device this step is mandatory.
- **S2-update:** only if « Une nouvelle version de Juvanga est prête » appears by itself, finish the exercise, accept, and check that progress survives. Do not deploy anything to cause it.

### Facilitator checks

- **F-keyboard:** one complete journey with the keyboard only on a computer: focus visibility and order, quizzes, criteria, reminder choices and attestation form.
- **F-zoom:** 200% zoom and a 360 px window on one lesson and one exercise, without horizontal scrolling.

## Coverage matrix (planned)

| Area | Plan on 2026-12-14 | Evidence to collect |
| --- | --- | --- |
| Physical mobile | At least one participant on a real phone | Model, OS and browser versions, portrait |
| Desktop and keyboard | A computer participant and F-keyboard | Browser and OS; keyboard journey, focus visibility and order |
| Safari | One tester has a Mac, as the owner reports | Safari and macOS versions; what installation offers |
| Firefox | Owner reports a computer tester; browser not yet confirmed | Firefox and OS versions, or `not_run` |
| Accessibility | F-zoom; no screen reader planned ([DEC-30](../product/DECISIONS.md#dec-30-m0-acceptance-testers-facilitator-and-participant-records--2026-12-14)) | Zoom and reflow results; screen readers recorded as `not_run` |
| Network | Participants' real connections; S2-offline | Connection type as observed; offline messages and recovery |
| Education | Eight lessons and eight exercises per participant | Assistance, confusion, time per sitting; no invented mastery score |
| Support/privacy | S1-consent, S2-help, S2-erase | Choice made, help found, erasure confirmed |

Five participants do not imply five devices or representative accessibility coverage. [Quality targets](../delivery/QUALITY.md) remain targets until actually measured. Automated accessibility checks do not substitute for keyboard, assistive-technology or learner observations.

## Observation record

[Blank CSV](M0-OBSERVATIONS.csv) contains headers only. Add rows only after a real session. Use anonymous session references, UTC observation timestamps and coarse technical information; store no names, emails, personal documents, payment data or identifiable quotations. Record `not_run` for omitted scenarios and separate observed facts from interpretation. Every blocking/serious issue needs a reproducible ticket, owner, fix commit and focused retest; do not average it away in a completion metric.

| Report field | Current result |
| --- | --- |
| Acceptance artifact / course version / URL | N0 `premiers-pas-ia` v2 / `https://juvanga.pages.dev` (technical, noindex); commit and cache to record on the day of the first session; not yet accepted |
| Facilitator / independent reviewer | Owner (DEC-30) / none appointed |
| Five participant sessions / consent | Five testers recruited (owner statement); no session performed; consent collected at the start of each session |
| Real-device / screen-reader observations | Planned: see the coverage matrix. Nothing performed |
| Course start-to-finish completion | Not observed with real testers |
| New human-reported defects and fixes | No sessions to assess; no inferred absence of defects |
| Automated supporting checks | See JUV-112 evidence; synthetic course is test-only |
| Acceptance decision | Not reached; no session run |

## Exit and handoff

Fill observed devices/scenarios/results and limitations, link fixes/retests, and obtain the named review. Require five actual consenting participant observations, an end-to-end course journey and no unresolved serious/critical accessibility defect. Mark JUV-113 done only after those criteria and all entry gates are met. JUV-114 may then select the accepted commit; no public release or rollback has been run here.
