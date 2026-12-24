# M0 acceptance report and observation protocol

Date: 2026-11-07. Preparation owner: Codex. Branch: `feat/JUV-113-acceptance-preparation`.
Status (updated 2026-12-17): **in progress; four testers observed for about one hour, course continued at home**. The owner reports five recruited testers and runs the sessions ([DEC-30](../product/DECISIONS.md#dec-30-m0-acceptance-testers-facilitator-and-participant-records--2026-12-14)). On 2026-12-16 the owner observed four testers for about one hour; they continue the course at home and will report later ([owner's summary](#sessions-of-2026-12-16-owners-summary)). No completion rate is available. An automated scenario is not a human participant.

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
| Acceptance artifact / course version / URL | N0 `premiers-pas-ia` v2 / `https://juvanga.pages.dev` (technical, noindex); not yet accepted. The 2026-12-16 sessions most likely ran on `main` at `0e83339`, cache `juvanga-public-f2afbec4e339733ec4a0`, which Claude saw live on 2026-12-17 before the next push; the day's commit was not recorded. Live since 2026-12-17, checked by Claude on the site: `main` at `e08895b` (JUV-133), cache `juvanga-public-c04ed8a23fb15f42f33d` |
| Facilitator / independent reviewer | Owner (DEC-30) / none appointed |
| Five participant sessions / consent | Five testers recruited (owner statement); four observed on 2026-12-16 for about one hour, with verbal consent only; the fifth not yet observed |
| Real-device / screen-reader observations | Owner's summary: a Mac, three phones and a PC; Chrome, Opera, and Safari on iPhone. Models and versions not recorded; Firefox, F-keyboard, F-zoom and screen readers `not_run` |
| Course start-to-finish completion | Not observed: about one hour observed against the course's 114-minute estimate; the rest continues at home |
| New human-reported defects and fixes | Attestation: all four testers were blocked (blocking; [reproduced](#attestation-block-reproduced--2026-12-17) by Claude; fix in [JUV-133](../backlog/epics/public-learning.md#juv-133), then a focused retest). No other defect reported; this does not prove none exists |
| Automated supporting checks | See JUV-112 evidence; synthetic course is test-only |
| Acceptance decision | Not reached |

## Sessions of 2026-12-16 (owner's summary)

Reported by the owner on 2026-12-17. This is a group summary, not a per-participant record, so no row was added to the CSV.

- **Participants and setting:** four testers, about one hour, on 2026-12-16; session times not recorded. For lack of time, the owner asked them to continue the course at home and report their remarks later. The owner says they already had the basics.
- **Devices and browsers:** a Mac, three phones and a PC; Chrome, Opera, and Safari on iPhone. Which tester used which device was not recorded.
- **Consent:** verbal only, with no written record.
- **Overall:** no major difficulty, apart from the attestation.
- **Attestation:** all four were blocked at the attestation; several found that it does not appear in an intuitive way. This is a blocking issue. It needs a reproduction, a ticket, a fix and a retest.
- **Content:** they wished for a fuller free course. The same request appears in R1 below.

The attestation requires every lesson of the course read ([DEC-19](../product/DECISIONS.md#dec-19-consented-local-reading-history--2026-12-10)), and only lessons read after the learner accepts « Reprendre ici la prochaine fois ? » count. See the reproduction below.

Limitations: no scenario-by-scenario observation, no assistance count per participant, no time per task, and no observation of the part done at home. These sessions do not meet the exit criteria below.

## Attestation block reproduced — 2026-12-17

Claude reproduced the block in headless Chrome at 390 × 844 px and 1280 × 800 px, on a local build of `main` at `0e83339` (N0 v2), with a fresh profile for each path. It is not a crash: the attestation works, but every path hides it.

| Path | What the learner sees |
| --- | --- |
| Accepts « Reprendre ici la prochaine fois ? », reads the 8 lessons to the end | At the end of lesson 8 the most visible button is the paid offer « Découvrir « L’IA au bureau » », and nothing mentions the attestation. « Revenir au parcours » opens the course page at its top; the attestation form is 1.1 screens down on a phone (1.2 on a computer), below the progress panel, with no sign of it on the first screen. |
| Declines, or never answers, then reads the 8 lessons | The course page still offers « Commencer le parcours », and a grey sentence states the condition. Nothing there turns progress on, and lessons read before consent never count: the learner must accept, then read all 8 lessons again. |
| Accepts, but skips lessons or does not scroll to their end | « Encore N leçons à lire jusqu’au bout… », without naming the lessons: 3 after skipping lessons 5 to 7, and 7 after opening each lesson without reaching its end. |

The code places the attestation only on the course page: neither the home page nor « Ma progression » mentions it. Which path each tester took was not recorded. Claude's reading: with one hour against a 114-minute estimate, the last two paths are likely, and the first path hides the attestation anyway. The fix is tracked in [JUV-133](../backlog/epics/public-learning.md#juv-133).

## Feedback reported outside sessions

These entries are not observations and do not count toward the five sessions. Each one is the owner's summary of a tester's written message, paraphrased without name or quotation, with the owner's later clarifications. Interpretations are Claude's and are not owner decisions.

| Ref | Owner's summary given | Device / browser (as reported) | Summary | Interpretation | Follow-up |
| --- | --- | --- | --- | --- | --- |
| R1 | 2026-12-17; message date not recorded | Phone and computer, Chrome; used both the light and dark schemes; no help needed. The tester took part in the 2026-12-16 session, then continued at home (owner statement) | Appearance: the tester finds the app fun, but the background colour bothers them, though they grant it is easy on the eyes. They expect the app to be judged on form before content, and ask for brighter colours. Content: as a student who uses AI assistants every day, they already do what the course teaches and want more substantial content. Clarified by the owner: the tester wants more brightness in the background. | Both schemes were used, so the remark covers both ([DEC-20](../product/DECISIONS.md#dec-20-appearance-choice-stored-on-the-device--2026-12-11)). In light, the page is cream sand `#FBF3E4` with many night `#14213D` buttons and panels; in dark, the page is very dark navy `#0E1830` ([brand palette](../design/BRAND.md#canonical-palette)). "More brightness" most likely means a whiter page and livelier accents. The tester is outside N0's [audience](../product/N0-COURSE.md#outcome-and-audience), people new to AI assistants; the content remark concerns N1, and whether the course page states its level. One message is not a pattern. | Compare with the other testers before any design or content change. Nothing decided. |
| R2 | 2026-12-24; message of the same day, seen by Claude in a screenshot | Not reported | A young professional in N0's target audience stopped at the entry: the platform felt too formal, like a dull class. | Stopping is itself the result: a real visitor leaves without explaining. Which screen ended the visit, and which release was seen, are unknown. | [JUV-137](../backlog/epics/public-learning.md#juv-137). Ask which screen, what felt dull and what was expected |
| R3 | 2026-12-24; date of the exchange not recorded | Not reported | Another young professional understood nothing and could do nothing in the application. | The most serious entry of this group. Possible causes, not verified: three buttons before the first lesson, and exercises done in another application that needs an account. | [JUV-137](../backlog/epics/public-learning.md#juv-137). Observe this person for about ten minutes without help |
| R4 | 2026-12-24; date of the exchange not recorded | Apple devices including an iPhone, Safari | Finds the platform fairly intuitive and had no difficulty moving around. | Navigation works for this person. It says nothing about the course itself. | None |
| R5 | 2026-12-24; date of the exchange not recorded | Android; browser not reported | A student likes the platform, but on a very weak connection in Cameroon had to reload the page several times and wait a few minutes. | Consistent with the measurements below, which do not prove the cause. | [JUV-138](../backlog/epics/public-learning.md#juv-138) |

R2 to R5 were added on 2026-12-24. The owner did not say whether these people are among the five recruited testers, or whether they were alone. **Claude's reading:** moving around the site works (R4, R5), but the entry failed for both people known to be in the target audience (R2, R3). Four reports are not a rate. The four testers of 2026-12-16 had the owner beside them, which may have hidden this problem.

## Weak connection measured — 2026-12-24

Claude measured a local build in headless Chromium at 390 × 844 px, with an empty cache, a simulated connection and the service worker blocked. The build came from the main folder while it held uncommitted font-fallback changes (JUV-136). The local server is not Cloudflare, so live times will differ.

| Page | Connection | First content | Page loaded | Transferred |
| --- | --- | --- | --- | --- |
| Home | 400 kbit/s, 400 ms latency | 2.7 s | 7.4 s | 314 KiB |
| Lesson 1 | 400 kbit/s, 400 ms latency | 2.9 s | 7.9 s | 352 KiB |
| Home | 100 kbit/s, 800 ms latency | 7.7 s | 27.5 s | 314 KiB |
| Lesson 1 | 100 kbit/s, 800 ms latency | 9.1 s | 30.2 s | 352 KiB |

JavaScript is 196 KiB of each total and fonts are 84 KiB.

- **Offline snapshot, computed and not timed:** the worker then downloads 75 files one after the other, about 676 KiB compressed. That is at least 55 s at 100 kbit/s, before latency. It includes the script and fonts the page has just loaded, and the lessons of course version 1.
- **Read in the code, not reproduced:** if one of these files fails, `scripts/public-worker.js` deletes everything already stored, and a later attempt starts again from zero. This is the atomic installation chosen in [ADR-013](../architecture/decisions/013-public-offline.md), which asks to remeasure this traffic before the catalogue grows.

## Exit and handoff

Fill observed devices/scenarios/results and limitations, link fixes/retests, and obtain the named review. Require five actual consenting participant observations, an end-to-end course journey and no unresolved serious/critical accessibility defect. Mark JUV-113 done only after those criteria and all entry gates are met. JUV-114 may then select the accepted commit; no public release or rollback has been run here.
