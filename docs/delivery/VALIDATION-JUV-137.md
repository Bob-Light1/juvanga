# JUV-137 — Let a newcomer understand and act within two minutes

Owner: Claude · Branch: `feat/JUV-137-home-challenge`, from `main` at `a7586a7` · Date: 2026-12-24 · Status: `in_progress`. This record covers the first part, requested by the owner on 2026-12-24: the challenge on the first screen of the home page. It also holds the title and colours of the owner's review (DEC-39). Merged into `main` on 2026-12-24 at the owner's request, with JUV-139.

## Changes

| Before | After |
| --- | --- |
| The first phone screen showed four course steps; nothing to do but open the catalogue. | "Trouvez les deux erreurs de l'IA": four passages of an AI reply to touch, with an immediate explanation. |
| A one-question challenge several screens down. | Removed: the first screen replaces it. Its question stays in lesson 6. |
| Three buttons to reach lesson 1. | One: "Commencer le parcours" opens it. The catalogue stays in the menu and through the course card. |
| Introduction written for search engines too. | A shorter one says what the visitor learns to do; the search description is unchanged. |
| Quiz feedback doubled the quotation marks of some answers. | Quoted once. |

The facts, the AI reply, both errors and their explanations come from the demo of lesson 4 in published version 2 (`demo-check`). The two faithful passages are quotes of that reply, checked against the source by a unit test. No course content changed.

The challenge uses native checkboxes and CSS, so it works before the script arrives and without JavaScript. Ticking everything does not succeed. Nothing is stored or sent.

## Colours

Requested in the owner's review and chosen from three versions ([DEC-39](../product/DECISIONS.md#dec-39-shorter-home-title-one-minute-challenge-and-one-action-colour--2026-12-24)). Share of white and light grey on the first three phone screens of each public home page, 2026-12-24: Khan Academy 89%, Duolingo 87%, Brilliant 87%, edX 62%, OpenClassrooms 60%, Coursera 51%, Codecademy 7% (dark by design); Juvanga before 29%, chosen version 78%. Cookie notices and sale banners affect some figures. Udemy and DataCamp refuse automated visits.

## French copy

- Title, chosen by the owner on 2026-12-24: « Utilisez l'IA au bureau » (amends DEC-21 D3).
- Introduction: « Des leçons gratuites pour écrire avec ChatGPT ou Claude, et repérer leurs erreurs. »
- Challenge: « Défi d'une minute », « Trouvez les deux erreurs de l'IA. », « Touchez ce qui est faux ou inventé. », « L'IA écrit : »
- Faithful passage touched: « Non : « jeudi » figure bien dans vos informations. Touchez-le à nouveau pour le retirer. »
- End: « Bravo, vous avez trouvé les deux. L'IA écrit bien, mais elle peut se tromper avec assurance. La leçon 4 vous apprend à la vérifier et à la corriger. »

The owner likes the one-minute challenge on the first page (2026-12-24). Shown the page and its texts, the owner commented on the title and colours only, then asked for the merge; the texts below the title, and the four steps around the learner (JUV-115) leaving the home page, received no separate remark. « Pour le travail de bureau » is removed: the shorter title already says it.

## Evidence

Run on 2026-12-24 with Node 24.22.3 and Playwright's bundled Chromium, on the final code:

- `npm run verify`: passed, on the final colours.
- Main browser suite: 93 of 94 passed. The 200% zoom test exceeded its 60 s limit while three workers were running; alone, it then passed three times out of three, in 9 to 16 s.
- `npm run test:reader`: 33 passed.
- After merging `main` (`9f942be`) and JUV-139: `npm run verify` passed (155 unit tests), main browser suite 88 of 88, `pwa.spec.ts` alone 6 of 6, reader suite 33 of 33.

New scenarios: the challenge solved without JavaScript; from the keyboard; with everything ticked, which does not succeed; an answer given before the script arrives, then kept; its place in the first phone screen; quiz feedback quoted once.

An earlier run failed one mouse test on a lesson page. Cause: `pwa.spec.ts` ran at the same time and rewrote the built worker, so the update notice appeared there. The site is not at fault. `verify` first refused two ordinary spaces before French punctuation; they are now non-breaking.

At 360 × 800 px all four passages sit above the tab bar; at 360 × 640 px, closer to a phone browser with its own bars, the title and the instruction do. Captures of the main pages were reviewed in both schemes at 390 and 1280 px.

## Not verified

- Real phones, Safari, Firefox and screen readers.
- Any newcomer. The ticket needs three target people alone on their own phone; none has seen this version.

## Second part: leaving for the assistant and coming back

Feedback R3: a newcomer "could do nothing". The exercise page said « Faites l'exercice dans votre assistant » without naming it, saying that it is outside Juvanga, or how to return. All eight exercises of the published course happen in an assistant, so the interface can say it; the course is unchanged.

French copy, approved by the owner on 2026-12-24 ("je valide les textes"):

- Lesson page: « Lire ne suffit pas : faites l'exercice dans ChatGPT ou Claude, puis revenez ici comparer avec le corrigé. »
- Top of the exercise: « Cet exercice se fait dans ChatGPT ou Claude. Lisez les consignes, essayez là-bas, puis revenez ici comparer avec le corrigé. »
- After the instructions: « À vous : ouvrez ChatGPT ou Claude », « Un seul des deux suffit. Cette page reste ouverte pendant ce temps. », the buttons « Ouvrir ChatGPT » and « Ouvrir Claude », then « Pour revenir : rouvrez l'onglet Juvanga, ou l'application Juvanga si vous l'avez installée. »

The buttons open `chatgpt.com` and `claude.ai`, the official sites named by lesson 1, in a new tab without referrer. The draft stays on the page; a phone short of memory may still reload the tab and lose it, as the existing hint says.

Checks on 2026-12-24, Node 24: `npm run verify` passed (155 unit tests); reader suite 35 of 35, with two new scenarios (both links open beside Juvanga and keep the draft; the same information without JavaScript); `pwa.spec.ts` alone 6 of 6. The main browser suite passed 86 of 88: the two control inventories refused the new external addresses, as designed. The two approved addresses were added to that list, for exercise pages only, and `controls.spec.ts` then passed 6 of 6.

## Remaining in this ticket

- The unassisted retest by three newcomers.
- The rest of the warmer copy.
- Owner decisions, not started: a course version 3 whose first lesson shows a result before the 15-minute account creation; the consent question moved to the end of lesson 1 (changes DEC-19).
