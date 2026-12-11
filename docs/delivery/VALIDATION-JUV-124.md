# JUV-124 — Let learners choose an automatic, light or dark appearance

Owner: Claude. Branch: `feat/JUV-124-theme-switch`, from `feat/JUV-123-buttons-demo-phone` at `8189cb1`; it must be merged after JUV-123. Date: 2026-12-11.
Scope: the owner's answer of 2026-12-11, "Oui, ajoute le sélecteur « Automatique / Clair / Sombre » dans un petit ticket séparé, avec la décision et la mise à jour de la notice" ([DEC-20](../product/DECISIONS.md#dec-20-appearance-choice-stored-on-the-device--2026-12-11), [ADR-018](../architecture/decisions/018-appearance-choice.md)).

## What changed

- **Switch:** `ThemeSwitch` adds "Apparence" with "Automatique", "Clair" and "Sombre" at the end of the footer on every public page.
  - It is a native radio group, styled as the home before/after pill, with 44 px options.
  - It stays hidden in place until React runs.
- **Mechanism:**
  - `html[data-theme]` selects the scheme.
  - `/theme.js` re-applies a stored choice before the first paint.
  - `theme/theme.ts` stores, applies and syncs the choice across tabs.
  - The offline fallback page stays script-free ([ADR-013](../architecture/decisions/013-public-offline.md)) and follows the device.
- **Tokens:**
  - The dark values sit in two identical blocks, one for the explicit choice and one for the device.
  - `check:contrast` refuses to run if the blocks differ.
  - Night panels, image dimming, card shadow and the header lockup now come from tokens. `styles.css` has no dark media query left.
  - The header holds both lockups, and the tokens show one.
- **Notice:** the privacy page gains "Apparence choisie". The help page gains "Choisir une apparence claire ou sombre". The offline-copies section notes that clearing site data also removes the choice. A support test checks the new privacy sentence.
- **Docs:** DEC-20 and ADR-018 are new. These were updated:
  - BRAND.md (dated supersession of "no manual switch");
  - UX.md (storage rule);
  - SECURITY.md;
  - COMPONENTS.md;
  - the ADR index.

## Evidence

| Check | Result |
| --- | --- |
| `npm run verify` | Exit 0; 123/123 unit tests; 180,270 bytes gzip JS, including `theme.js` (179,012 on JUV-123); cache `juvanga-public-1abb80a987c64cef2de2` |
| `tests/theme.test.mjs` (5) | Pass. Covers stored values, refused storage, the boot script in a sandbox (valid, invalid and blocked storage) and the token drift check |
| `tests/browser/theme.spec.ts` (5) | Pass, with the production CSP added to every document. Covers both directions (light device at 360 px, dark device at 1280 px), axe, in-app navigation, reload with the application script blocked, offline page, Automatique, keyboard arrows, a second tab, refused storage and no JavaScript. The test proves the CSP is active: an inline script is refused |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`, first run | 54 passed, 2 failed (9.1 min); see below |
| Rerun of the affected specs: pwa, theme, support, visual-polish, controls | 23 passed (6.3 min) |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:reader` | 33 passed (1.8 min) |

The first full default run failed twice:
- **pwa.spec:** the offline page must contain no script (ADR-013), and the first version loaded `theme.js` there. It was removed from that page and the rerun passed.
- **fonts.spec at 360 px:** CLS 0.0309, over the 0.01 limit.
  - It is not caused by this ticket. The JUV-123 commit `8189cb1`, built separately in a temporary worktree, fails the same test with the same value today. That commit passed in the JUV-123 run earlier the same day.
  - The cause is the home title at 360 px: 2 lines with the Georgia-based fallback, 3 lines with Fraunces. Why it passed earlier is not known.
  - The fallback-font follow-up (Android and Linux) should cover it.
  - The full default suite was not rerun after the offline fix; only the affected specs were.

Owner review captures, at 360 and 1280 px: footer, home, lesson and the privacy section, in `/tmp/claude-1001/s/393224320986/scratchpad/juv124-captures/` (temporary).

## Owner review — icons instead of words (2026-12-11)

The owner preferred icons to the words "Automatique", "Clair" and "Sombre".
- Each option now shows a line icon, drawn without the gold accent: a half-filled circle, a sun and a moon.
- The word stays as the accessible name, in visually hidden text, and as the mouse tooltip. The legend "Apparence" stays visible.
- The help and privacy texts now describe the icons.
- Results:
  - Options measure 48 × 44 px at 360 and 1280 px.
  - `theme.spec` also checks the icon, the name and the tooltip of each option.
  - theme, support and controls specs: 13 passed (5.3 min). `verify`: exit 0, 123/123 unit tests, 180,478 bytes gzip JS.
- Captures 6 and 7 are in the same folder.

## Reproducible validation

```sh
npm run verify
PLAYWRIGHT_CHANNEL=chrome npx playwright test tests/browser/theme.spec.ts
PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
PLAYWRIGHT_CHANNEL=chrome npm run test:reader
npm run build   # test:reader leaves a fixture build behind
```

## Not verified

- Real phones and the owner's review of the switch and of the new notice and help wording.
- Safari, Firefox and screen readers. Chrome only.
- The first-visit cost of the extra blocking request on a slow mobile network.
- No legal review of the notice.

## Owner approval

On 2026-12-11 the owner answered the review question with "Fusionne et pousse vers main" (owner statement in the working session). It covers JUV-123 and JUV-124, merged in that order. The `fonts.spec` CLS failure at 360 px is not caused by either ticket; it is recorded in [VALIDATION-JUV-124](VALIDATION-JUV-124.md#evidence) and left to the fallback-font follow-up.
