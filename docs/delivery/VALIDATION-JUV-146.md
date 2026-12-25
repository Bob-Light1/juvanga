# JUV-146 — Phone home page: a welcome screen, then the challenge alone

Owner: Claude · Branch: `feat/JUV-146-phone-home`, from `feat/JUV-145-course-media` at `2955412` · Date: 2026-12-25 · Status: `in_review`. Seen and approved for publication by the owner on 2026-12-25. Owner request ([DEC-43](../product/DECISIONS.md#dec-43-the-phone-home-page-opens-on-a-welcome-screen--2026-12-25)).

## Changes

| Phone, before | Phone, after |
| --- | --- |
| Title, papers, presenter and challenge packed in one screen | **Welcome:** the presenter at her desk with the four papers, the title, one sentence, the course in four facts, one wide button |
| — | It opens the challenge after five seconds; the ring around the arrow shows the time left |
| Challenge in a card inside the page, small presenter in its corner | **Challenge:** alone on its screen, without the outer card; the presenter stands on « Vos informations », and the AI's reply is a message of its own |
| « Trouvez les deux erreurs de l’IA. » | « L’IA s’est trompée deux fois. Trouvez où ! », and two marks that fill up as the errors are found |
| « Commencer le parcours » under the challenge | Removed from the welcome, which has one button. It stays on the last step. A returning learner finds « Continuer avec la leçon N » beside « Suivant » |

Computers keep their single screen; only the title of the challenge and the two marks are new there. Without JavaScript the welcome and the challenge follow each other, with « Commencer le parcours ». Course content is unchanged and nothing new is stored.

« Précédent » goes from the challenge back to the welcome, which then stays.

## Found and corrected on the way

- The transparent title area covered the presenter on the challenge screen, so a touch no longer made her wave.
- « Suivant » moved when a returning learner was recognised (layout shift 0.03); it is now 0.
- A test left the first screen before the second one was drawn.

## Evidence

Run on 2026-12-25 with Node 24.22.3 on the owner's computer, on the final code.

- `npm run verify`: passed, 168 unit tests; initial JavaScript 218,977 bytes gzip, limit 256,000.
- Main browser suite: 128 of 128, in four parts, two at a time. Reader suite: 35 of 35.
- The welcome screen, the steps and the returning learner's row, nine tests: 9 of 9 in Chrome and in the owner's Opera.
- New tests: opening after five seconds, once; staying with a touch, a key, reduced motion, a computer or a returning learner; title and button visible at 320 × 568, 360 × 640, 360 × 800 and 412 × 915; accessibility of both screens.
- Captures looked at: both screens at 320, 360, 392 and 600 px, in light or dark; one answer found; a returning learner; the computer page at 1280 px.

## Not verified

- A real phone, Safari and screen readers. A screen reader's own gestures may not stop the five seconds; the title of the challenge is then announced and « Précédent » goes back.
- Any newcomer: whether one more screen before the challenge helps them. Two target users had failed at the entry before ([R2, R3](../reviews/M0-ACCEPTANCE.md#feedback-reported-outside-sessions)); this is worth watching.
