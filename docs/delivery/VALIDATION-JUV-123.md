# JUV-123 — Audit every control, keep demo phones at a fixed height and let learners zoom course images

Owner: Claude. Branch: `feat/JUV-123-buttons-demo-phone`, from `main` at `939f82f`. Date: 2026-12-11.
Scope: corrections the owner asked for on 2026-12-11, before JUV-121.

- First batch:
  1. Audit every button.
  2. Stop demo phones from growing vertically, on phones and computers.
  3. Audit every demo phone and improve it where possible.
- Second batch, after reviewing the first on a phone:
  1. Remove the sky-blue box that flashes behind a tapped control on phones, and check that computers show no such effect.
  2. Explain how a learner switches between the dark and light schemes (a question; no change was made).
  3. Let learners zoom in and out of every course image, on phones and computers.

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

## Second batch — tap feedback and image zoom

### Tap highlight

- **Cause:** Chrome on Android paints its default tap highlight, `rgba(51, 181, 229, 0.4)`, behind any tapped link, button, disclosure or label. A computed-style sweep found it on all 19 kinds of control on the 26 public pages.
- **Fix:** the highlight is transparent site-wide. Every control keeps its own pressed feedback, described in [MOTION.md](../design/MOTION.md). Control labels are no longer selectable.
- **Check:** the control audit now fails if any measured control, at 360 or 1280 px, has a tap highlight other than `rgba(0, 0, 0, 0)`. It passed.
- **Limit:** the flash itself cannot be captured by Playwright screenshots. Synthesized touches and tap gestures both produced clean images before the fix, so the evidence is the computed style, and the owner's phone remains the visual check.

### Computers

Chrome on a computer never paints the tap highlight for a mouse; a touch-screen laptop would, and the site-wide rule covers it. A new test double-clicks every visible button and disclosure on 7 pages at 1280 px:

- home, course page and "Ma reprise";
- lessons 1, 3 and 6;
- exercise 6.

It checks for focus rings, controls that move from under the pointer, and selected labels. Its first runs found three defects, all fixed:

| Control | Defect | Fix |
| --- | --- | --- |
| "Afficher la démo" | On wide screens it sat beside "Voir la démo" and jumped to the next row when opened. The second click then landed on the transcript and selected a word in blue | The transcript always starts its own row, as it already did on phones |
| "Afficher l’image" | The description above it disappeared when the image loaded, so the button jumped up. A second click could hit the image | The button comes first; the description sits where the image appears |
| "Enregistrer ma lecture sur cet appareil" | React reused the same element as "Effacer ma lecture", so a fast double click could save then erase | Each progress action has its own element |

No focus ring appeared after a mouse click.

### Dark and light schemes (question only)

The site follows the device setting (`prefers-color-scheme`, JUV-118). It has no switch of its own, so a learner changes the scheme in the phone or computer settings, or in the browser's own theme setting. A switch would store a new preference on the device, which is outside [DEC-19](../product/DECISIONS.md#dec-19-consented-local-reading-history--2026-12-10). That is an owner decision and was not made here.

### Image viewer

The course shows 8 screenshots in lesson 1 (up to 1,280 px wide). On a phone, a 1,100 px screenshot was drawn 300 px wide. The 7 diagrams are HTML text and already reflow. The [component entry](../design/COMPONENTS.md) describes the viewer's behavior.

`tests/browser/image-zoom.spec.ts` checks the viewer:

- **On a 360 px phone and a 1280 px screen:**
  - The viewer opens from "Agrandir l’image", is focused on "Fermer", and fits the image.
  - Every viewer button is at least 44 px high; on the phone the three zoom buttons share one row.
  - axe finds nothing in the dialog.
  - "Zoomer", "+", "−" and "Ajuster" set the expected sizes, and dragging moves the zoomed image.
  - On the phone, a pinch zooms in and a double tap reaches the natural size, then fits again. On the screen, the wheel zooms in and a double click reaches 2.5 times the fitted size.
  - Escape closes the viewer and returns focus to the link; the page has not scrolled.
  - No image request, console error or CSP violation.
- **With reduced motion:** a click on the image opens the viewer, which has no fade or zoom glide, and "Fermer" closes it.

`tests/image-view.test.mjs` covers the fit, zoom limits, centering, edges and the point that stays under the finger.

## Reproducible validation

All commands ran on Node 24 (nvm).

- **First batch, commit `596aadd`:**
  - `npm run verify` passed with 115 unit tests; public gzipped JavaScript was 176,590 bytes, up from 176,220.
  - `test:e2e` passed 47 scenarios, then `test:reader` passed 33. The first reader run failed only the assertion described above.
- **After the second batch:**
  - **`npm run verify` passed** with 118 unit tests (3 new in `tests/image-view.test.mjs`). Public gzipped JavaScript is 179,012 bytes (+2,422 for the viewer and fixes), against 256,000.
  - **`PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` passed 51 scenarios in 8.4 min.** Thirteen are new in this ticket:
    - **`controls.spec.ts`:** geometry, names, links and tap highlight at 360 and 1280 px; the click sweep; the desktop mouse check; the choice and storage-retry test.
    - **`demo-phone.spec.ts`:** every demo keeps one phone height to the end of its film; at 360 and 1280 px, scrolling inside, rereading, "Voir la suite" and hiding; pause off-screen; the no-JavaScript transcript in the same fixed phone.
    - **`image-zoom.spec.ts`:** the viewer at 360 and 1280 px, and with reduced motion.
  - **`PLAYWRIGHT_CHANNEL=chrome npm run test:reader` then passed 33 scenarios.**
- **Screens inspected:**
  - the demo phone at 390 and 1280 px in each state: folded, shown, typing, rereading with "Voir la suite", finished and hidden;
  - the viewer at 390 and 1280 px: the link under the image, fitted, zoomed and pinched.

  These captures are outside the repository.

## Not verified

- **Devices and browsers:**
  - physical phones;
  - Safari/iOS and Firefox;
  - screen readers;
  - Android overlay scrollbars, which may hide the inner scrollbar until the reader touches the screen. The scroll shadows remain.
- **Click sweep limits:** it checks that each control reacts, not that each reaction is the right one. The expected reactions are asserted by the feature specs (home, reader, practice, progress, demo).
- **Viewer:**
  - the Android back gesture;
  - real pinch and double-tap feel on a device; the tests use emulated touches;
  - Safari, whose touch behavior and `<dialog>` focus restoration differ.
- **Tap highlight:** the visual flash on a real phone, before and after.
- **Owner review on a phone:** pending.

## Owner approval

On 2026-12-11 the owner answered the review question with "Fusionne et pousse vers main" (owner statement in the working session). It covers JUV-123 and JUV-124, merged in that order. The `fonts.spec` CLS failure at 360 px is not caused by either ticket; it is recorded in [VALIDATION-JUV-124](VALIDATION-JUV-124.md#evidence) and left to the fallback-font follow-up.
