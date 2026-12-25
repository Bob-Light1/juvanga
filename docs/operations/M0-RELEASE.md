# M0 release and rollback record

Updated: 2026-11-27. JUV-114 preparation owner: Codex, branch `feat/JUV-114-domain-record`. JUV-113 acceptance-candidate check: Claude, branch `docs/JUV-113-acceptance-artifact`.
Status: **official release blocked; nonindexable technical deployment verified; rollback not run**.

## Current record

| Field | Verified state |
| --- | --- |
| JUV-113 acceptance | Incomplete; [entry gates and observation report](../reviews/M0-ACCEPTANCE.md) |
| Owner-controlled Cloudflare access/project | Pages project `juvanga` shown in owner screenshot; see [technical deployment evidence](#technical-deployment-evidence--2026-11-21). No agent account access |
| Public HTTPS origin / domain | Technical origin `https://juvanga.pages.dev` verified. `juvanga.com` remains unattached; official origin not configured |
| Accepted release commit / artifact hash | Not selected. Acceptance candidate under test: `main` at `5e80fcc`, PWA cache `juvanga-public-2f9ae5e6c3ec725358ff`; see [candidate evidence](#acceptance-candidate-deployment-evidence--2026-11-27) |
| Real published course version | `meeting-notes-action-plan` v1, published for acceptance ([DEC-07](../product/DECISIONS.md#dec-07-publication-decision--2026-11-26)); live on the technical site since the `5e80fcc` deployment |
| Real support URL and reception test | Email reception/retention and operator wording recorded in [JUV-111 evidence](../delivery/VALIDATION-JUV-111.md); hosting notice deployed |
| Hosting logs, location, retention and feedback policy | Provider role and possible transfers documented; no precise log retention found; owner-validated notice deployed on 2026-11-21; Web Analytics/Logpush state owner-reported |
| Free-plan quotas / owning account / check date | Plan and quotas not displayed in the supplied screenshots; recheck at release |
| Production deployment ID / operator / UTC timestamp | Latest technical deployment serves `5e80fcc` (ID not supplied; identity inferred from artifact hashes on 2026-11-27). Before: `260ddbf`. Earlier: `a449b027-aa67-4ed2-a0f0-0637f8f2d34a`, `7f78d38`, 2026-11-21T15:34:48Z. No official production release |
| Previous compatible deployment / rollback target | `a449b027` exists; compatibility and rollback not tested |
| Actual rollback and restoration results | Not run |
| Remote HTTPS, headers, deep-link and installed-worker smoke | Passed for the technical deployment; official-release smoke not run |

The [deployment procedure](DEPLOYMENT.md) and [recorded sources](../SOURCES.md) retain prior provider research and its date. This update records owner-supplied screenshots, not independent account access or a fresh provider check. Current hosting limits remain unverified. Do not invent a production origin or store credentials or personal account identifiers in this record.

## Domain registration evidence — 2026-11-12

The project owner purchased **`juvanga.com`** through **Cloudflare Registrar**. The supplied Cloudflare registration dashboard screenshot dated 2026-11-12 16:17 Africa/Douala shows:

- Registration status: **Active**.
- Expiration date: **2027-11-12** (date as displayed by the provider; no exact UTC expiration timestamp verified).
- Automatic renewal: enabled, scheduled for **2027-10-13**.
- Displayed renewal price: **USD 11.17/year**, observed on 2026-11-12; future pricing is not guaranteed.

This supersedes the previous missing-domain state. The domain is already registered for the project, not merely available to purchase. Evidence is limited to the owner's screenshots; no independent registry or account inspection was performed. Personal details and screenshot copies are not stored in the repository.

At registration, DNS records, DNSSEC, registrant email verification, account two-factor authentication, hosting attachment, a working public HTTPS application and domain-based email were unverified. Later account-security evidence is recorded below. Leave `SITE_URL` unset until the release gates and actual application origin are verified. Purchasing the domain does not publish the application or complete JUV-114.

## Pages setup evidence — 2026-11-20

Owner-supplied screenshots show the GitHub repository selected and the Pages setup form populated with project name `juvanga`, production branch `main`, React (Vite), build command `npm ci && npm run build`, output `apps/web/dist` and `NODE_VERSION=24`. The root-directory section is collapsed, so its value is not established by the screenshot. `SITE_URL` is absent from the visible environment-variable list. The proposed `juvanga.pages.dev` address is not evidence of a successful deployment or verified origin.

Read-only GitHub inspection confirmed remote `main` at `81f6241`, behind local `main` (`500bebb`) and the current feature history. The owner authorized commits and a PR before continuing Cloudflare setup. Preserve existing feature commits and propose their integration into `main`; this does not complete acceptance, authorize production promotion or establish a public origin. Keep `SITE_URL` unset. See the [repository preparation handoff](../sessions/2026-11-20-cloudflare-repository-preparation.md) for validation and PR evidence.

## Cloudflare account security evidence — 2026-11-20

The owner reported that the Cloudflare account email is marked `(verified)`. The supplied Authentication screenshot dated 2026-11-20 18:12 Africa/Douala shows Two-Factor Authentication **Active** and a mobile-app TOTP method configured. Email authentication and a security key are not shown as enabled; the existing TOTP method already establishes active 2FA. Backup-code reminders are enabled, but the screenshot does not establish that recovery codes are retained safely or that a recovery/login test was performed. No recovery codes, QR codes, account email or screenshot copy are stored in the repository.

This records owner-reported email verification and screenshot evidence of the displayed 2FA state, not independent account access. It does not establish domain registrant email confirmation, hosting project creation, privacy/log settings or deployment. The confirmed site/hosting/support operator is recorded in [DEC-10](../product/DECISIONS.md#dec-10-operator-update--2026-11-20).

## Project inventory evidence — 2026-11-20

The owner-supplied Workers & Pages screenshot dated 2026-11-20 18:27 Africa/Douala shows one unrelated application and no `juvanga` project. Preserve the unrelated application. This establishes the displayed inventory, not current quotas or an existing Juvanga deployment. Account identifiers and screenshot copies are not retained.

## Technical bootstrap authorized — 2026-11-20

The owner explicitly authorized this first publicly reachable technical deployment before acceptance; [DEC-10](../product/DECISIONS.md#dec-10-technical-bootstrap-update--2026-11-20) records the scoped change in order. This enables actual hosting checks and does not complete or waive the official-release gates below.

1. Push the validated `feat/JUV-111-public-operator` branch, which includes the latest owner-confirmed public notice. Confirm the remote commit and CI evidence before instructing the owner to deploy.
2. Resume the existing Pages Git setup for `juvanga`, or use Workers & Pages > Create application > Pages and connect the same repository. Use project name `juvanga` (subject to availability); select `feat/JUV-111-public-operator` as the **Production branch** for this technical project. Use React (Vite), repository root (empty root-directory field), `npm ci && npm run build`, output `apps/web/dist` and `NODE_VERSION=24`. Keep `SITE_URL` absent and synthetic/pseudo-locale build variables absent. The provider's production-branch label does not mean official launch approval.
3. The owner may select **Save and Deploy** within this approved scope. Keep the free plan; no paid upgrade, custom-domain attachment or new analytics service is authorized. Record the actual selected service/plan and Node/npm versions from the resulting project/build logs rather than inferring them from account usage widgets.
4. Report the resulting deployment URL, commit and deployment ID, or the relevant build error. Verify remote HTTPS, static links/404, noindex, headers/CSP, the operator wording and normal public-content boundaries. Record actual project options and request-log/processing facts for JUV-111. Do not describe an unverified `pages.dev` address as a successful deployment or noindex as access control.
5. Keep `juvanga.com` unattached and `SITE_URL` unset. Complete hosting/support notice verification and JUV-113 real-user acceptance before official launch. Merge reviewed changes into `main` and update the Pages serving branch before the official-release procedure. Keep the serving branch until that switch is verified.

## Technical deployment evidence — 2026-11-21

An owner-supplied screenshot shows Pages project `juvanga`, production source `main` at `7f78d38`, deployment `https://a449b027.juvanga.pages.dev`, success status, automatic deployments and domain `juvanga.pages.dev`. [DEC-10](../product/DECISIONS.md#dec-10-technical-deployment-update--2026-11-21) records the serving-branch change.

Read-only checks from Camtel (AS15964) on 2026-11-21:

- All 28 public files compared by SHA-256 matched a local build of the same application tree. Five needed a later retry after network errors.
- Unknown routes returned HTTP 404; `/_headers` was not served.
- CSP, nosniff, referrer, frame and permissions headers were effective. `X-Robots-Tag: noindex, nofollow` and `robots.txt` block indexing. Noindex is not access control.
- `/privacy` displays the confirmed operator. The artifact contains no published lesson.
- Headless Chrome at 360 px loaded nine routes without console errors, failed requests or horizontal overflow. The service worker became active at scope `/`.

Findings on the deployed artifact: `/build-report.json` is public; it holds non-secret build metrics but is unnecessary. The French notice says public hosting is not configured. Branch `feat/JUV-111-hosting-evidence` prepares both corrections; the owner validated the notice on 2026-11-21 and reported Web Analytics and Logpush inactive. Neither correction is deployed yet.

Supplied settings and build log show an empty root directory, `npm ci && npm run build`, output `apps/web/dist`, `NODE_VERSION=24`, Node 24.22.1, npm 11.21.2, build system version 3, disabled build cache, no deploy hooks and automatic deployments from `main`.

Camtel did not reach some sampled Cloudflare ranges (`104.16.112.0/20`, `104.22.0.0/15`, `172.67.0.0/18`) during this check. The two current `juvanga.pages.dev` addresses in `172.66.0.0/16` worked, with intermittent TLS errors in one run and 20/20 requests in a later run. Test any custom-domain addresses from Camtel before launch.

Not verified: plan and quotas, actual request-log contents, precise log retention, exact processing locations, independent inspection of the Web Analytics and Logpush settings, rollback, real devices, non-Chromium browsers, screen readers and testers.

## Corrected notice deployment evidence — 2026-11-21

This supersedes the undeployed-correction state above. `main` at `260ddbf` passed Quality CI. All 28 compared public files matched a local build of the identical tree, and cache `juvanga-public-2aab75674ca10db0889a` is live. `/privacy` shows the owner-validated notice. Nine routes passed in headless Chrome at 360 px with the service worker active.

`/build-report.json` is absent from the new deployment: a cache-busted request returned 404. The plain URL still returned a stale edge-cache copy of the non-secret report (`cf-cache-status: HIT`).

## Acceptance-candidate deployment evidence — 2026-11-27

This supersedes the `260ddbf` state above. PR #5 (JUV-113 course publication) and PR #6 (JUV-115 orientation visuals) were merged in that order; `main` is `5e80fcc`. Its Quality run on GitHub Actions passed `verify`, `test:e2e` and the database job (read through the public API; no account access).

Read-only checks from this workstation on 2026-11-27 around 07:57Z, against a local Node 24 build of the identical tree:

- All 42 served public files matched by SHA-256: 19 by direct path and 23 HTML pages by their extensionless route (`*.html` answers 308 to it). `_headers` is not served. PWA cache `juvanga-public-2f9ae5e6c3ec725358ff` is live.
- The worker precaches the three v1 lessons and exercises, under both the latest and the `/v/1/` addresses.
- Unknown routes, including under `/learn/`, returned HTTP 404 with the matching recovery page. Uncached `/build-report.json` returned 404.
- CSP, nosniff, referrer, frame, permissions and `X-Robots-Tag: noindex, nofollow` headers were effective on the home page.
- Headless Chrome at 360 px loaded 11 routes (home, catalogue, course, two versioned and one latest lesson/exercise, help, feedback, privacy, progress, offline) with HTTP 200, no horizontal overflow, no console error or failed request. The worker was activated at scope `/`. The home page shows the JUV-115 loop, learner and bottom tab bar.

Local `npm run verify` on the same tree passed (95 tests). Not verified: provider deployment ID, real devices, non-Chromium browsers, screen readers, installed-client update and real testers. Any later merge to `main` replaces this artifact; record the new commit and cache before observing a session.

## N0 course deployment evidence — 2026-12-04

This supersedes the `5e80fcc` state above. PR #9 (JUV-117, publication decided in [DEC-18](../product/DECISIONS.md#dec-18-n0-publication-and-withdrawal--2026-12-04)) was merged; `main` is `22d97b5`, whose tree equals `724bcd6`. GitHub reported `verify`, `database` and Cloudflare Pages as successful (read through the public API; no account access).

Read-only checks from this workstation on 2026-12-04, against a local Node 24 build of the identical tree:

- All 73 served public files matched by SHA-256; HTML pages were fetched by their extensionless route. `_headers` is not served. PWA cache `juvanga-public-966e051f988bceb15988` is live, and the worker activated at scope `/`.
- The catalogue lists only `premiers-pas-ia`. `/courses/meeting-notes-action-plan` returned 404.
- Headless Chrome at 360 px, with no console error:
  - the course page loaded;
  - a lesson demo was folded at 226 px, then played on request;
  - a requested screenshot loaded from `/media/`;
  - the N1 link and "Revenir à ma lecture" returned to the same scroll position (3976 px).

Not verified: provider deployment ID, real devices after deployment, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-118 deployment evidence — 2026-12-11

This supersedes the `22d97b5` artifact above. On 2026-12-11, at the owner's request, `feat/JUV-118-visual-polish` was merged locally into `main` and pushed. The branch includes the JUV-117 closure commit `637ff96`. `main` is now `d429964`, whose tree equals `abfc03f`. GitHub reported `verify`, `database` and Cloudflare Pages as successful; this was read through the public API, without account access.

Read-only checks from this workstation at 2026-12-11T00:32Z, against a local Node 24 build of the identical tree:

- All 73 served public files matched by SHA-256. HTML pages were fetched by their extensionless route, and `_headers` was excluded.
- PWA cache `juvanga-public-266dac24b0a4ea636276` is live.
- The live stylesheet contains the revised page transition.
- `/offline` and the 404 page serve the learner scenes.

Not verified: provider deployment ID, real devices after deployment, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-119 deployment evidence — 2026-12-11

This supersedes the `d429964` artifact above. On 2026-12-11, at the owner's request, `feat/JUV-119-local-progress-v2` was merged locally into `main` and pushed. `main` is now `3aea029`, whose tree equals `c32ae86`. GitHub reported Cloudflare Pages, `database` and `verify` as successful between 05:12Z and 05:14Z; this was read through the public API, without account access.

Read-only checks from this workstation at 2026-12-11T05:44Z, against a local Node 24 build of `3aea029` made in a separate worktree:

- All 73 served public files matched by SHA-256. HTML pages were fetched by their extensionless route, and `_headers` was excluded.
- PWA cache `juvanga-public-7e101b060b73d3fc71a5` is live.
- The live bundle contains the JUV-119 copy for lessons read, the resume overview and the end-of-lesson card.

Not verified: provider deployment ID, real devices after deployment, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-120 deployment evidence — 2026-12-11

This supersedes the `3aea029` artifact above. On 2026-12-11, at the owner's request, `feat/JUV-120-home-page` was merged locally into `main` and pushed. `main` is now `939f82f`, whose tree equals `373a451`. GitHub reported Cloudflare Pages, `database` and `verify` as successful between 06:24Z and 06:27Z; this was read through the public API, without account access.

Read-only checks from this workstation at 2026-12-11T06:27Z, against the local Node 24 build of `373a451`:

- All 73 served public files matched by SHA-256. HTML pages were fetched by their extensionless route, and `_headers` was excluded.
- PWA cache `juvanga-public-a897d8d9244e78afd0e0` is live.

Not verified: provider deployment ID, real devices after deployment, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-123 and JUV-124 deployment evidence — 2026-12-11

This supersedes the `939f82f` artifact above. On 2026-12-11, at the owner's request, `feat/JUV-123-buttons-demo-phone` then `feat/JUV-124-theme-switch` were merged locally into `main` and pushed. `main` is now `bf204e2`, whose tree equals `4e3138c`. GitHub reported Cloudflare Pages, `database` and `verify` as successful between 13:33Z and 13:40Z; this was read through the public API, without account access. The CI `verify` job includes `test:e2e`, so `fonts.spec` passed there although it fails locally at 360 px ([VALIDATION-JUV-124](../delivery/VALIDATION-JUV-124.md#evidence)).

Read-only checks from this workstation at about 2026-12-11T13:42Z, against the local Node 24 build of `bf204e2`:

- All 74 served public files matched by SHA-256. HTML pages were fetched by their extensionless route, and `_headers` was excluded.
- PWA cache `juvanga-public-abc8d43fec6a815767eb` is live.

Not verified: provider deployment ID, real devices after deployment, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-125 to JUV-128 deployment evidence — 2026-12-13

This supersedes the `bf204e2` artifact above. On 2026-12-13, after the owner answered "Oui, fusionne et pousse vers main", `docs/JUV-125-copy-audit`, `feat/JUV-126-interface-copy`, `feat/JUV-127-course-v2` and `feat/JUV-128-remove-home-compare` were merged locally into `main` in that order and pushed. `main` is now `5e9c1a7`, whose tree equals `b6deeb5`, the branch tested in [VALIDATION-JUV-128](../delivery/VALIDATION-JUV-128.md#evidence). GitHub reported Cloudflare Pages, `database` and `verify` as successful between 10:02Z and 10:09Z; this was read through the public API, without account access.

Read-only checks from this workstation at about 2026-12-13T10:11Z, against the local Node 24 build of `5e9c1a7`:

- All 90 served public files matched by SHA-256. HTML pages were fetched by their extensionless route, and `_headers` was excluded.
- PWA cache `juvanga-public-85dfb9ca58fddf006275` is live.
- The live home page has the title « Utilisez l’IA au bureau, sans vous tromper. » and no before/after section. Lesson 3 answers with status 200 at its version 1 and version 2 addresses.

Not verified: provider deployment ID, real devices after deployment, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-121 deployment evidence — 2026-12-13

This supersedes the `5e9c1a7` artifact above. On 2026-12-13, after the owner answered "Ça marche, clôture JUV-121 puis fusionne et pousse vers main", `docs/JUV-128-deployment-evidence` then `feat/JUV-121-share-and-return` were merged locally into `main` and pushed. `main` is now `02b11af`, whose tree equals `40e0b6e`; its code equals `9156029`, the commit tested in [VALIDATION-JUV-121](../delivery/VALIDATION-JUV-121.md#evidence). GitHub reported Cloudflare Pages, `database` and `verify` as successful between 11:46Z and 11:53Z; this was read through the public API, without account access.

Read-only checks from this workstation at about 2026-12-13T11:55Z, against the local Node 24 build of `02b11af`:

- All 90 served public files matched by SHA-256. HTML pages were fetched by their extensionless route, and `_headers` was excluded.
- PWA cache `juvanga-public-899d81eccbb660b640b3` is live.
- The live privacy page includes the new section « Partage, rappel et attestation ».

Not verified: provider deployment ID, real devices after deployment, Web Share and installation on the live HTTPS site, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-122, JUV-130 and JUV-131 deployment evidence — 2026-12-13

This supersedes the `02b11af` artifact above. On 2026-12-13 the owner asked: "A la fin, fais les commit adequats, fusionne les branches dans main, puis pousse. Suprime en suite les branches secondaires inutiles."

- `docs/JUV-121-deployment-evidence`, `feat/JUV-122-rive-preparation`, `feat/JUV-122-living-learner`, `feat/JUV-130-sharing-fixes`, `feat/JUV-131-app-icons` and `docs/JUV-409-notifications-ticket` were merged locally into `main`, one merge commit each, and pushed as `01f5ff8` at about 15:45Z.
- On `01f5ff8`, GitHub reported Cloudflare Pages and `database` as successful, and `verify` as failed in `test:e2e`. CI's Chromium wrapped the recap title to three lines at 320 px ([cause and fix](../delivery/VALIDATION-JUV-122.md#ci-failure-after-the-merge--2026-12-13)). Pages deployed that commit in the meantime.
- `fix/JUV-122-recap-narrow-screens` was merged and pushed as `e5f186c` at about 16:17Z. GitHub reported Cloudflare Pages, `database` and `verify` as successful between 16:17Z and 16:25Z, read through the public API without account access.

Read-only checks from this workstation at about 2026-12-13T16:27Z, against the local Node 24 build of `e5f186c`:

- All 97 served public files matched by SHA-256. HTML pages were fetched by their extensionless route, and `_headers` was excluded.
- PWA cache `juvanga-public-f2afbec4e339733ec4a0` is live. The live manifest declares `any` and `maskable` icons at 192 and 512 px, and the home page links the ICO, the SVG favicon and the Apple touch icon.

This record's own merge changes no served file. Not verified: provider deployment ID, installed icons on real phones and computers, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-138 deployment evidence — 2026-12-24

This supersedes the earlier artifact. The owner asked: "fusionne et pousse vers main quand c'est prêt". `feat/JUV-138-weak-connection`, with the JUV-113 feedback records, was merged into `main` and pushed as `1639463`.

- GitHub reported Cloudflare Pages and `database` as successful, and `verify` as failed in `npm run verify` ([cause and fix](../delivery/VALIDATION-JUV-138.md#ci-failure-after-the-merge--2026-12-24)). The browser suite therefore did not run in CI for this commit.
- Read-only checks at about 2026-12-24T04:18Z: PWA cache `juvanga-public-78e1a7494b5308801a5f` is live, and the 85 files listed by the worker matched the tested build by SHA-256.
- Headless Chromium at 390 px kept 31 files after one visit to a lesson. With the network blocked, that lesson, the final exercise and the catalogue opened with status 200.

Not verified: a real phone, Safari and Firefox. Any later merge to `main` replaces this artifact.

## JUV-135, JUV-136 and JUV-138 deployment evidence — 2026-12-24

This supersedes the `e5f186c` artifact above. On 2026-12-21 the owner asked: "Enregistre, commite, puis fais le merge et push sur main".

- `feat/JUV-135-brighter-light-scheme` and `feat/JUV-136-visual-upgrade` were merged into `main`, one merge commit each, and pushed as `6785e69` on 2026-12-21. Cloudflare Pages deployed it and all 97 served public files matched its local build; `verify` failed in `test:e2e`.
- Three JUV-136 fixes followed, merged and pushed one by one as `808dddd`, `fc735a1` and `7cb137a` ([causes and fixes](../delivery/VALIDATION-JUV-136.md#ci-failure-after-the-merge--2026-12-21-to-2026-12-24)). Another session merged JUV-138 into `main` in between (`a7586a7`); `7cb137a` contains it.
- On `7cb137a`, GitHub reported Cloudflare Pages, `database` and `verify` as successful on 2026-12-24, read through the public API without account access.

Read-only check from this workstation at about 2026-12-24T05:00Z, against the local Node 24 build of `7cb137a`: all 97 served public files matched by SHA-256. HTML pages were fetched by their extensionless route, and `_headers` was excluded.

This record's own merge changes no served file. Not verified: provider deployment ID, real phones, Safari, screen readers and real testers. Any later merge to `main` replaces this artifact.

## JUV-137 and JUV-139 deployment evidence — 2026-12-24

This supersedes the `7cb137a` artifact above. The owner asked: "oui, fusionne et pousse vers main quand les tests sont réussis". `feat/JUV-137-home-challenge`, containing `feat/JUV-139-system-bars`, was merged into `main` and pushed as `1af160e`.

- On `1af160e`, GitHub reported Cloudflare Pages, `database` and `verify` as successful, read through the public API without account access.
- Read-only check at about 2026-12-24T06:43Z, against the local Node 24 build of `1af160e`: all 97 served public files matched by SHA-256, `_headers` excluded.

Not verified: the installed app's bars on a real phone, Safari, screen readers and newcomers. Any later merge to `main` replaces this artifact.

## JUV-143 and JUV-144 deployment evidence — 2026-12-24

This supersedes the `1af160e` artifact above. `feat/JUV-143-home-steps` was merged into `main` at the owner's request and pushed as `74fd91e`: Cloudflare Pages and `database` passed, `verify` failed in `test:e2e`. The owner then asked: "Commite, fusionne dans main et pousse quand les tests passent". `feat/JUV-144-exercise-cards`, which also repairs the browser tests ([causes](../delivery/VALIDATION-JUV-144.md#browser-tests-made-reliable)), was merged and pushed as `31291b0`.

- On `31291b0`, GitHub reported Cloudflare Pages, `database` and `verify` as successful, with 105 browser tests passed and none retried, read through the public API without account access.
- Read-only check at 2026-12-24T09:48Z, against the local Node 24 build of the same tree: all 97 served public files matched by SHA-256, `_headers` excluded.

Not verified: real phones, Safari, Firefox, screen readers and newcomers. Any later merge to `main` replaces this artifact.

## JUV-145 and JUV-146 deployment evidence — 2026-12-25

This supersedes the `31291b0` artifact above. `feat/JUV-146-phone-home`, which contains JUV-145, was pushed at the owner's request; GitHub passed `verify`, `database` and Cloudflare Pages on `3ff78ec`. It was merged into `main` through pull request 10, on GitHub, as `0633bb8`. Both commits hold the same tree.

- On `0633bb8`, GitHub passed `verify`, `database` and Cloudflare Pages.
- Read-only comparison with the local Node 24 build of the same tree: the 97 public files and the 48 films, readings and posters match by SHA-256, `_headers` excluded.
- On the live site, the eight films and eight readings start, jump to their middle and near their end, and have the right length, in Chrome (light films) and in the owner's Opera (open copies). Films started in 1 to 2.5 seconds, except the first ones of each run (4 to 12 seconds), measured while other checks used the connection; the two slowest in Chrome took 1.1 and 1.8 seconds when played alone.
- On the live site at 392 px, the welcome screen opened the challenge after five seconds, once, and stayed for a returning learner.

Not verified: the high films in play, a real phone on the live site, Safari, screen readers and newcomers. Any later merge to `main` replaces this artifact.

## Official-release entry checklist (not executed)

1. Complete JUV-111 and JUV-113; record the five real consenting tester sessions, resolved defects and named acceptance review. Select the actual accepted course and code versions. Do not use synthetic reader fixtures in a deployment.
2. Configure an owner-controlled Pages account/project and appoint the release/incident operator. Confirm the free plan, current build/file/transfer limits, availability of the proposed subdomain and no automatic paid upgrade. Record account ownership without credentials or personal account identifiers in public documentation.
3. Finalize the public privacy notice with actual hosting operator, processing locations, log retention, support/feedback operator and retention terms. Test the exact support URL with authorized nonsensitive content and verify receipt.
4. Select a clean accepted commit. Build with Node 24/npm 11, run full verify and relevant browser suites, then build the complete artifact using the verified HTTPS `SITE_URL`. Record commit, artifact checksum, course versions and generated PWA cache name. Keep `SITE_URL` unset for unready previews; the current artifact is intentionally noindex. Building must not deploy.
5. Create a compatible baseline preview deployment and a candidate preview. Archive their complete artifacts and provider deployment IDs before production promotion. Include `_headers`, static HTML, manifest, worker and all hashed assets; never upload only the Vite client bundle or add a wildcard SPA-to-home rewrite.

## Remote smoke (not executed)

Record actual URL, UTC time, browser/device, command/observation and result, without full logs or participant data. Check:

- HTTPS/certificate and the real home/catalogue/course/lesson/exercise deep links, direct reload, unknown route with actual HTTP 404 and useful recovery.
- Public canonical/robots/sitemap policy against the verified origin; noindex for progress, exercise, workshop, offline and missing pages. No draft/editorial or synthetic lesson payload in the artifact.
- Effective CSP, content types, nosniff, referrer policy, frame protection and permissions policy from the remote response. Confirm `/sw.js` and the manifest have the generated no-cache policy, root worker scope is correct and images/fonts remain same-origin. Source `_headers` alone is not remote evidence.
- Free anonymous course journey, keyboard/mobile behavior, actual help/support links and authorized receipt, consent/refusal/erasure and offline availability limits.
- Fresh browser and already controlled browser: installation, available public pages offline, uncached-address fallback and offered updates. Finish ephemeral exercise text before accepting a reload; preserve the exact consented reading position and report unavailable versions without substituting another lesson.

Save concise evidence references and outcomes in this record. HTTP errors, CSP failures, a private cache entry or a serious accessibility defect block release. A local build or preview is not a public production smoke result.

## Rollback drill (not executed)

Use two real compatible deployments, baseline A and accepted candidate B. If this is the first release, prepare A before promoting B; a missing previous version is not a successful rollback test. The rollback target must include a compatible public worker (or a separately reviewed retirement worker). Rolling the server back to an artifact without `/sw.js` can leave an installed worker serving the previous snapshot; it does not prove client rollback.

1. Publish B only after entry gates and remote preview smoke pass. Record B's deployment ID, URL, commit, artifact checksum, PWA cache name, operator and UTC timestamp.
2. Switch the provider's production deployment to A. Record the actual action and timestamp. Verify the expected A release using remote asset/worker identity and the full smoke subset, including direct lesson links and an unknown route.
3. In a browser already using B, trigger the normal update check, observe the offered older release, accept it deliberately after finishing an exercise, and verify A's active cache/content and preserved local consent/reading position. Record the behavior of another open tab. Waiting workers mean installed clients do not switch instantly with the server.
4. Restore the intended B deployment, rerun production smoke and the installed-client update, and record final active version/cache and results. Retain A's artifact and IDs for recovery. A failed rollback/restoration leaves this ticket incomplete; record the failure and repair/retest it.

Do not describe these steps as passed until performed on the actual provider and clients. No database or paid service exists in M0; this drill does not validate future database restoration. Published course/rubric immutability still applies to both artifacts.

## Completion record to fill after execution

Add the real release/rollback/restore timestamps, operator, deployment IDs and commits; verified quota source/date; production URL; support reception evidence; remote header and deep-link evidence; fresh/installed-client observations; defects/fixes/retests; limitations and the named release review. Mark JUV-114 done only after the actual rollback succeeds and the intended final version is verified.
