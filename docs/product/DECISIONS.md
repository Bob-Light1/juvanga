# Product decision register

Reference date: 2026-11-06. The roles below are responsibilities to assign, not people already appointed. Technical and design choices adopted for development preparation are in the ADRs.

| ID | Decision / hypothesis | Status | Owner | Deadline / blocker |
| --- | --- | --- | --- | --- |
| NAM-01 | Name Juvanga | Confirmed by the user | Project owner | Foundations |
| DEC-00 | Free anonymous M0 before the commercial pilot | Adopted for planning | Product | May be revisited before JUV-101 |
| DEC-01 | Mode A for pilot; Mode B disabled | Working implementation hypothesis | Management/product | Confirm before real commerce |
| DEC-02 | Orders valid for 7 days; prices and fees per offer | Pending validation | Management/finance | Before JUV-303 in production |
| DEC-03 | Rescheduling, cancellation, absence, refund and assignment deadline | To draft/validate; no deadline sold | Product/management/legal | Before sales |
| DEC-04 | Two finance operators, independent sources and review schedule | Required rule; operators missing | Finance | Before first real payment |
| DEC-05 | Issuer, taxes, numbering, credit notes and retention | Pending validation | Finance/local expert | Before real issuance |
| DEC-06 | B2B reporting; proposed threshold of 5; individual data | Pending validation | Product/legal | Before B2B activation |
| DEC-07 | C1 course, author/reviewer, critical criteria and publication | M0 plan and lessons approved; non-author walkthrough reported complete; C1 still unassigned | Project owner for M0; education for C1 | Free course before M0; C1 before M2 |
| DEC-08 | Budget, RPO/RTO, support SLA and incident owner | Pending validation | Management/technical | Before M1/M2 depending on data |
| DEC-09 | Mode B, cutoff and on-call coverage | Deferred | Finance/operations | P2 only |
| DEC-10 | Hosting, region, privacy, retention and transfers | Document according to collected data | Product/legal/technical | M0 for logs/feedback; M1 for accounts |
| DEC-11 | Public domain, name availability and asset rights | Domain purchased; DNS/HTTPS, name and asset rights remain unverified; see dated update below | Project owner | Before final public identity |
| DEC-12 | External SMTP, sender domain and quota | Not configured | Operations | Before public M1 registration |
| DEC-13 | Repository maintainer and reviewers | To appoint | Project owner | Before remote teamwork |
| DEC-14 | English documentation, code, identifiers and code comments; French launch interface | Confirmed by the user on 2026-11-06 | Codex for JUV-007; contributors thereafter | Applies to all maintained documentation and new comments; preserve source archives with English companions |
| DEC-15 | Launch offer: one domain (AI at work), levels, durations, follow-up and launch prices | Approved by the project owner on 2026-11-27 for planning and presentation; not on sale | Project owner | Sales after JUV-301; N0 course in JUV-117 |
| DEC-19 | Consented local reading history: lessons read and a count of study days, on the device only | Chosen by the project owner on 2026-12-10; implemented in JUV-119 | Project owner | Applies to M0 local progress; M1 import needs separate consent (ADR-006) |

## Recording a decision

Add date, decision maker, exact decision, alternatives, scope, effect and affected tickets. Do not replace an old value without retaining its superseding decision. No demonstration price is approved; the flyer's 100,000 XAF remains a historical example.

## DEC-07 update — 2026-11-07

The project owner explicitly volunteered to take responsibility for the M0 course and its pedagogical review. Codex prepares the drafts; the project owner reviews them. This supersedes the unassigned M0 responsibilities, without assigning C1 roles or recording a review that has not happened.

JUV-101 proposes the [free-course plan](FREE-COURSE.md), including the outcome, three lessons, fictional exercise, worked solution, alternative considered and publication gates. The project owner explicitly approved the plan on 2026-11-07, superseding the pending plan review. Complete lessons still require review in JUV-103. Delegating review to an unnamed person was not selected because the owner volunteered. JUV-103 still requires a walkthrough by someone who did not write the course. This update affects JUV-101/JUV-103; it changes neither architecture nor milestone scope.

JUV-103 provides the [complete-lesson review copy](../reviews/meeting-notes-action-plan-v1.md) and [editorial provenance](../../content/drafts/meeting-notes-action-plan/README.md). After authoring commit `fa9b20d`, the project owner explicitly confirmed reading the complete lessons, performing all three exercises and approving the course without corrections on 2026-11-07. This supersedes the pending lesson-review and non-author walkthrough state. Actual review metadata is now recorded; the content remains outside the public inventory with no publication timestamp. No new architecture or public deployment is authorized by this editorial acceptance.

JUV-106 adds selected public course descriptions under [ADR-008](../architecture/decisions/008-public-pages.md), derived from the approved source and marked as coming soon. This does not record lesson publication, change the review/publication timestamp or authorize a deployment.

## DEC-07 publication decision — 2026-11-26

The project owner explicitly decided to publish the owner-approved French course `meeting-notes-action-plan` version 1 in the public inventory so real testers can use it for JUV-113 acceptance. The published file is the JUV-103 approved text unchanged; only `status: published` and `publishedAt: 2026-11-26T07:50:59Z` (the time the decision was recorded) differ, and a test enforces that equality. Its discovery teaser is retired because the published version supersedes it. Alternatives offered: attach the custom domain first, start M1 locally, or only merge the JUV-111 closure; the owner chose publication. JUV-113 is reassigned from Codex to Claude at the owner's request on branch `feat/JUV-113-course-publication`.

Effect: once merged to `main`, the course is readable on the public nonindexable `pages.dev` technical site. This is publication for acceptance, not official launch: it does not authorize `SITE_URL`, indexing, `juvanga.com` attachment or JUV-114. Public reading grants no reuse license. Version 1 is now immutable; any lesson, exercise or rubric correction requires version 2 with its own review. Affects JUV-113 and JUV-114; no architecture change.

## Acceptance sequencing decision — 2026-11-26

