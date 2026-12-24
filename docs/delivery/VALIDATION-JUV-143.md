# JUV-143 — Home page in steps, title animation and realistic demo phones

Owner: Claude · Branch: `feat/JUV-143-home-steps`, from `main` at `88dfb18` · Date: 2026-12-24 · Status: `in_review`. Merged into `main` on 2026-12-24 at the owner's request. Owner request of 2026-12-24 ([DEC-41](../product/DECISIONS.md#dec-41-home-page-in-steps-no-line-under-the-title-realistic-demo-phones--2026-12-24)).

## Changes

| Before | After |
| --- | --- |
| One long home page with three sections | Three steps, « Essayer », « Voir », « Commencer », with « Suivant » and « Précédent » always in reach. Back returns to the previous step. |
| Gold line under the title | Removed. Four office papers settle around the title and are ticked off, in about two seconds. |
| Programme as a list in a card | Eight tiles with an icon each; a tile opens its lesson. |
| Course facts with ticks | The same facts with an icon each. |
| Demo phone: a wide rounded box | Real proportions, status bar, app bar, two-row message box, answer icons, and a keyboard while a request is typed. |
| Answers in a bubble; attached file as a small label | Answers as plain text, e-mails as cards, a PDF thumbnail, the source letter on paper. |
| Lesson 1 diagram in grey shapes | The same phone drawing with its seven markers. |

Every published demo uses the new phone. Published course content is unchanged. The phone has no vendor name or logo.

On phones the numbers 1, 2 and 3 show progress and are not controls: three more 44 px targets do not fit beside the two buttons.

## French copy to approve

- Introduction: « Un cours gratuit sur ChatGPT et Claude. » replaces « Des leçons gratuites pour écrire avec ChatGPT ou Claude, et repérer leurs erreurs. »
- Steps: « Étapes de la visite », « Essayer », « Voir », « Commencer », « Suivant », « Précédent », « Continuer », « Relire ».
- Demos: « Démo · écran reconstitué ». Drawn words: « Assistant IA », « E-mail », « espace ».
- Removed from the home page: « En action », « Pour commencer », and the sentence introducing the demo.

## Evidence

Run on 2026-12-24 with Node 24.22.3 and Playwright's bundled Chromium, on the final code. The two suites ran at the same time, the reader one in a copy of the repository on its own port.

- `npm run verify`: passed (155 unit tests).
- Main browser suite: 98 of 98, in four runs: home and public pages 16, other specs 75, `pwa.spec.ts` alone 6, the 200% zoom test alone 1. That zoom test exceeds its 60 s limit when other suites run beside it, as in JUV-137.
- Reader suite: 34 of 35. "automatic illustration … recovers from failure" counted three image requests instead of two. It had passed in the first full run, then passed six times out of six alone. Neither the image code nor that test changed here. Probable cause, not confirmed: the offline worker requested the same image while the machine was loaded.

Three failures of earlier runs led to changes: touch targets under 44 px in the step bar, fixed in the page; a test that expected « Gratuit » with a capital; a selector made ambiguous by the drawn app bar.

- Slow 4G measurement at 360 px, reduced motion: largest paint 1.5 s, layout shift 0.0008.
- Initial JavaScript: 204,492 bytes gzip, from 201,327; the limit is 256,000.
- Captures reviewed at 360 and 1280 px in both schemes, and without JavaScript.

New scenarios: next, previous, Back and the skip link; steps usable before the script arrives; title animation shorter than three seconds and absent with reduced motion; keyboard shown only while typing; no overlap and 44 px targets on every step.

## Known limits

- On a 360 × 800 px phone, the bottom of the demo phone sits behind the two bars; the conversation stays above them, and scrolling shows the rest.
- Without JavaScript the steps follow each other on one page, without « Suivant ».

## Not verified

- Real phones, Safari, Firefox and screen readers.
- Any newcomer.
- The new introduction: asked about it, the owner requested publication without a separate remark.
