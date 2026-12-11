# JUV-123 — Audit every control and keep demo phones at a fixed height

Owner: Claude. Branch: `feat/JUV-123-buttons-demo-phone`, from `main` at `939f82f`. Date: 2026-12-11.
Scope: three corrections the owner asked for on 2026-12-11, before JUV-121:

1. Audit every button.
2. Stop demo phones from growing vertically, on phones and computers.
3. Audit every demo phone and improve it where possible.

The JUV-120 deployment was checked first and recorded in the [release record](../operations/M0-RELEASE.md#juv-120-deployment-evidence--2026-12-11).

## Control audit

`tests/browser/controls.spec.ts` covers 26 public pages:

- home, catalogue, course page and offline page;
- the 8 lessons and their 8 exercises;
- "Ma reprise", help, privacy, feedback and the N1 offer;
- the not-found page.

| Check | Expected | Result |
| --- | --- | --- |
| Every visible button and disclosure (`summary`), clicked one at a time after a fresh load, at 360 px | The page or the URL changes | No dead control; more than 50 clicks, as the test requires |
| Button-like controls at 360 and 1280 px | At least 44 px high | Passed |
| Other targets | At least 24 × 24 px, except inline text links (WCAG 2.5.8 exception) | Passed |
| Every control | Inside the screen width | Passed |
| Internal links | HTTP 200 | Passed |
| `mailto:` links | Well-formed | Passed |
| External links | Only the reviewed JUV-111 notice link to Google's privacy policy | Passed after that link was allowlisted on purpose |
| axe rules `button-name`, `link-name`, `label`, `summary-name`, `nested-interactive`, `target-size`, `scrollable-region-focusable` | No violation | Passed |
| Checkbox (exercise 6) and quiz radio (lesson 3) | The choice stays checked | Passed; nothing is stored |
| "Vérifier de nouveau le stockage" on "Ma reprise" | A corrupt record stays reported as unreadable; once valid, retry shows resume enabled and the button disappears | Passed |

**Finding:** the audit found no broken control. Controls that appear only during a film (Pause, Reprendre, "Tout afficher", "Revoir la démo", "Voir la suite") are covered by the demo tests below.

## Demo phones

### Behavior now

Every lesson demo follows the owner-requested flow ([ADR-016 point 12](../architecture/decisions/016-living-lessons.md#decision)). The home demo is always shown and plays when in view, so it has no show or hide button, but it uses the same fixed phone.

1. **"Afficher la démo"** shows the phone with the complete conversation.
2. **"Voir la démo"** plays the film inside that phone. Its height does not change; text that no longer fits scrolls inside the screen, with a visible scrollbar.
3. **"Masquer la démo"** stays visible during the film. It hides the phone and stops the film.

### Improvements

- **Fixed sizes:**
  - The screen is `clamp(16rem, 60vh, 30rem)` high.
  - The composer has one fixed height: taller when the demo attaches files, so the attachment chip is never clipped.
  - The film, the complete transcript, reduced motion and the no-JavaScript page all share these sizes.
- **Rereading during a film:**
  - A reader who scrolls up is no longer pulled back to the bottom by the next frame.
  - A "Voir la suite" pill appears; it returns to the latest message and resumes following.
  - Pausing, scrolling and resuming keeps the reader's position.
- **Auto-pause:** the film pauses when the demo leaves the screen or the tab is hidden. It stays paused until the reader presses "Reprendre".
- **Scroll cues:** soft shadows at the top and bottom show there is more text. They disappear in print, where the whole conversation is printed.
- **Keyboard:** the screen is a focusable named region, so arrow keys and End scroll it.

### Audit of the 7 published demos

The course publishes seven demos, all in lessons. The home page reuses the lesson 6 demo (`demo-attach`) and was measured separately.

| Run | Viewport | Result |
| --- | --- | --- |
| Audit script, 8× speed | 360 and 1280 px | All 7 hidden at rest, shown by "Afficher", hidden by "Masquer". Phone height constant through each film: 560 px, or 602 px with attachments. No horizontal overflow. Reread position held, and "Voir la suite" worked wherever the film was still running |
| Real-speed captures, light and dark | 390 px | "Voir la suite" placement and contrast inspected |
| Reduced motion, real speed | 360 × 740 px | All 7 reach "Revoir la démo" with one screen height (444 px), a scrollable screen and no typing caret |
| Home demo autoplay, 8× speed | 360 and 1280 px, 800 px high | One phone height (602 px) from start to "Revoir la démo"; the screen scrolls and is focusable |

The first reduced-motion run reported one demo (`demo-check`) as unfinished after an impossible 1,597 s. That points to a clock jump on this machine. Rerun alone, it finished in 20 s at the same fixed height.

### Changed existing test

In `tests/reader-browser/living.spec.ts`, the test asserted that the "Afficher/Masquer" summary disappears during a film. It now expects "Masquer la démo" to stay visible. The previous behavior is exactly what the owner asked to change.

## Reproducible validation

All commands ran on Node 24 (nvm).

- **`npm run verify` passed** with 115 unit tests. Public gzipped JavaScript is 176,590 bytes, up from 176,220 (+370), against 256,000.
- **`PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` passed 47 scenarios.** Nine are new:
  - **`controls.spec.ts`:** the geometry, names and links checks at 360 and 1280 px; the click sweep; the choice and storage-retry test.
  - **`demo-phone.spec.ts`:** every demo keeps one phone height to the end of its film; at 360 and 1280 px, scrolling inside, rereading, "Voir la suite" and hiding; pause off-screen; the no-JavaScript transcript in the same fixed phone.
- **`PLAYWRIGHT_CHANNEL=chrome npm run test:reader` then passed 33 scenarios.** The first run failed only the assertion described above.
- **Screens inspected:** captures at 390 and 1280 px of each state (folded, shown, typing, rereading with "Voir la suite", finished, hidden). They are outside the repository.

## Not verified

- **Devices and browsers:**
  - physical phones;
  - Safari/iOS and Firefox;
  - screen readers;
  - Android overlay scrollbars, which may hide the inner scrollbar until the reader touches the screen. The scroll shadows remain.
- **Click sweep limits:** it checks that each control reacts, not that each reaction is the right one. The expected reactions are asserted by the feature specs (home, reader, practice, progress, demo).
- **Owner review on a phone:** pending.