Following a user's suggestion, the project owner decided that JUV-115 (orientation illustrations, icons and motion within the existing brand) is prioritized and completed before any JUV-113 tester session. Rationale: testers are also prospective customers or investors, and a more inviting first impression should encourage them to return. Alternative offered: run acceptance on the current interface first and improve visuals afterwards; rejected because observations should cover the interface that will be shown to these people. Effect: JUV-113 now depends on JUV-115. The course text, version 1 and brand palette are unchanged. No architecture change unless JUV-115 justifies a new asset tool or library through an ADR.

## DEC-11 update — 2026-11-12

The project owner selected and purchased the brand's exact `.com` domain through Cloudflare Registrar, following comparison with another registrar and an optional `.cm` companion. The owner requested that this registration be retained for future sessions. Canonical registration facts and screenshot evidence limits are in [the release record](../operations/M0-RELEASE.md#domain-registration-evidence--2026-11-12).

This supersedes the pending domain-acquisition state, without establishing trademark/name clearance, asset rights, DNS/HTTPS configuration, verified registrant email or a public deployment. The existing Cloudflare hosting architecture is unchanged; no new ADR is needed. JUV-114 remains blocked by acceptance and operational gates. Domain registration alone does not authorize release or set `SITE_URL`.

## Prepare without waiting for these decisions

M0 journey, public content, accessibility, tokens, technical contracts, tests using fictional data and procedures. Open financial decisions do not prevent development and testing of mechanisms, but do prevent their actual commercial activation.

## DEC-10 implementation note — 2026-11-07

JUV-111 exposes the actual local-data notice and minimal feedback guidance through the existing static pages. No support address, delivery test, operator or feedback-retention policy has been supplied. Hosting location and log retention are unverified. These remain release blockers; the notice states the configuration gap without inventing provider settings. Local erasure removes only the consented reading record, not potential hosting logs. See [JUV-111 evidence](../delivery/VALIDATION-JUV-111.md).

The project owner selected a support URL on 2026-11-07, without supplying its address or an authorized reception-test method. Five testers may be recruited but have no observations yet; Cloudflare access is not configured. JUV-113 and JUV-114 must not be recorded as completed from automated checks alone.

On 2026-11-09 the owner requested setup guidance, then selected an external contact form and retention of 90 days after closure. Provider, exact responder URL, receiving operator, actual deletion routine and reception evidence remain pending. This supersedes the earlier unspecified URL indication. The [owner action guide](../operations/OWNER-ACTIONS.md) records the setup steps; the mailbox proposal was not selected. No automatic deletion or provider-log retention is inferred.

On 2026-11-10 the owner adopted email support for the initial release, superseding the external form choice. The 90-day retention rule after closure remains selected. The actual mailbox/alias, receiving operator, deletion routine, reception/reply test and provider/hosting details remain unverified; follow the owner action guide. No contact address or successful delivery is invented.

The owner subsequently supplied a public Gmail support address on 2026-11-10. The public address is integrated through the existing static support page and i18n catalogue. Support may be handled directly in that mailbox; no second address or forwarding is required. The personal test address stays out of versioned/public artifacts. The owner confirmed receipt of both the inbound test and the support reply, and committed to tracking closure dates and manually deleting controlled correspondence/copies at 90 days. This is owner-reported evidence; automatic deletion and provider-managed retention are not inferred. Operator wording and actual hosting details remain pending in the owner action guide.

## DEC-10 operator update — 2026-11-20

The project owner confirmed personally managing the Cloudflare account and Juvanga support, and explicitly selected **Bob Guiogna** as the public name to display. This assigns the M0 site/hosting and support operator and authorizes that public wording in the French privacy notice. It supersedes the unassigned operator state, without establishing a company, assigning finance/maintainer/C1 roles or changing the previously selected support retention rule.

JUV-111 is resumed/reassigned to Codex on `feat/JUV-111-public-operator` for this bounded update. Actual hosting service configuration, processing locations and request-log availability/retention still require verification; JUV-111 cannot be completed from the operator confirmation alone. No deployment or change to the release gates is authorized. No structural change or new ADR is needed.

## DEC-10 technical bootstrap update — 2026-11-20

The owner subsequently explicitly approved a first technical deployment before hosting verification and five-person acceptance. The approved scope is a publicly reachable, nonindexable Cloudflare Pages `pages.dev` deployment, with `SITE_URL` unset and without attaching `juvanga.com`. Nonindexable is not private. This supersedes the earlier blanket ordering that prevented creation of the project needed for actual hosting checks; it does not authorize official launch or complete JUV-111/113/114.

Codex continues the bounded JUV-111 hosting preparation on `feat/JUV-111-public-operator`, which includes the confirmed public operator wording. Use this branch for the initial technical project so the latest notice can be tested without merging incomplete hosting work. Cloudflare calls that project's serving branch the production branch; that provider label does not establish the project's official release acceptance. Before official launch, merge reviewed work into `main`, update the project's serving branch and complete the existing acceptance, verified-origin, remote smoke and rollback gates. Do not delete the serving branch while it is configured in Pages.

