# JUV-121 — Help learners share their progress and come back

Owner: Claude · Branch: `feat/JUV-121-share-and-return` (stacked on `docs/JUV-128-deployment-evidence`) · Date: 2026-12-13 · Status: done with owner approval.

## What changed

- **Share** (`sharing/Sharing.tsx`, `share.ts`): at the end of each lesson, "Partager" opens the native share sheet with the course page address and a short text. Where Web Share is missing, a "Partager sur WhatsApp" link opens `wa.me` with the same text in a new tab. Juvanga sends nothing itself.
- **Reminder** (`calendar.ts`): when a lesson follows, "Bloquer 15 min demain à HH:MM" downloads a calendar file. It holds one 15-minute event, tomorrow at the same Douala time rounded up to the quarter hour, with a fixed `Africa/Douala` time zone block, escaped text, lines folded at 75 octets, the next lesson's address and no alarm.
- **Install invitation** (`install.ts`): `beforeinstallprompt` is captured from the first script run and only shown when the learner presses "Installer Juvanga". On iPhone and iPad, the card explains the Share menu instead. It appears after two lessons read with consent; "Non merci" is remembered in the consented record (schema 3, [ADR-012 amendment](../architecture/decisions/012-local-progress.md#amendment--2026-12-13-juv-121)).
- **Attestation** (`attestation.ts`): on the course page, once every lesson of that version is read with consent. The learner types a name; a 1080 × 1350 PNG is drawn on a canvas with the brand fonts, logo and a lit course sun. It can be downloaded, or shared as a file where the browser allows it. The image states « a lu les 8 leçons du parcours gratuit » and « Elle atteste la lecture du parcours, pas une compétence ». The name field has no form and `autocomplete="off"`.
- **Privacy copy:** the lesson prompt and the privacy page now list the install choice; a new privacy section explains sharing, the reminder file and the attestation.
- All controls render only after hydration; pages without JavaScript are unchanged.

## Owner decisions

- **Open Graph images:** moved to JUV-129. The plan used `@resvg/resvg-js` (a build-only dependency) and TTF copies of the site fonts. Installing a font conversion tool from npm was refused by the session's permission check. The owner then chose "Reporter au domaine officiel" ([DEC-24](../product/DECISIONS.md#dec-24-sharing-images-postponed-install-refusal-remembered--2026-12-13)). No build-only dependency was added, so the criterion on build-only dependencies has nothing to check here.
- **Install refusal:** the owner chose "Oui, comme prévu" (DEC-24), confirming the ADR-012 amendment.

## Evidence

Run on 2026-12-13 with Node 24 and the Chrome channel, one after the other:

- `npm run verify`: passed. 132 unit tests, including `tests/sharing.test.mjs` (calendar file, folding, WhatsApp address, text fitting, honest copy) and the schema 3 cases in `tests/progress.test.mjs`. 194,278 bytes gzip JS (budget 250,000), 68 public resources, cache `juvanga-public-f67e0d03b042b5784c44`.
- `npm run test:e2e`: 66 passed, 2 failed. Both failures were in `controls.spec.ts`: its list of allowed outside links did not include the new WhatsApp link. The test now accepts a `wa.me` link only when it carries the prepared text and this site's course address. A rerun of `controls.spec.ts`, `sharing.spec.ts` and `support.spec.ts` on the same build: 15 passed.
- `tests/browser/sharing.spec.ts` (7 scenarios) covers: no control without JavaScript; the WhatsApp link and native sharing; the `.ics` download at a fixed clock (`DTSTART;TZID=Africa/Douala:20261214T181500`); the install invitation's conditions, prompt and remembered refusal; the iPhone variant; and the attestation at 360 and 1280 px. The attestation checks cover the missing-name error, a 1080 × 1350 image and download, file sharing, axe and no horizontal overflow. The typed name was absent from local and session storage, cookies, the address, the Cache Storage entries and every request.
- `npm run test:reader`: 32 passed, 1 failed. A test looked for the lesson recap's status and now found three; it now targets the lesson-read status directly. Rerun: 33 passed. `npm run build` afterwards restored the public output.
- Claude looked at the generated attestation image and the course page at 360 px. Two fixes followed: the closing « » » no longer sits alone on a line, and the top band follows the card's rounded corners.

Final run on commit `9156029`, 2026-12-13, one after the other, all in one pass:

- `npm run verify`: passed. 132 unit tests, 194,485 bytes gzip JS (budget 250,000), 68 public resources, cache `juvanga-public-899d81eccbb660b640b3`.
- `npm run test:e2e`: 69 passed, including the reading flow through the eight lessons and the position line on the home page.
- `npm run test:reader`: 33 passed; `npm run build` afterwards restored the public output with the same cache name.

## Owner review — 2026-12-13

On the computer, in the LAN preview, the owner reported three things with screenshots: no install invitation, no attestation after reading the eight lessons, and lesson counts that looked wrong. The screenshots showed "2 leçons lues sur 8" at the end of lesson 5, with only bars 4 and 5 marked, and later, on the home page, "Continuer avec la leçon 8" with "0 leçon lue sur 8". The owner also wrote that they had used "Effacer ma progression".

- **Counts and attestation:** Claude's reading of the screenshots, not confirmed on the owner's browser: lessons 1 to 3 were read before consent, so they were not recorded (DEC-19), and erasing the progress removed the lessons read. A new browser scenario reads the eight lessons as a learner does, after consenting on lesson 1. Each lesson counts once its end is on screen, the course page then shows the attestation, and the home page offers "Relire le parcours".
- **Change:** before the attestation is available, the course page now says how it is earned. Without progress, it says that only lessons read after consent count. With progress, it says how many lessons are left.
- **Position instead of zero:** the owner then asked: "Oui, affiche « Leçon 8 sur 8 » dans ce cas". With consent, no lesson of that course read and a known position, the progress line now gives "Leçon N sur M" and the time left after that lesson, as without consent. This applies to the home resume row and to a lesson recap before its end is reached. The home browser test checks "Leçon 5 sur 8" for a version-1 record.
- **Install invitation:** the LAN preview is served over plain HTTP on a network address, which browsers do not treat as secure. They then offer no installation and no Web Share. This is a limit of the preview, not of the feature; on the same computer, `http://localhost:4180` is treated as secure.

## Owner approval

- **Installation:** on 2026-12-13 the owner sent a screenshot of an Ubuntu desktop. It shows a Chrome shortcut with the Juvanga icon, created from the preview at `http://localhost:4180`, and Ubuntu's "Untrusted Desktop File" message. That message is Ubuntu's rule for new shortcuts, not a Juvanga error. Claude explained "Allow Launching" and the Activities search.
- **Approval:** the owner then answered: "Ça marche, clôture JUV-121 puis fusionne et pousse vers main".

## Not verified

- Real phones: the Android share sheet, WhatsApp, opening the `.ics` file in a calendar app, the Android install dialog, and iPhone "Sur l'écran d'accueil". Installation was only seen in the owner's desktop Chrome on Ubuntu.
- Safari, Firefox and screen readers.
