# JUV-130 — Fixes from the JUV-121 audit

Owner: Claude · Branch: `feat/JUV-130-sharing-fixes`, stacked on `feat/JUV-122-living-learner` and the other unpushed branches below it · Date: 2026-12-13 · Status: `done` with owner approval (2026-12-14).

## Owner decisions

1. After Claude's audit of JUV-121, the owner asked: "Oui, corrige ces points de JUV-121".
2. For the Android reminder, the owner chose "Ajouter Google Agenda (Recommandé)" ([DEC-27](../product/DECISIONS.md#dec-27-google-calendar-option-for-the-lesson-reminder--2026-12-13)). The file choice keeps the label shown in that question, « Autre agenda (fichier) ».

## Findings and fixes

| # | Finding | Fix |
| --- | --- | --- |
| 1 | The reminder file carried the lesson address only in its `URL` property, which several calendars do not show. | The address also ends the event description. `URL` stays. |
| 2 | Google Calendar on Android may not open a downloaded `.ics` file ([facts](../SOURCES.md#juv-130-calendar-facts--2026-12-13)). | "Bloquer 15 min demain à …" opens two choices: « Google Agenda », Google Calendar's prefilled event page with UTC times, and « Autre agenda (fichier) ». The privacy page says what Google receives. |
| 3 | The "demain à …" time was computed once, when the page opened. On a page left open, the time went stale, and past midnight it named the wrong day. | The time refreshes every minute and when the page becomes visible again. |
| 4 | Safari on iPad presents itself as a Mac since iPadOS 13, so iPads got no install instructions. | A Mac user agent with more than one touch point counts as an iPad. |
| 5 | A long name without spaces ran off the attestation image. | Whole words are tried at every size first. Only then is the name cut between characters, with a 44 px size as the last resort. A 59-character name without spaces now fits on two lines. |
| 6 | Pressing "Créer l’image" with an empty name showed the error without moving focus. | Focus moves to the name field, whose description carries the error. |
| 7 | The card's rounded corners used `roundRect`, available from Safari 16: iPhones on iOS 15 or earlier could not create the image. | The corners are drawn with `arcTo`. |
| 8 | The reminder's event identifier used `crypto.randomUUID`, available from Safari 15.4. | Random bytes from `crypto.getRandomValues` stand in when it is missing. |
| 9 | When native sharing failed, the message asked to copy the page address by hand. | The message offers WhatsApp, with its link, at lesson end and for the attestation image. The status now stays in the page, so screen readers announce the failure. |

## Acceptance criteria

- [x] **Nothing leaves the device unless the learner chooses it:** the Google link is a plain link opened in a new tab; the privacy page names what Google receives. Unit tests check that the link carries only `action`, `text`, `dates` and `details`.
- [x] **A long name stays inside the image:** a browser test measures every drawn line of a 59-character name without spaces.
- [x] **No layout shift when the reminder opens; keyboard, dark scheme and 360 px width:** the two choices take the button's own width, under it. A local capture script opened and closed the reminder with Enter at 360 px (light and dark) and 1280 px, with no horizontal overflow.
- [x] **Owner review:** approved by the owner on 2026-12-14 (below).

## Evidence

All on 2026-12-13 with Node 24.

- `npm run verify`: passed, 138 unit tests (4 new, 1 updated); 197,091 bytes gzip initial JavaScript, 626 more than after the JUV-122 audit.
- `tests/browser/sharing.spec.ts`: 12 passed. Four tests are new (reminder clock, share failure, iPad invitation, attestation edge cases) and one is rewritten (reminder choices). `controls.spec.ts` now accepts the Google Calendar link with the same checks.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`: 82 passed in 11.9 min (78 before, 4 new).
- `PLAYWRIGHT_CHANNEL=chrome npm run test:reader`: 33 passed, then `npm run build` restored the public build (same cache name as in `verify`).
  - The first attempt never started: its test server did not answer within 60 s. The machine's load average was about 13 on 4 cores, mostly from a system file-integrity scan (`aide`).
  - The second attempt stopped when the session ended, after 15 tests had passed. The third attempt ran in full.
- Captures of the reminder, the long-name image and the failed share: a scratchpad script on a local preview, outside the repository.

## Owner approval — 2026-12-14

The owner wrote: "JUV-122, 130 et 131 ont ete relu et valides par moi seul." This is owner-reported review by the owner alone; no other person reviewed the ticket. The devices and browsers used for the review were not reported.

## Not verified

- Real phones: whether Google Calendar on Android opens the downloaded file, whether the prefilled link opens the Google Calendar app, and the iPhone install steps on a real iPad.
- Safari, iOS 15 and earlier, Firefox and screen readers. The two older-iOS fixes rest on MDN's compatibility data, not on a device.