The [release record](../operations/M0-RELEASE.md#technical-bootstrap-authorized--2026-11-20) is authoritative for the bootstrap instructions and evidence. No framework, runtime architecture, paid service, database or account feature is introduced, so no structural ADR is required. Actual account/provider settings remain unverified until observed.

## DEC-10 technical deployment update — 2026-11-21

The owner created the Pages project with `main` as its production branch after the Cloudflare form did not accept `feat/JUV-111-public-operator`. Both branches had identical trees at deployment. This supersedes the instruction to serve the feature branch for the technical bootstrap. Automatic deployments are enabled, so every merge to `main` republishes the public nonindexable technical site. This does not authorize official launch, `SITE_URL` or attachment of `juvanga.com`. JUV-111 continues under Claude on `feat/JUV-111-hosting-evidence` at the owner's request. [Evidence](../operations/M0-RELEASE.md#technical-deployment-evidence--2026-11-21).

## DEC-10 hosting notice validation — 2026-11-21

The owner validated the French hosting notice naming Cloudflare Pages, possible processing outside Cameroon, the absence of a precise published log-retention period found, and the commitment that Juvanga neither exports these logs nor uses them to identify visitors. The owner reported Web Analytics and Logpush inactive; these settings were not independently inspected. This supersedes the notice's unverified-provider wording. It is not legal review and does not authorize official launch. JUV-111 stays blocked until the notice is deployed and verified remotely.

## DEC-15 launch offer — 2026-11-27

The project owner decided to rethink all course content and launch with a single domain: generative AI assistants for everyday professional work. The primary audience is executives and administrators of public, private and parapublic organizations, and groups of employees or members. The owner proposed six levels and a community. Claude analyzed them. The owner then approved the launch range, durations, follow-up and prices recorded in [OFFERS.md](OFFERS.md). The owner explicitly chose:

- a launch range of N0 (free), N1 online, N1, N2 (custom assistants without code), a leaders' session and the community. Websites, applications, agent development and marketing move to a waitlisted creator track;
- the group pricing rule (−15% for 5–9, −25% for 10) and launch prices N1 200,000 / 850,000 / 1,500,000 XAF, N1 online 50,000 and N2 350,000 / 1,500,000 / 2,600,000. The community stays at 60,000 per year;
- 2 × 2 hours per week in person: N1 runs 4 weeks (16 hours), N2 runs 6 weeks (24 hours);
- one offered subscription month for N1;
- follow-up of 1 hour per month individually plus 2 group sessions per month;
- prices excluding tax, with any applicable tax added to the payment;
- course content visible only after payment is verified and approved. A second person records the payment and the owner approves. The [SECURITY.md](../architecture/SECURITY.md) dual-control rule is kept; the owner's initial wish to validate alone was not adopted.

Alternatives considered: the owner's original six-level paid ladder. It was rejected for launch because it spread four domains across an audience that buys one and committed trainers to year-long cohorts. The owner's original group discounts (up to −50%) were rejected because follow-up and subscription costs are per person.

Effect:
- **DEC-02:** launch prices are now set for these offers; order validity and fees remain pending.
- **DEC-04:** the dual-control rule is confirmed; the second operator is still unnamed.
- **DEC-05:** the owner's intent is prices excluding tax, while the tax regime remains for a local expert.
- **M0 course:** this supersedes `meeting-notes-action-plan` as the M0 course direction. Its version 1 remains immutable, and is withdrawn from the public inventory once the new N0 course is published under JUV-117.
- **JUV-113:** acceptance now waits for that N0 course instead of testing the current course.

Nothing is on sale. No architecture change: the existing image content block, M1 accounts and M2 entitlements already cover this model. Affects JUV-113, JUV-116, JUV-117 and JUV-301.

## DEC-15 N0 course plan approval — 2026-11-27

The project owner approved the [N0 course plan](N0-COURSE.md) and made four choices:

- learners are addressed formally (*vouvoiement*);
- visuals are mixed: diagrams drawn by the project, plus owner screenshots annotated by Claude;
- exercises require real use of ChatGPT or Claude on a free plan;
- lightweight images display automatically while heavy ones keep the load action.

Alternatives offered and declined: informal address, screenshots only, diagrams only, paper-only or optional tool use, and keeping every image behind a load action or showing every image automatically. Effect: [ADR-015](../architecture/decisions/015-light-illustrations.md) amends ADR-010 image loading and adds tip/try callouts. The N0 course requires a free account with one vendor, but no Juvanga account. Affects JUV-117.

## DEC-16 N0 review feedback and honest persuasion — 2026-12-03

The project owner tested lesson 1 of the N0 draft on a computer and a phone and sent ten points. After Claude's questions, the owner chose:

- two new lessons: lesson 6 covers giving context (texts, files, captures), and lesson 7 covers what to do when you cannot judge the answer. The course grows to eight steps, about 2 hours;
- an N1 presentation page at the end of the course, whose only action is an e-mail to the existing support address asking to be told about the next session;
- no fake urgency. There is no N1 date yet, so the page shows only the real cap of ten places per session. Real urgency, such as a session date or a launch price, is added only when the owner sets it;
- animated in-page diagrams instead of a pilot video. Claude explained that it could only produce silent animations, not a narrated motion-design video.

This replaces the N0 plan's line "There is no sales pressure" with honest persuasion:

- each lesson ends on the question the next lesson answers;
- a step counter shows progress;
- three discreet "Pour aller plus loin" cards and an end-of-course card lead to N1.

The N1 wording uses only facts approved in [OFFERS.md](OFFERS.md). It sells nothing, invents no programme detail, and makes no unverified time-saving claim. Regulators treat fake countdowns and invented scarcity as unfair practice ([sources](../SOURCES.md#n0-review-research--2026-12-03)).

Alternatives offered and declined:
- integrating the new topics into lessons 3 and 4;
- a WhatsApp contact, which needs a published business number;
- teasers without an N1 page;
- a narrated pilot video.

Effect: [ADR-016](../architecture/decisions/016-living-lessons.md). The N1 page is not indexed while nothing is on sale. Affects JUV-117.

## DEC-17 N0 editorial approval — 2026-12-04

On 2026-12-04 the project owner stated that three pre-publication steps for the N0 draft `premiers-pas-ia` v1 were complete, and that the review passes of 2026-12-03 and 2026-12-04 came from them:

- the owner's editorial review of the eight lessons;
- a walkthrough by someone who did not write the course;
- a check of the vendor facts: free-plan features and availability.

The owner also re-tested the folded demos on a phone and on a second browser, which the owner did not name.

Limits:
- This record rests on the owner's statement. The walkthrough has no observation sheet in the repository, and the tester is not named.
- The vendor check added no new dated sources to [SOURCES.md](../SOURCES.md). Exact free-plan attachment limits remain unverified, and lesson 6 does not state them.

Editorial approval is not publication. Publishing v1 and withdrawing `meeting-notes-action-plan` from the public inventory need a separate, explicit owner decision. Affects JUV-117.

## DEC-18 N0 publication and withdrawal — 2026-12-04

The project owner explicitly decided to publish the N0 course `premiers-pas-ia` version 1, approved in [DEC-17](#dec-17-n0-editorial-approval--2026-12-04), and to open the pull request.

- The public file is the approved draft unchanged. Only `status: published` and `publishedAt` (the time the decision was carried out) differ, and a content test enforces that equality.
- Its ten screenshots are served from `/media/`. They are byte-identical to the reviewed draft assets, which a test also checks.
- `meeting-notes-action-plan` v1 is withdrawn from the public inventory, as JUV-117 planned. Its published file is not edited: it remains in Git history (commit `d48370a`), and its draft remains the editorial source. Its routes will return 404.

Effect: once merged to `main`, the course is readable on the public nonindexable `pages.dev` technical site. This is not the official launch: it does not authorize `SITE_URL`, indexing, `juvanga.com` attachment or JUV-114. Version 1 is now immutable; any correction requires version 2 with its own review. Affects JUV-117 and JUV-113, which now has the course its testers will use.

## DEC-19 Consented local reading history — 2026-12-10

The project owner chose to extend consented local progress, when asked during the frontend plan on 2026-12-10: answer "Élargir (Recommandé)". JUV-119 implements the choice and [ADR-012](../architecture/decisions/012-local-progress.md#amendment--2026-12-11-juv-119-dec-19) records the format.

- **Lessons read:** after the same explicit opt-in as the reading position, the browser keeps which lessons were read. Each entry holds only a course ID, a version and a lesson ID. The list is capped at 200 entries and the oldest are dropped first.
- **Study days:** the browser keeps a cumulative count of study days and the last study day, as an Africa/Douala calendar date.
  - The approved plan proposed a list of dates. The implementation keeps only the count and the last day: the display is the same and less history is stored.
- **What is never stored:** names, answers, self-assessment choices, scores, identifiers, or anything that leaves the device.
- **How it is shown:** "lessons read", never validated, mastered or a percentage. Study days are a cumulative total, never framed as a streak that can be lost. No notifications. Refusal, erasure and failure handling are unchanged.

Effect: amends ADR-012 and UX.md. Affects JUV-119, then JUV-120 (resume banner) and JUV-121 (course-completion attestation, which requires every lesson of the course read).

## DEC-20 Appearance choice stored on the device — 2026-12-11

On 2026-12-11 the project owner asked how a learner switches between the dark and light schemes. Claude answered that the site only follows the device setting, and recommended an optional switch remembered on the device. The owner replied: "Oui, ajoute le sélecteur « Automatique / Clair / Sombre » dans un petit ticket séparé, avec la décision et la mise à jour de la notice." JUV-124 implements the choice, and [ADR-018](../architecture/decisions/018-appearance-choice.md) records the mechanism.

- **Choice:** "Automatique", "Clair" and "Sombre", under "Apparence" at the foot of every public page. "Automatique" is the default and follows the device setting.
  - Owner review, same day: the options show icons instead of words (a half-filled circle, a sun, a moon). The words remain their accessible names and mouse tooltips.
- **What is stored:** nothing until the learner picks "Clair" or "Sombre". Then the browser keeps one key, `juvanga.theme`, whose value is `light` or `dark`, and nothing else. Choosing "Automatique" removes the key. The value is never sent to a server and does not move to another device.
- **No consent prompt:** the click is itself the request to remember the choice, and the value says nothing about what the learner reads. It is separate from the [DEC-19](#dec-19-consented-local-reading-history--2026-12-10) reading-history consent: choosing an appearance does not enable reading history, and "Effacer ma reprise sur cet appareil" does not remove the appearance. "Automatique" removes it.
- **Refused storage:** the choice still applies to the pages already open and is forgotten at the next load. No error is shown, because nothing is lost.
- **Notice:** the privacy page gains an "Apparence choisie" section, and the help page explains where the choice is. The wording was written by Claude and awaits the owner's review. It has not been reviewed by a lawyer.

Effect: supersedes "there is no manual switch" in [BRAND.md](../design/BRAND.md) (2026-12-10) and amends the M0 storage rule in [UX.md](../design/UX.md). Affects JUV-124.

## DEC-21 Copy audit decisions — 2026-12-11

On 2026-12-11 the project owner answered the six questions of the [copy audit](../reviews/COPY-AUDIT.md#decisions-for-the-owner) (JUV-125): "1. D1 oui, D2 oui, D3 oui, D4 oui, D5 oui, D6 maintenant. 2. Applique tous les autres constats de l'interface."

- **D1:** "Ma reprise" becomes "Ma progression", for the navigation tab, the page title and the buttons. This supersedes the tab label chosen on 2026-11-26.
- **D2:** the paid offer is named "L'IA au bureau" instead of "N1". "Niveau 1" stays in the eyebrow; N1 remains the internal code in the repository.
- **D3:** the home title becomes "Utilisez l'IA au bureau, sans vous tromper." "Des compétences qui prennent forme." is no longer shown on the home page.
- **D4:** the home section "Apprendre en faisant" and its three cards are removed.
- **D5:** the warning that nothing is certified stays on the exercise page and on the help page only. The privacy page opens with an "En bref" summary. Both privacy changes keep every fact of the notice the owner validated in JUV-111 and await the owner's review; they have not been reviewed by a lawyer.
- **D6:** version 2 of `premiers-pas-ia` is prepared now, from findings C1 to C11, instead of after the first tester observations of JUV-113. Version 1 stays published and immutable. Version 2 enters the public catalogue only after its own editorial approval and publication decision ([DEC-18](#dec-18-n0-publication-and-withdrawal--2026-12-04)). Read marks are matched by exact course version ([ADR-012](../architecture/decisions/012-local-progress.md)), so lessons read in version 1 are not counted in version 2.

Effect: JUV-126 applies the interface findings and D1 to D5; JUV-127 prepares version 2. Affects JUV-113, whose testers will see the new wording.

## DEC-22 N0 version 2 approval and publication — 2026-12-11

On 2026-12-11 the project owner reviewed version 2 of `premiers-pas-ia` in the local phone preview, then answered: "la v2 me convient, publie-la". Claude prepared the draft in JUV-127 from the [copy audit](../reviews/COPY-AUDIT.md#published-course-v1-findings-for-a-version-2) ([DEC-21](#dec-21-copy-audit-decisions--2026-12-11), D6). On 2026-12-13, after the working session was interrupted, the owner asked Claude to continue where it had stopped.

- **Editorial approval:** the owner approved the draft as previewed, including the new lesson 8 example written by Claude. The owner, who did not write the course, is the reviewer. No separate walkthrough was requested or recorded; this record rests on the owner's statement.
- **Recorded times:** `reviewedAt` and `publishedAt` are both 2026-12-11T14:24:18Z, the time Claude recorded the decision, a few minutes after the owner's answer.
- **Publication:** the public file is the approved draft unchanged. Only `status: published` and `publishedAt` differ, and a content test enforces that equality, as for version 1 ([DEC-18](#dec-18-n0-publication-and-withdrawal--2026-12-04)).
- **Version 1 stays listed and unchanged.** Its addresses keep working. The course page, the catalogue card, the home excerpts and short lesson addresses now show version 2.
- **Effect for learners:** lessons read are matched by exact course version ([ADR-012](../architecture/decisions/012-local-progress.md)), so lessons read in version 1 do not count in version 2.

Effect: once merged to `main`, version 2 is readable on the public nonindexable `pages.dev` technical site. This is not the official launch. Version 2 is now immutable; any correction requires version 3. Affects JUV-127 and JUV-113.

## DEC-23 Home before/after section removed — 2026-12-13

On 2026-12-13, while rechecking the version 2 preview on a phone, the project owner sent a screenshot of the home section « Avant · après — La même demande, une meilleure réponse. » and asked: "Peux-tu retirer uniquement cette partie ( sur le screenshot ) de la version 2 ?"

- **Scope, as Claude understood it:** only that home section is removed (JUV-128). It was added in JUV-120 and is not part of the course. Lesson 3 keeps its demo of the vague and the clear request, and the published version 2 content is unchanged, so no version 3 is needed.
- **Unchanged on the home page:** the hero, the demo and the one-question challenge from lesson 6, and the course card.
- **Confirmation:** the owner reviews the result in the phone preview before the merge to `main`.
- **Owner approval, 2026-12-13:** after the preview was restarted with this change, the owner answered "Oui, fusionne et pousse vers main".

Effect: supersedes the before/after part of the JUV-120 home page. Affects JUV-128.

## DEC-24 Sharing images postponed; install refusal remembered — 2026-12-13

On 2026-12-13, during JUV-121, Claude asked the project owner two questions. The owner chose the recommended answer to each.

- **Open Graph images:** "Reporter au domaine officiel". Installing a font conversion tool from npm had been refused by the session's permission check, and link previews in practice need the full site address, which stays unset until the official domain is attached. JUV-121 closes without these images; JUV-129 adds them once the official origin is configured.
- **Install invitation:** "Oui, comme prévu". With consent only, the device remembers that the learner answered "Non merci", so the invitation does not come back. This confirms the [ADR-012 amendment](../architecture/decisions/012-local-progress.md#amendment--2026-12-13-juv-121) and adds this one value to the data listed in [DEC-19](#dec-19-consented-local-reading-history--2026-12-10).

Effect: affects JUV-121 and JUV-129. No build-only dependency was added.

## DEC-25 Rive integration waits for the animation file — 2026-12-13

On 2026-12-13, starting JUV-122, Claude asked the project owner whether to add the Rive runtime and relax the content security policy (`'wasm-unsafe-eval'`) before the animation file exists. The owner chose the recommended answer: "Préparer, intégrer à l'arrivée du fichier".

- **Now:** [ADR-017](../architecture/decisions/017-rive-animation.md), the [asset brief](../design/RIVE-ASSET.md) and a JavaScript budget that reports deferred chunks apart. The shipped site does not change.
- **When the owner supplies the `.riv` file and its licence:** the pinned runtime, the CSP change, the loading rules and the tests, in one change.
- This keeps the 2026-12-10 choice of Rive; it only orders the work.

Effect: JUV-122 is blocked on the owner's file ([OWNER-ACTIONS](../operations/OWNER-ACTIONS.md#5-supply-the-rive-learner-animation-juv-122)).

## DEC-26 Rive dropped; the learner is animated with Motion — 2026-12-13

Supersedes [DEC-25](#dec-25-rive-integration-waits-for-the-animation-file--2026-12-13) and the 2026-12-10 choice of Rive.

- **Facts:** Claude read Rive's official plan pages on 2026-12-13 ([plan facts](../SOURCES.md#juv-122-rive-plan-facts--2026-12-13)). Free-plan exports play a Rive splash screen; removing it needs a paid plan.
- **Owner decision:** "Nous ne pouvons pas utiliser RIVE dans ce cas." Asked for a free alternative with no third-party branding, the owner chose Claude's recommendation: "Oui, abandonne Rive et anime l'apprenante avec Motion".
- **Effect:** JUV-122 animates the existing SVG learner with Motion, already part of the site. No runtime, file, licence or CSP change is needed, and the owner action for a `.riv` file is withdrawn. [ADR-017](../architecture/decisions/017-rive-animation.md) is rejected. Its initial/deferred JavaScript report stays.
- **Not chosen:** Lottie, made with the free Glaxnimate editor. It would need an animator, a new player and, depending on the player, a CSP change ([alternatives checked](../SOURCES.md#juv-122-free-animation-alternatives--2026-12-13)).

## DEC-27 Google Calendar option for the lesson reminder — 2026-12-13

After Claude's audit of JUV-121, the owner asked: "Oui, corrige ces points de JUV-121". Claude then asked what to do with the reminder button, because Google Calendar on Android may not open a downloaded calendar file ([facts](../SOURCES.md#juv-130-calendar-facts--2026-12-13)). The owner chose the recommended answer: "Ajouter Google Agenda (Recommandé)".

- **Effect:** "Bloquer 15 min demain à …" opens two choices. « Google Agenda » opens Google Calendar's prefilled event page, and « Autre agenda (fichier) » downloads the calendar file as before.
- **Data:** choosing Google Calendar sends the lesson title, its address and the time to Google, as a WhatsApp share hands its text to WhatsApp. Nothing leaves the device unless the learner chooses it, and the privacy page says what Google receives.
- **Not chosen:** keeping the file alone. Nothing would reach Google, but the reminder might not open on some Android phones.
- **Not verified:** no real Android phone or iPhone was used, and no official Google page describing the prefilled link was read.

Effect: JUV-130.

## DEC-28 Rounded and maskable app icons — 2026-12-13

The owner asked: "Ameliore les icones de Presentation de l'application Juvanga, sur telephone et sur Desktop... Je les trouve trop carrees... Propose des icones plus professionnelles." In the same message the owner asked Claude to commit, merge the branches into `main`, push, then delete the secondary branches that are no longer needed.

- **Finding:** the only app icon was a full-bleed square. Android shows such an icon shrunk on a white background ([facts](../SOURCES.md#juv-131-app-icon-facts--2026-12-13)). The site declared no Apple touch icon, and computers showed hard square corners.
- **Effect (JUV-131):** rounded "any" icons for computers and browsers, separate maskable icons for Android, an Apple touch icon and a rounded favicon ([BRAND](../design/BRAND.md#selected-logo)). Symbol B, its proportions and its colours are unchanged.
- **Not chosen:** a sand tile. The gold sun loses contrast on sand, and the night tile matches the app's theme colour.
- **Owner review:** not done before deployment; the owner reviews the icons once they are live.

## DEC-29 Notifications limited to new courses and course promotions — 2026-12-13

The owner asked: "Peux-tu mettre en place un ticket pour la fonctionnalite de notifications ? Elle devra permettre a un utilisateur de recevoir des notifications uniquement quand un nouveau cours est disponible, ou alors une promotion sur un cours."

- **Scope:** two announcement types only, each with its own opt-in, off by default. Planned in JUV-409; nothing is built.
- **Placement, proposed by Claude and not yet confirmed by the owner:** P1, after the push channel (JUV-406), course publication (JUV-211), versioned offers (JUV-302) and the account inbox (JUV-217). The public site has no server to keep subscriptions or send messages, and a promotion needs a priced offer.
- **Unchanged:** M0 sends no notification. Promotions follow the honest-persuasion rules of [DEC-16](#dec-16-n0-review-feedback-and-honest-persuasion--2026-12-03): real price, conditions and end date, no countdown or invented scarcity.
- **Open:** which devices can receive web push, to check before building; legal review of commercial messages before the first send.

## DEC-30 M0 acceptance: testers, facilitator and participant records — 2026-12-14

The owner wrote: "Les cinq testeurs sont deja recrutes." Claude then asked four questions, and the owner chose the answers below.

- **Testers:** five testers are recruited. This is the owner's statement, not observed by Claude. Their identities stay outside the repository.
- **Facilitator and reviewer:** the owner runs the sessions and reviews the observations. No independent reviewer is appointed.
- **Consent:** collected at the start of each session, as the [protocol](../reviews/M0-ACCEPTANCE.md) describes. No consent was collected before the sessions.
- **Participant records:** names, contact details and consent evidence are kept outside the repository and deleted once the anonymous acceptance report is written.
- **Planned coverage:** at least one real phone, and a keyboard-only journey on a computer. Told that no Safari or Firefox session was planned, the owner added: "Je vais trouver un testeur pour safari et firefox." Later the same day: "J'ai trouve un testeur pour ordinateur." Which operating system and browsers that tester uses is not yet stated; Safari needs a Mac on a computer. Screen readers are not planned; the report must list them as not covered.
- **Unchanged:** JUV-113 is done only after five observed sessions, a start-to-finish course journey and no unresolved serious or critical accessibility defect.

## DEC-31 Course prerequisites, learners' own tasks and the course design guide — 2026-12-14

The owner answered the questions of the N1 trial outline written for JUV-132: "Le cours N0 est une preparation recommandee. Aucun cours n'est obligatoire, il faut juste rappeler aux utilisateurs que les connaissances du niveau N +1 dependent des competences acquises au niveau N." Then: "Oui, entreprise fictive validee", "Oui les apprenants peuvent utiliser leurs propres taches de travail" and "Ajoute les ligne importantes dans AGENTS.md".

- **No course is mandatory.** N0 is recommended preparation for N1. Every level reminds learners that level N+1 builds on the skills of level N. This turns N2's "prerequisite N1 or equivalent" in [OFFERS.md](OFFERS.md) into a recommendation.
- **Fictional settings.** « Exemple Logistique SA » is approved for N1, beside the N0 archive office.
- **Learners' own tasks.** In paid levels, follow-up work may use a learner's own work tasks. The question asked about tasks with nothing sensitive; the guide's rule stands that nothing personal or confidential is pasted into a public assistant.
- **N1 content** is to be improved with the owner, starting from Claude's proposals. The [N1 module structure](N1-COURSE.md) stays a proposal until then.
- **AGENTS.md** now points to the [course design guide](COURSE-DESIGN.md), so that Codex follows the same method.

## DEC-32 N1 principles, programme additions, attestation and Microsoft 365 — 2026-12-14

The owner answered Claude's N1 proposals (JUV-330): "Les pre-requis doivent etre rappeles a chaque debut de Niveau... Pas a la fin du niveau precedent." "Tous ces principes doivent etre adoptes." "Conserver le programme propose, mais ajouter : Emails, Creation et analyse de contrats, Organisation analyse et utilisation d'un ordinateur avec l'aide de 'IA, creation et traitement de documents (words, pdf, excel), Powerpoint, recherche d'information, creer et preparer une presentation ou interview, creation d'un projet de travail, maitriser la gestion du contexte et la securistion des informations, creation de visuels (Si mes ajouts ne te posent aucun probleme)." "Une attestation doit etre remise, et comme tu l'as dit, jamais presentee comme un diplome." "Certains clients utiliseront forcement Microsoft 365."

- **Prerequisites** are recalled at the start of each level, never at the end of the previous one. This refines [DEC-31](#dec-31-course-prerequisites-learners-own-tasks-and-the-course-design-guide--2026-12-14).
- **Seven principles adopted** for N1: start from each learner's real tasks; one deliverable per session; confidentiality and verification in every session; more room for document analysis and figures; an honest, self-measured gain; French-English work checked by a competent reader; sector scenarios and a draft usage charter for sessions reserved to one organization.
- **Programme.** The eight proposed sessions are kept, with the owner's additions above. Where each addition goes, and the safeguards for contracts, computer help and visuals, are Claude's proposals in the [N1 plan](N1-COURSE.md), awaiting the owner's review.
- **Attestation.** N1 ends with an attestation, never presented as a diploma or an official certification. This settles the [offer's open point](OFFERS.md#open-points). Its conditions are a proposal in the N1 plan.
- **Microsoft 365.** Some clients will use it, so N1 covers Copilot where the organization has it, after a vendor check.

## DEC-33 N1 module 2 and the offered subscriptions — 2026-12-17

The owner answered Claude's module 2 review questions (JUV-330): "Le module 2 me convient pour l'instant." "Oui, tes propositions sont gardes actuellement." "passer en Seance 5." "Les deux sont offerts en Pro."

- **Module 2** is accepted for now, with Claude's two additions: contract differences are checked with Word's « Comparer », and the activity report includes a scanned page.
- **The decision note** comparing three offers moves from session 4 to session 5, *Excel et chiffres*, where figures have more time.
- **Offered subscriptions.** The first answer could mean both assistants offered as paid plans, while [OFFERS.md](OFFERS.md) says one, about 20 USD. Claude asked whether "Pro" means ChatGPT Plus (20 USD a month on 2026-12-14) or ChatGPT Pro, a far more expensive plan whose price was not checked, and whether the offer's price stays. OFFERS.md changes after that confirmation.
- **Clarified the same day:** "Oui, ChatGPT Plus ou Claude Pro : L'un deux coutant $20, pas les deux a la fois, rassure-toi que notre ofrre ne depasse pas $20 dans la promesse (Cependant ecrit la promesse de telle sorte qu'elle soit bien vendable.)" The learner chooses one month of ChatGPT Plus or Claude Pro; the cost stays at most 20 USD per learner, and the price of N1 is unchanged. [OFFERS.md](OFFERS.md) gives the working French promise.
- **Module 3** (*Excel et chiffres*, *Monter un projet de travail*) suits the owner: "Oui, le module 3 me convient" (same day).
- **Module 4** (*PowerPoint et prise de parole*, *Projet final et charte*) suits the owner, with the rehearsal done aloud after Claude's [voice check](../SOURCES.md#juv-330-n1-voice-facts--2026-12-17): "Oui, le module 4 me convient".
- **Attestation, project condition:** the final project meets module 4 criteria 1, 4 and 5 after the trainer's review: "Oui la condition me convient". This settles the proposal in [DEC-32](#dec-32-n1-principles-programme-additions-attestation-and-microsoft-365--2026-12-14).

## DEC-34 N1 plan approved; workshops in person — 2026-12-17

The owner answered on the follow-up workshops and the complete N1 plan (JUV-330): "Les atteliers se feronts en presentiel." "Les atteliers me conviennent pour le moment." "Je valide le plan."

- **Plan approved.** The [N1 plan](N1-COURSE.md) is the approved outline: principles, programme, four modules, six workshops, attestation and offered subscription. French learner materials are still to write.
- **Workshops in person.** The six follow-up workshops run in person. Learners who bought N1 online therefore attend them in person, as the offer includes the group sessions.

## DEC-37 Appearance: light variant B, dark unchanged — 2026-12-19

The owner chose from the [comparison](../operations/OWNER-ACTIONS.md#6-choose-the-appearance-decided): "Mode claire : B", "Mode sombre : Actuel", and asked Claude to implement it (JUV-135). It answers tester feedback R1, which asked for more brightness and livelier colours.

- **Light scheme.** White page, light gold surfaces, gold markers, orange buttons and section labels. [BRAND.md](../design/BRAND.md#light-scheme--2026-12-19) lists the values.
- **Dark scheme.** Unchanged. Variant C is not retained.
- **Brand.** The logo, app icons and attestation image keep the brand's cream.
- DEC-35 and DEC-36 are recorded on the JUV-331 and JUV-134 branches, not yet merged when this entry was written.

## DEC-38 Visual design: the JUV-136 proposal is adopted — 2026-12-20

The owner compared the JUV-136 proposal with the current version and answered: "La nouvelle proposition me convient." The owner then asked for an audit of what was created, and for every gap found to be fixed without creating new ones (JUV-136).

- **Adopted.** The JUV-136 design: the approved colours used as areas, light and relief, and the sun at the end of every page ([BRAND.md](../design/BRAND.md#depth-and-light--2026-12-19-juv-136-dec-38)). It builds on JUV-135 (DEC-37) and includes it.
- **Audit.** The findings and their corrections are in [VALIDATION-JUV-136.md](../delivery/VALIDATION-JUV-136.md#audit-after-adoption--2026-12-21).
- **Known cost.** The first display on a slow phone remains about 0.2 s later than before. Splitting the stylesheet by page type would recover it; that changes the build, needs an ADR and is proposed as a follow-up, not decided.
- **Published.** On 2026-12-21 the owner asked to commit, merge into `main` and push; JUV-135 and JUV-136 were merged and pushed that day.

## DEC-39 Shorter home title, one-minute challenge and one action colour — 2026-12-24

The owner reviewed the JUV-137 home page: "Je propose : << Utilisez l'IA au bureau >>", "J'aime bien ton idee de defi d'une minute des la premiere page", and about the colours: "je n'aime pas l'agencement des couleurs, et meme leurs nombre, leur utilisation et leur dosage. Fais un tour dans les meilleures plateformes de cours au monde et propose-moi quelque chose de mieux."

- **Title.** « Utilisez l'IA au bureau » replaces the DEC-21 D3 title. « Pour le travail de bureau » above it is removed as a repetition.
- **Challenge.** It opens the home page.
- **Colours.** Claude measured seven platforms ([figures](../delivery/VALIDATION-JUV-137.md#colours)) and built three versions with the same white, neutral composition and a different action colour: bright blue, the current orange, night. The owner chose: "je choisis la version avec les boutons bleu vif." [BRAND.md](../design/BRAND.md#one-action-colour--2026-12-24-juv-137-dec-39) has the rules.
- **Dark scheme.** The comparison showed the light scheme only. Claude applied the same rules to the dark one, and gave the learner's hairband and earrings the blue. Asked about both, the owner answered "oui" the same day.

Effect: supersedes the colours of DEC-37, the coloured areas and light of DEC-38, and DEC-21 D3.

## DEC-40 Three proposals adopted for a first test: acquisition videos, lesson audio, a visible human side — 2026-12-24

The owner asked for Claude's expert opinion on six ideas: motion design throughout each course, narrated videos, coded 3D animations, 3D animations made with Unity or a similar engine, a 3D mini-game where each room holds a course, and a 3D guide character. Claude recommended against the 3D ideas and against video inside the courses, because of data cost, weak connections (JUV-113 R5), the JavaScript budget and the speed at which AI and office tools change. It proposed six alternatives. The owner answered: "Cree des tickets urgents pour tes propositions : Nous adopterons les points 1, 2 et 6... Nous ferons un premier test".

- **Adopted, as a first test each:** short vertical videos for acquisition, hosted on social platforms ([JUV-140](../backlog/epics/growth.md#juv-140)); an audio reading of lesson 1 in the owner's voice ([JUV-141](../backlog/epics/public-learning.md#juv-141)); a WhatsApp group and one live session with the N0 testers ([JUV-142](../backlog/epics/pilot-operations.md#juv-142)).
- **Not taken up in this decision:** light interactive simulations of the real tools, a less formal tone, and an entry that makes newcomers act at once. The last two overlap JUV-137 (DEC-39 on its branch).
- **Not chosen:** the six original ideas as stated. Video and autoplay stay out of self-paced courses (ADR-016) until JUV-141's ADR amends it for optional audio only.
- **Effect:** every test ends with the owner's decision to continue, change or stop. No provider account is configured until it is verified.

## DEC-41 Home page in steps, no line under the title, realistic demo phones — 2026-12-24

The owner asked: "Je voudrais qu'on presente la page d'acceuil sous forme d'etapes. Pour passer d'une etape a l'autre, on navigue avec suivant ou precedent", "Enleve le trait jaune qui sous ligne le titre en bas. Fais une petite animation autour de ce titre", a strategy to replace most of the text, and demos closer to real life, "Vrai ecrans de telephones, etc..." (JUV-143).

- **Steps.** Claude kept the three existing sections as steps: « Essayer » (the challenge, still first, DEC-39), « Voir » (the demo), « Commencer » (the programme).
- **Title.** The gold line is removed. Office papers settle around the title once.
- **Demo phones.** A generic phone modelled on the published captures, without a vendor's name or logo, labelled « écran reconstitué ». Published course content is unchanged.
- **Strategy.** Shown the result and the [visual strategy](../design/VISUAL-STRATEGY.md), the owner answered the same day: "Commite, fusionne dans main et pousse, puis commence les exercices en cartes". Stage 1 starts in JUV-144; the later stages are not decided.

Effect: supersedes the gold line of DEC-39 and the long home page of JUV-120.

## DEC-42 Narrated videos and audio readings for the free course — 2026-12-24

The owner asked: "J'aimerais que tu produises toute les videos et les sons de ce cours, sans mon intervention. Utilise toutes les plateformes externes gratuites que tu veux, mais produits un resultats execellent, qui contribuera a demontrer tes capacites d'expert. Tu peux augmenter les limites de poids de videos imposees par ce projet eactuellement. Le plus important c'est de faire faire le cours soit plus digeste et visuel et agreablement mouvemente." (JUV-145)

- **"Ce cours"** is read as the published free course, N0 v2.
- **What.** A narrated film of one to two minutes and a full audio reading for each of the eight lessons, at the top of the lesson page. The lesson text does not change and stays complete without them.
- **Voices.** Synthetic, and declared as such on the page, in each film and at the end of each reading. This replaces the owner's own recording planned by JUV-141, which stays possible later.
- **Weight.** Films may weigh several megabytes. A light version is the default on phones, and the weight is written before any download.
- **Tools.** Two hosted demonstrations of open voice models were tried; their free quota ended after a few sentences. The films and readings are made on the project's own machine with open tools, without any account ([ADR-019](../architecture/decisions/019-lesson-media.md)). Commercial generators were not evaluated.

Effect: lifts, for the N0 course, the ban on video of ADR-016 and DEC-40; autoplay stays forbidden. Publication waits for the owner's explicit decision.

## DEC-43 The phone home page opens on a welcome screen — 2026-12-25

Before publishing JUV-145, the owner asked: "je voudrais que la premiere page sur telephone soit un peux plus aeree et bien mieux presentee", and proposed two ways: "Un premier ayant le titre et les 04 icones de decorration... L'utilisateur peut cliquer sur suivant, sinon cette page est la seule qui va automatiquement vers la page suivante apres 5secondes... Une autre page contenant uniquement le premier chalenge, avec une meilleure presentation et accroche", or the same page, improved (JUV-146).

- **Choice.** Claude took the first way. The screen held the title, its papers, the presenter and the whole challenge; making it airier in one piece would have pushed the answers under the fixed bars.
- **Phones only.** Computers have the room and keep one screen.
- **Moving on.** After five seconds, as asked, with limits set by Claude: once per visit, never after a touch, a key or a scroll, never with reduced motion, and never for a returning learner, whose « Continuer » button is on that screen.
- **Hook.** « L’IA s’est trompée deux fois. Trouvez où ! » replaces « Trouvez les deux erreurs de l’IA. », on computers too.

Effect: on phones, the challenge of DEC-39 is no longer on the very first screen but on the second. This is the only page of the site that changes by itself. Shown both screens, the owner answered the same day: "Oui, enregistre, envoie sur GitHub et fusionne dans main", with JUV-145.
