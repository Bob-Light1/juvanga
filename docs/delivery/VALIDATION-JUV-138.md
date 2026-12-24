# JUV-138 — Keep the site usable on a very weak connection

Owner: Claude · Branch: `feat/JUV-138-weak-connection`, from `docs/JUV-113-entry-and-network-feedback` · Date: 2026-12-24, merged into `main` the same day at the owner's request · Status: `in_review` until a retest on a real Android phone with a weak connection.
Decision: [ADR-013 amendment](../architecture/decisions/013-public-offline.md#amendment--2026-12-24-juv-138).

## Findings and changes

| # | Finding, reproduced with the worker active | Change |
| --- | --- | --- |
| 1 | A cut during the offline download erased every file already received. | Received files stay; the next page view or the return of the connection asks only for the missing ones. |
| 2 | About 311 KiB (script, styles, fonts) were downloaded twice on a first visit. | Conditional requests: what the page has just loaded is not sent again. |
| 3 | 32 of the 75 files, about 207 KiB, were version 1 lessons and copies of version 2 under a second address, which no link opens. | They are kept only once opened. |
| 4 | The offline download started as soon as the script ran, in alphabetical order. | It starts after loading, from the page being read. |
| 5 | An update removed the previous offline copy at once. | The previous copy stays readable until the new one is complete. |

No French copy, course content or visual element changed.

## Measurements

`node scripts/measure-weak-network.mjs [dist] 60`: a local server shares one slow line between the page and the worker, with gzip and validators as on Cloudflare Pages. Headless Chromium, 390 × 844 px, empty browser. Before: `main` at `808dddd`. After: this branch.

| Measure | Connection | Before | After |
| --- | --- | --- | --- |
| Data for a first visit, offline copy included | 400 kbit/s, 400 ms | 989–993 KiB | 445 KiB |
| Data sent twice | 400 kbit/s, 400 ms | 311–315 KiB | 0 |
| Offline copy complete | 400 kbit/s, 400 ms | 47–48 s | 18 s |
| Offline copy complete | 100 kbit/s, 800 ms | Not finished at 60 s; no version 2 lesson kept | 46–47 s |
| Files kept after a cut 8 s after loading | 400 kbit/s, 400 ms | 0 | 25 |
| Reload after that cut | 400 kbit/s, 400 ms | 1.3 s, then 261 KiB | 0.2 s, then 28 KiB |
| Page fully loaded | 400 / 100 kbit/s | 7.2 s / 25.2 s | 6.8–6.9 s / 25.1–25.6 s |

The last line did not improve: at 100 kbit/s the script alone (196 KiB) takes most of the 25 s. Text appears long before, between 1.1 and 6.1 s, and varies too much between runs to compare. Splitting course content out of the script would save about 16 KiB, and giving fonts a lower priority showed no clear gain; neither was kept.

## Evidence

Run on 2026-12-24 with Node 24.22.3 and Playwright's bundled Chromium, in the worktree `../juvanga-juv-138`:

All results below are for the tree that includes `main` at `fc735a1`:

- `npm run verify`: passed, with 154 unit tests, documentation, course, contrast, lint, types and build.
- Main browser suite (91 tests, three groups of runs): every test passed. 79 passed in a complete run inside an isolated network, where Chromium reports being offline. The failures of that run came from the "Hors connexion" notice shown on every page; their files, with all the offline tests, then passed on the normal network (21 of 21).
- `npm run test:reader`: 33 passed on the normal network. In the isolated network, 2 progress tests failed for the same reason.

New scenarios: a cut during the offline download, then a reload offline and a resume without asking again for kept files; a lesson read while its script never arrives; a lesson opened offline right after an update; an enlarged image that never uses the network again. Seven unit tests cover the worker's new rules.

The first complete runs found two defects of this change, both fixed: an enlarged image was requested again once the worker took control early, and an image that had failed to load was requested once too often.

## CI failure after the merge — 2026-12-24

`verify` failed on `1639463` two seconds after it started, in the unit tests or the short checks before them; the log needs an account and was not read. Claude reproduced a cause: three of the new worker tests expected the installed files in a fixed order, although they now download in parallel. They failed in 10 of 120 local repetitions under load. The order means nothing to the reader, so the tests no longer depend on it: 0 failures in 400 repetitions. The published site is not affected.

Before this ticket, `verify` already failed later, in `test:e2e`, on `6785e69`, `808dddd` and `fc735a1`; another session handles that under JUV-136.

## Not verified

- A real Android phone on a weak connection, and the student's own case: these measurements do not prove what blocked them.
- Safari and Firefox; storage limits and eviction on real devices.
- Other browsers and devices on the live site; what was checked is in the [release record](../operations/M0-RELEASE.md#juv-138-deployment-evidence--2026-12-24).
