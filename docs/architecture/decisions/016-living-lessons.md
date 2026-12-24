# ADR-016 — Living lessons: inline diagrams, quizzes and lesson rhythm

- Date: 2026-12-03
- Status: adopted for JUV-117 after the project owner's review of the N0 draft on 2026-12-03. This narrows the SVG exclusion of [ADR-010](010-lesson-reader.md) and replaces the diagram part of [ADR-015](015-light-illustrations.md). Both remain in force otherwise.
- Owner: Claude (JUV-117)

## Context and constraint

The owner tested lesson 1 of the N0 draft on a computer and a phone on 2026-12-03 and reported:

- "Illustration indisponible" messages;
- a monotonous course that can make the reader sleepy;
- a wish for motion-design explanations without making the platform heavier;
- an unclear sorting question in lesson 2.

The six N0 diagrams were HTML and SVG sources exported to WebP (ADR-015): about 35 KiB each, fetched lazily. When a page came from the offline cache and the network was gone, an image that had never been fetched failed. The probable cause of the owner's report is the draft preview server being stopped while the phone kept serving cached pages. That cause is consistent with the code but was not reproduced on the owner's devices.

ADR-010 excludes SVG from content because an SVG file or markup string can carry script.

## Decision

1. **Schema version 3.** Version 3 course documents may use the features below. Versions 1 and 2 reject them, so published documents keep their meaning.
2. **`diagram` block.** Fields: `id`, `title`, `figure`. The figure is one of four layouts, and every field is plain text:
   - `interface`: seven numbered markers with a label and a detail;
   - `cards`: one to four cards with a tone (`good`, `check` or `avoid`), a title and items;
   - `steps`: two to six steps, with an optional side branch after a step other than the last;
   - `checklist`: two to eight items.

   Shapes, icons and the generic assistant drawing are app code (`apps/web/src/lesson/Diagram.tsx`). Content carries no SVG, markup, style or URL. The words are real page text, so a diagram needs no alternative text, never fails to load and costs well under 1 KiB of compressed HTML.
3. **`quiz` block.** Fields: optional `question`, two to four `options`, and one to eight `items`, each with an `answer` index and an `explanation`. Choices give immediate feedback and are held in memory only: they are never stored, scored or sent. A details element lists every answer, so the quiz stays usable without JavaScript.
4. **Lesson rhythm.**
   - Lessons gain an optional `minutes`, shown as a badge next to "Étape n sur N".
   - Lessons gain an optional `hook`, the question the lesson answers, shown in the previous lesson's "À suivre" card.
   - Exercises gain optional `activity` blocks, for example a sorting quiz, shown between the instructions and the draft field. The reader projection keeps `minutes` and `hook` and still excludes exercises.
5. **Motion.**
   - Diagram parts enter in sequence once they scroll into view (`useEntrance`). A diagram already on screen at hydration stays at rest, so prerendered text never disappears.
   - Headings, notes and figures rise in subtly with a CSS scroll timeline, and a thin bar shows reading progress. Browsers without scroll timelines show static content.
   - Reduced-motion preferences remove all of it. Delays use classes because the public CSP forbids inline styles.
