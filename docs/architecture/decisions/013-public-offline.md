# ADR-013 — Build-selected public offline snapshot

Date: 2026-11-07. Status: adopted for M0; installation changed by the [2026-12-24 amendment](#amendment--2026-12-24-juv-138). Owner: Codex (JUV-112).

## Context and decision

M0 consists of statically rendered public pages, published immutable course versions and optional reading progress. A service worker may retain only the public build, never future accounts or personal data.

The complete build generates a web manifest, a standalone no-script offline page, a worker with an exact URL allowlist and a content-derived release cache name. Core assets and generated public HTML (including published exercises and latest aliases) are installed atomically as a small M0 snapshot. Same-origin images referenced by published lessons/examples/solutions are optional and cached only after an explicit image request. Missing optional images retain reader fallback behavior. Workshop, progress documents, unknown/private routes, query strings, API requests, non-GET requests and cross-origin resources never enter the cache. Runtime public requests omit credentials; redirected, opaque, private/no-store or cookie/authorization-varying responses are rejected. Cache Storage is separate from consented reading storage and holds no user response.

Cache-first resources keep HTML and hashed assets from the same release. A failed installation leaves the active release intact. A new worker waits and offers an explicit reload, with an exercise-text warning; activation removes only old `juvanga-public-` caches and claims clients. The UI reloads only after acceptance and does not change localStorage. Existing tabs finish with already loaded code; their next navigation/reload uses the active release. A missing document with failed networking gets a standalone 503 offline explanation, never an invented lesson or home page. Local progress is a position, not a promise of offline availability.

## Alternatives

- No worker: simpler, but cannot satisfy the public offline requirement.
- Wildcard runtime or SPA caching: rejected because future private/account routes could leak or receive misleading successful home responses.
- Automatic skip-waiting/reload: rejected because it interrupts reading and discards ephemeral exercise text.
- Network-first HTML: rejected to avoid mixing a newer document with the active snapshot's assets.
- A new caching dependency: unnecessary for the small explicit build.

## Consequences and migration

Installation transfers the public M0 snapshot in addition to the first page. It remains small for the current empty publication inventory. Images stay on demand. The build enforces total JavaScript gzip ≤250 KiB (a conservative upper bound on initial JS) and initial home image bytes ≤300 KiB; its JSON report records actual sizes. Before the public catalogue grows, remeasure installation traffic and consider explicit per-course downloads with a cache budget and eviction UI. Browser eviction, denied storage and unsupported workers remain possible; there is no offline guarantee.

Reduced-motion CSS disables transitions/animations in addition to the existing Motion user preference. No essential motion or media autoplay is introduced. Before M1, review the allowlist and credential policy and ensure any personalized route is excluded; a server must never personalize a public cache path. A new worker release changes the cache identity when code, metadata, paths or asset bytes change. Hosting must serve `/sw.js` with no-cache and correct scope; remote headers and real-device installability remain release checks. Rolling back requires serving the earlier complete artifact, including its worker. Local storage schema migration remains governed by ADR-012, independently of cache replacement.

Validation: [JUV-112 evidence](../../delivery/VALIDATION-JUV-112.md); full verify (94 tests), all 25 default scenarios across full/focused runs and all 17 synthetic-reader scenarios passed. No deviation from the public M0 scope.

## Amendment — 2026-12-24 (JUV-138)

**Why.** A student on a very weak connection reloaded the page several times ([feedback R5](../../reviews/M0-ACCEPTANCE.md#feedback-reported-outside-sessions)). The installation described above had become 75 files and about 676 KiB, downloaded about 311 KiB that the page had just loaded, and discarded everything after a cut.

**Decision.** It replaces the atomic installation of the whole snapshot. The allowlist, the refusal of private responses, omitted credentials, the 503 page and the explicit update are unchanged.

1. **Small installation.** Only what every page needs is installed: scripts, styles, fonts, theme, the logos shown, the offline page, the home page and the catalogue. It starts after the page has loaded.
2. **Pages one at a time.** The active worker then keeps the course, its current version's lessons and exercises, and the support pages, from the page being read onwards. A page view or the return of the connection resumes with the missing files only.
3. **Kept once opened.** Older course versions, address aliases, install icons and course images are kept only when the reader opens them, including images shown before the worker took control of the page. No link of the site leads to an alias; version 1 remains fully readable online.
4. **Nothing sent twice.** Requests are conditional (`cache: 'no-cache'`), so the server confirms the browser's own copy instead of sending it again.
5. **One release per copy.** The build writes a SHA-256 prefix for each file. A file that does not match, for example because a newer release is already served, is not stored. This replaces atomicity as the guarantee against mixed releases.
6. **No loss at an update.** The previous copy stays until the new one is complete; at most one is kept. Without a connection, a page missing from the new copy opens from the previous one, with that release's own script and styles.

**Alternatives.** Keeping atomicity with fewer files still loses everything after a cut. Asking the reader to download a course explicitly remains an option when the catalogue grows, but adds a step nobody has asked for. Splitting course content out of the script would save about 16 KiB of 196, and lowering the priority of fonts gave no clear gain: neither was kept.

**Consequences.** Lessons become available offline gradually, so the update notice can appear before the new copy is complete. A host that rewrites HTML, such as Cloudflare's e-mail obfuscation, would make pages fail the check: they would be read online but never kept. Compare served files with the build when the custom domain is attached (JUV-114). A withdrawn page can remain readable offline until the new copy is complete. Devices that already hold the previous format need no migration: that copy is treated as the previous release.

Validation: [JUV-138 evidence](../../delivery/VALIDATION-JUV-138.md).
