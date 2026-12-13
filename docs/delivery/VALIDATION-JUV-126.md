# JUV-126 — Apply the copy audit to the interface

Owner: Claude. Branch: `feat/JUV-126-interface-copy`, from `docs/JUV-125-copy-audit` after its rebase on `main` at `bf204e2`. Date: 2026-12-11.
Scope: the owner's answer of 2026-12-11, "D1 oui, D2 oui, D3 oui, D4 oui, D5 oui, D6 maintenant. 2. Applique tous les autres constats de l'interface" ([DEC-21](../product/DECISIONS.md#dec-21-copy-audit-decisions--2026-12-11)), applied to the findings of the [copy audit](../reviews/COPY-AUDIT.md).

## What changed

- **Catalogue:** the French texts of the audit replace the old ones in `apps/web/src/i18n/fr.ts`. The dead keys `reader.eyebrow`, `progress.openCourse` and `progress.loading` are removed (S1, S2, I28).
- **Owner decisions:**
  - D1: "Ma progression" for the tab, the page title and the buttons.
  - D2: "L'IA au bureau" instead of "N1" on the offer page, the lesson bridges and the course end. The address stays `/offers/n1`.
  - D3 and D4: the new home title and eyebrow; the "Apprendre en faisant" section and its styles are removed.
  - D5: the "nothing is certified" warning stays on the exercise page and the help page only. The privacy page opens with "En bref".
- **Code changes:**
  - T2: from one hour up, durations round to the nearest quarter hour ("environ 2 h"). Without saved progress, the end of a lesson shows the time left after it, not the course total (I14).
  - T10: "Point essentiel" shows only when a rubric mixes essential and other criteria (lessons 6 and 7 today).
  - T12: the quiz score has real plural forms.
  - I11: on lesson pages, the save prompt reads "Reprendre ici la prochaine fois ?" with "Oui, sur cet appareil" and "Non merci", and shows no status line before a choice. The progress page keeps the full labels and its status.
  - I30: "Enregistrée le {date}, heure de Douala" in one sentence. I48: "page Confidentialité" is a link inside the offer sentence.
  - I41 and I42: the privacy summary, and a one-sentence retention rule on the feedback page.
  - C3 (interface part): an image description shown on request is for screen readers once the page runs. It stays visible without JavaScript and after a failed load. Captions still name the tool.
  - Lesson demos: the play button keeps the width of its longest label, so "Lancer la démo (21 s)" turning into "Pause" no longer leaves the pointer outside the button. The self-playing home demo keeps its natural width, so its controls stay on one line on phones.
- **Privacy notice (I40, I43):** the "Progression enregistrée, si vous le voulez" section now lists every stored value of [DEC-19](../product/DECISIONS.md#dec-19-consented-local-reading-history--2026-12-10): lessons read, study-day count and last study day. "UTC", "cache" and "synchronisation" are gone. Every former fact is kept. The wording awaits the owner's review; it has not been reviewed by a lawyer.
- **Small departures from the audit text:**
  - I49: the group-of-ten label says "(prix du groupe)", because that price is for the whole group ([OFFERS.md](../product/OFFERS.md)).
  - I7: the catalogue description avoids saying "gratuit" twice in one sentence.
  - The progress page description, the "unavailable storage" state and the save-failure message were rewritten in the same plain style, although the audit gave no text for them.

## Findings not applied

- **S9, the `/workshop` page:** the audit marks it as a technical change, not wording. Removing it from the public build changes routes, prerendering, the PWA inventory and two test files; it needs its own ticket.
- **I55, "Erreur 404":** the audit marks its removal as optional. It stays.
- **C1–C11:** course findings belong to version 2 (JUV-127).

## Evidence

Commands run on 2026-12-11 with Node 24 and Chrome:

- `npm run verify`: exit 0; 124 unit tests passed, one of them the JUV-127 version 2 test present in the same working tree; 179,908 bytes gzip of JavaScript (180,478 before); cache `juvanga-public-7044f0139df8077dea50`.
- `test:e2e`, first full run: 60 passed, 1 failed. On three lessons at 1280 px, "Lancer la démo" moved away from the pointer after one click. Fixed with the stable label width.
- `test:e2e`, second full run: 60 passed, 1 failed. The wider "Pause" button wrapped the self-playing home demo controls at 360 px (layout shift 0.018 against 0.01). Fixed by keeping the natural width on the home page.
- After both fixes: `home`, `demo-phone`, `copy` and `fonts` specs, 20 passed; the mouse-click scenario of `controls.spec`, 1 passed. The full default suite was not rerun after the second fix.
- `test:reader`: 33 passed after the practice and missing-lesson tests were updated to the new wording.
- `fonts.spec` at 360 px passed in both full runs. It had failed since the morning. The likely reason, not measured, is that the new home title wraps the same way with the fallback and the final font; the font-swap sensitivity itself is unchanged.
- New `tests/browser/copy.spec.ts` (5 scenarios): home eyebrow, title and removed section; course-page labels; the save prompt with no status before a choice; the time left in the recap; image descriptions hidden visually but kept for screen readers and without JavaScript; "Point essentiel" only on mixed rubrics; the offer page without "N1" and with its privacy link inside the sentence.

## Reproducible validation

```sh
npm run verify
PLAYWRIGHT_CHANNEL=chrome npx playwright test tests/browser/copy.spec.ts
PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
PLAYWRIGHT_CHANNEL=chrome npm run test:reader
npm run build   # test:reader leaves a fixture build behind
```

## Not verified

- The owner's review of the new wording, captures included, and of the privacy notice changes.
- Real phones, Safari, Firefox and screen readers. Chrome only.
- No legal review of the notice.

## Owner approval

On 2026-12-11 the owner asked: "Applique tous les autres constats de l'interface. Fusionne et pousse vers main." The owner then saw the new wording in the local phone preview of course version 2, which runs the same interface, and answered "la v2 me convient, publie-la" (owner statements in the working session). The owner made no separate comment on the interface or on the privacy notice. JUV-126 is merged with JUV-127.