6. **Images.** Screenshots stay `request` images. A failed image retries by itself when the browser fires `online`, and its message now points to the connection.
7. **Guided play (owner's second pass, 2026-12-03). Superseded the same day by point 9:** the owner found that it only replayed text already on the page, like a slide. The owner still expected the motion-design explanations as videos. A diagram now shows a "Voir l’animation (n s)" button once JavaScript runs. Play spotlights one part at a time: a marker and its caption for `interface`, a card, a step or a checklist item. Each part stays for a reading time derived from its words, between 1.8 s and 5 s, and a segmented bar shows progress. Play starts only on request and can be stopped. Reduced motion keeps the spotlight but removes the movement. The interface layout now places the seven explanations under the drawing.
8. **Quiet status notices.** The connection and release notices are one line, with details behind "En savoir plus". A browser that cannot register the offline worker shows nothing, because no action is possible and online reading is unaffected. This narrows the reporting choice of JUV-112; [ADR-013](013-public-offline.md) is otherwise unchanged.
9. **`demo` block (owner's third pass, 2026-12-03).** A demo is a scripted conversation that the reader plays on request, like a short silent film. It shows what text alone cannot: a request being typed, a file attached, the assistant answering, an error highlighted in the answer and in the source at the same time, the correction, and a new conversation clearing the screen.
   - Steps: `source` (a document shown above the chat), `user` (optional `attachments`, optional `draft` for text that must not be sent), `assistant` (optional `second` for a second assistant), `note` and `new-chat`.
   - `marks` point at exact quotes in a message, with a tone and a note; a `sourceQuote` must appear in an earlier source. The schema rejects missing or overlapping quotes.
   - ~~At rest, without JavaScript and in print, the complete transcript is shown with every mark and note.~~ Superseded by point 11. Playing shows the conversation step by step inside its own scrolling screen, never the page; Pause, Resume and "Tout afficher" are always available. Reduced motion skips typing and streaming but keeps the order.
   - In the N0 draft, demos replace the textual examples of lessons 1 to 7 instead of repeating them, and the diagram guided play is removed.
10. **Return to the reading position (owner's third pass).** Links to the N1 page carry the page they came from; its back link is a real Back. Scroll positions are kept in memory per history entry, never stored, so Back and Forward return to the same place in a lesson.
11. **Folded demos (owner's fourth pass, 2026-12-04).** Long transcripts shown at rest made scrolling feel saturated and gave away the outcome. At rest a demo now shows only its title and two choices: "Voir la démo (n s)" plays it, and "Afficher la démo" unfolds the complete transcript. The fold is a native `<details>`, so without JavaScript the transcript is one tap away. Playing or "Tout afficher" opens it, and it stays open at the end. Print unfolds it where the browser supports `::details-content` (Chromium); other browsers print the title only.
12. **Fixed demo phone (owner request, 2026-12-11, JUV-123).** The phone no longer grows when the transcript is shown or when a film ends: its screen keeps one height (`clamp(16rem, 60vh, 30rem)`) and longer conversations scroll inside it, with a visible thin scrollbar and soft edge shadows while more text lies beyond.
    - The screen is keyboard-focusable.
    - The composer keeps a fixed height and shows the last two typed lines, with a reserved row in demos that attach a file.
    - While a film plays, the screen follows the newest line until the reader scrolls up. It then holds their position and offers "Voir la suite" to return to the end.
    - "Masquer la démo" stays available during a film; it hides the phone and stops the film.
    - A film pauses when its demo leaves the screen or the tab is hidden.
    - Print still shows the whole transcript.
13. **Realistic demo phone (owner request, 2026-12-24, JUV-143).** The phone gains a status bar, an app bar, a two-row message box, answer icons and a keyboard while a request is typed. E-mails appear as cards, and a source in a demo with an attachment looks like a letter. All of it is drawn by the app from the existing fields, so published documents and the schema are unchanged. The layout follows what the published ChatGPT and Claude captures have in common, without a vendor's name, logo or colours, and the label says « écran reconstitué ». Imitating one vendor's screen was rejected: a scripted answer would look like that vendor's real output.

## Alternatives and reasons for choosing

- **Keep WebP diagrams and precache them:** rejected. It is heavier on prepaid data, and the cache still misses whatever was never downloaded.
- **SVG files or SVG strings in content, with a sanitizer:** rejected. It reopens the risk that ADR-010 closed and needs a parser to stay correct.
- **One React component per diagram:** rejected. French text would live in code instead of the course document, and every new diagram would need a code change.
- **Video or Lottie animations:** rejected for M0. Video weighs megabytes on mobile data, and MOTION.md forbids autoplay. The owner accepted animated diagrams on 2026-12-03 after Claude said it could only produce silent animations, not a narrated motion-design video.

## Consequences

- Layout code now shapes the meaning of published diagrams. Changing a layout's rendering changes every course that uses it. Such changes need the same review as a reader change, and published content still never changes.
- The draft no longer needs `scripts/render-diagrams.mjs` or exported diagram files. The script stays available for future raster needs.
- Schema 3 must be reviewed before the first schema 3 course is published.

## Migration

Existing schema 1 and 2 documents are unchanged. The N0 draft moves to schema 3 before its first publication. No published version is rewritten.

## Verification

- **Unit:** acceptance of schema 3, rejection of every schema 3 feature in versions 1 and 2, answer bounds, unique quiz item IDs, markup and unknown-layout rejection, branch position, the eight-lesson N0 draft, and the reader projection keys.
- **Browser (synthetic reader):**
  - the step and minute badges, the compact progress text and inline diagram text at 360 px;
  - quiz feedback by mouse and keyboard, the up-next hook, axe and no storage or writes;
  - no-JavaScript rendering, entrance motion with and without reduced motion, and image retry on `online`;
  - the exercise activity and next-lesson link, and the N1 page.
