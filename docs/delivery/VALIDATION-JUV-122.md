# JUV-122 — Rive learner animation: preparation

Owner: Claude · Branch: `feat/JUV-122-rive-preparation` (stacked on `docs/JUV-121-deployment-evidence`) · Date: 2026-12-13 · Status: blocked on the owner's animation file ([DEC-25](../product/DECISIONS.md#dec-25-rive-integration-waits-for-the-animation-file--2026-12-13)).

## Owner decision

Asked whether to add the Rive runtime and relax the CSP before the file exists, the owner chose "Préparer, intégrer à l'arrivée du fichier" on 2026-12-13.

## What changed

- [ADR-017](../architecture/decisions/017-rive-animation.md), proposed: alternatives, the future `'wasm-unsafe-eval'` CSP change, loading rules, budget, offline and rollback.
- [Asset brief](../design/RIVE-ASSET.md) for the owner or an animator, and [OWNER-ACTIONS section 5](../operations/OWNER-ACTIONS.md#5-supply-the-rive-learner-animation-juv-122).
- `scripts/pwa.mjs` reports initial and deferred JavaScript apart. The 250 KiB budget covers the scripts that prerendered pages load at first; QUALITY.md says so.
- SECURITY.md and MOTION.md note the plan. SECURITY.md now also lists the install-invitation refusal that JUV-121 added to local progress; that sentence had been missed.
- No runtime, CSP change or new file in the shipped site.

## Acceptance criteria

All four criteria depend on the integration and are not met yet. The budget split they need is in place.

## Evidence

All on 2026-12-13, Node 24, on the uncommitted working tree that became the JUV-122 commit.

- `npm run verify`: passed. 134 unit tests, including the two new `tests/pwa-budget.test.mjs` tests (initial/deferred split on a fixture build; budget failure). Report: 194,485 bytes gzip initial JS, 0 bytes gzip deferred JS (every current chunk is referenced by a prerendered page), 21,141 bytes initial images, 68 public resources, cache `juvanga-public-899d81eccbb660b640b3`.
- The built site matches the live JUV-121 site (`02b11af`) file by file: 90 files, same SHA-256, 0 differences. Only the build report changed.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`: 69 passed. Then `test:reader`: 33 passed. Then `npm run build` restored the public build.
- `npm run check:docs`: passed.

## Not verified

- Everything that needs the runtime or the `.riv` file: loading, fallback, CSP, offline, budget of the deferred runtime.
