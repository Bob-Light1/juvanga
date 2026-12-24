# JUV-144 — Exercises as cards, one instruction at a time

Owner: Claude · Branch: `feat/JUV-144-exercise-cards`, from `main` at `74fd91e` · Date: 2026-12-24 · Status: `in_review`. Merged into `main` on 2026-12-24 at the owner's request. Stage 1 of the [visual strategy](../design/VISUAL-STRATEGY.md), chosen by the owner on 2026-12-24 ([DEC-41](../product/DECISIONS.md#dec-41-home-page-in-steps-no-line-under-the-title-realistic-demo-phones--2026-12-24)). Design: [ADR-011 amendment](../architecture/decisions/011-practice.md#amendment--exercise-cards-juv-144-2026-12-24-dec-41).

## Changes

| Before | After |
| --- | --- |
| One long page with a numbered list | Seven cards: start, one per instruction, criteria, solution; « Suivant », « Précédent » and Back move by one card |
| Text to use, quoted inside a sentence | A message, a letter or a list of facts, with a button that copies exactly that text |
| The final exercise refers to a situation shown only in the lesson | The situation is on the card |
| Draft field far from the task | On the card where the learner writes; shown again beside the solution |
| « Continuer : leçon suivante » at the bottom | « Leçon suivante » in the bar of the last card |

Published words are unchanged: a unit test compares every instruction of versions 1 and 2 with its card. Answers are still never stored. On the anonymisation exercise, the card that sends the text to the assistant never offers the original.

## French copy to approve

- Navigation: « Étapes de l’exercice », « Départ », « Cocher », « Corrigé », « Étape ».
- Start card: « Comment faire », « Lisez », « Essayez », « Comparez ». The introduction keeps only « Cet exercice se fait dans ChatGPT ou Claude. »
- Card names: Créer, Régler, Envoyer, Ranger, Ouvrir, Observer, Classer, Écrire, Vérifier, Comparer, Tester, Corriger, Lire, Masquer, Joindre, Demander un avis, Choisir, Relire, À faire.
- Copy: « Copier le message », « Copier le document », « Copier les faits », « Copié. Collez-le dans votre assistant. », « La copie n’a pas fonctionné. Sélectionnez le texte pour le copier. »
- « Revoir le document », « Revoir les faits », « Votre brouillon », « Leçon suivante ».
- Shorter hint under the draft: « Rien n’est enregistré : ce texte s’efface si vous rechargez la page. »
- Removed: « Consignes ».

## Browser tests made reliable

The GitHub check `verify` failed on `74fd91e` during the main browser suite. Its log needs a signed-in account, so the failing test is not known by name. Three weak tests were found and fixed; no page code changed for them.

- **Home steps (JUV-143), the probable cause.** The test clicked « Suivant » twice without waiting for the step to change, 76 to 151 ms later on this computer. The second click then waited on a hidden step until the 60 s limit. Repeated 12 times here: 3 failures before the fix, none after it.
- **200% browser zoom.** Starting its second, complete browser once took 58 s on a loaded machine, against a 60 s limit for the whole test. The limit is now 150 s; the assertions are the same.
- **Automatic illustration (reader suite).** The third image request noted in JUV-143 comes from the offline worker, which copies the image in the background. The test now blocks the worker and counts only the page's requests.

`playwright.config.ts` now names a failed test in the public annotations of a GitHub run.

## Evidence

Run on 2026-12-24 with Node 24.22.3 and Playwright's bundled Chromium, on a loaded machine.

- `npm run verify`: passed (159 unit tests, 4 of them new).
- Main browser suite, complete, in one run with GitHub's settings: 105 tests, 104 at the first attempt; the zoom test needed its retry, before its limit was raised. The specs changed afterwards passed again, 28 of 28, without a retry.
- Reader suite: 35 of 35.
- After those runs, one style rule was added: an outline on the example message of the solution, which had the panel's colour in the dark scheme. `verify` and the exercise card tests passed again with it.
- Every card of the eight exercises, at 360 and 1280 px: axe WCAG AA without violation, no horizontal scroll, controls of 44 px or more.
- Initial JavaScript: about 206,600 bytes gzip, from 204,492; the limit is 256,000.
- Captures reviewed at 360 px in both schemes, and at 1280 px in the light one.

## Not verified

Real phones, Safari, Firefox, screen readers, and newcomers. The target of three newcomers alone on their phone remains open.
