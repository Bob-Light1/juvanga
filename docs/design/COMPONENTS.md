# Accessible course components

JUV-104; [ADR-007](../architecture/decisions/007-accessible-components.md). Implementation: [ui.tsx](../../apps/web/src/components/ui.tsx). Interactive review: the current workshop, section 03 (`/workshop#components`). New French copy: [catalogue](../../apps/web/src/i18n/fr.ts).

## Contracts

| Component | Contract |
| --- | --- |
| `Button` | Native button, default `type="button"`; explicit `type="submit"` for forms. Primary/secondary variants. Busy state preserves focus, exposes `aria-busy`/`aria-disabled` and suppresses clicks, including keyboard activation. The caller supplies a loading label and guards form submission. Native `disabled` is reserved for unavailable actions, with a visible explanation nearby. |
| `ActionLink` | Native anchor with required `href`; use for navigation, not actions. JUV-106 adds opt-in `internal` React Router links, retaining native anchor behavior without JavaScript. Same action styles and minimum target size. |
| `TextField` | Visible `label`, stable generated or supplied ID, optional hint/error, composed `aria-describedby`, and `aria-invalid` on error. Native input props/ref pass through. Caller supplies required wording, validation and focus behavior. No placeholder-only labels. |
| `CourseCard` | Named article with heading, explicit badge/meta, description and one navigation action. JUV-106 adds an optional `internal` action flag. Current heading level is h3; place under an h2. Never nest interactive controls inside a clickable card. |
| `Alert` | Title and optional body; info/success/warning/error have explicit text and a decorative symbol. Status region for routine updates; assertive alert for errors. Keep a live region mounted before updating its text where possible. |
| `CourseNavigation` | Named navigation landmark and list of native links. Caller provides `current="page"` or `current="location"` as appropriate. Current location has bold text and a thicker border; links retain underlines. |
| `ContentState` | Named section, h4 title, description and optional recovery action. Use beneath h3. Routine states use a polite status; errors use an assertive alert. State text and recovery behavior belong to the caller. |
| `CourseSun` / `CourseProgress` | JUV-119 ([DEC-19](../product/DECISIONS.md#dec-19-consented-local-reading-history--2026-12-10)). A decorative sun with one ray per lesson, gold once read, always beside text: "N leçons lues sur M", the time left and the study days. Without consent, and in static HTML, the text gives the lesson count, or the lesson position at the end of a lesson, and the total time, in the same space. Rays follow the text colour, so the drawing works on sand, on night panels and in the dark scheme. Never a percentage, grade or streak. |
| `Demo` | ADR-016. A scripted conversation in a phone of fixed height (JUV-123): shown, playing or finished, text scrolls inside a keyboard-focusable screen. Controls (labels since JUV-126): "Lancer la démo (n s)", Pause/Reprendre (in lessons the button keeps the width of its longest label, so it stays under the pointer), "Tout afficher", "Revoir la démo", "Lire la démo en entier" / "Masquer le texte de la démo" (native `<details>`, available during a film and stopping it) and "Voir la suite" while the reader has scrolled up during a film. |
| `useImageZoom` / image viewer | JUV-123 (owner request, 2026-12-11). Under each shown course image, an "Agrandir l’image" link points to the image file, so without JavaScript the browser opens it and its own zoom applies. With JavaScript, the link or a click on the image opens a native modal `<dialog>` in full screen: the image is fitted first, then zoomed with "Zoomer", "Dézoomer", "Ajuster", + / − / 0 keys, pinch, double tap, wheel or double click, and moved by dragging or arrow keys. Focus starts on "Fermer"; "Fermer" or Escape closes it, and focus returns to the link. The page does not scroll behind it, and the viewer reuses the loaded file without a new request. Geometry lives in `lesson/image-view.ts`. |
| `ThemeSwitch` | JUV-124 ([DEC-20](../product/DECISIONS.md#dec-20-appearance-choice-stored-on-the-device--2026-12-11), [ADR-018](../architecture/decisions/018-appearance-choice.md)). A native radio group named "Apparence" at the end of the footer, styled as the home before/after pill. Each 48 × 44 px option shows an icon (owner review, 2026-12-11): a half-filled circle for "Automatique", a sun for "Clair", a moon for "Sombre". The word is the option's accessible name and its mouse tooltip. It changes the scheme at once, through `html[data-theme]`; `/theme.js` re-applies a stored choice before the first paint. It stays hidden in place until hydration, so pages without JavaScript show no dead control and follow the device. |
| Sharing and return | JUV-121, in `sharing/`. Rendered only after hydration, because they need the page origin or the clock. `LessonReturn` closes each lesson recap: "Partager" opens the native share sheet, or a WhatsApp link where Web Share is missing, and "Bloquer 15 min demain à …" downloads a 15-minute `.ics` event in Africa/Douala for the next lesson. `InstallInvite` appears after two lessons read with consent, when the browser offers installation or on iPhone and iPad; "Non merci" is remembered in the consented record. `CourseAttestation` appears on the course page once every lesson of that version is read: the typed name draws a 1080 × 1350 PNG on a canvas, which can be downloaded or shared, and is never stored. |
| Home sections | JUV-120. `HeroNext` holds the hero action and one fixed-height row: the course facts, or for a returning learner who opted in, the course sun with a continue link. `DemoSection` and `ChallengeSection` show excerpts referenced in `content/showcase.ts`; a missing excerpt hides its section. JUV-128 removed `CompareSection`, the before/after ([DEC-23](../product/DECISIONS.md#dec-23-home-beforeafter-section-removed--2026-12-13)). `Demo` takes `autoplay` on the home page only. |

## State inventory

| State | Display and action |
| --- | --- |
| Initial | Label/hint and explicit primary action. No validation error before an attempt. |
| Loading | Busy button plus a visible status. Reject repeat submits without moving focus. Standalone loading example keeps navigation available; no progress percentage is invented. |
| Empty | Explain that nothing is available and offer a relevant way back. |
| Success | Announce the local validation result; explicitly distinguish a filled field from demonstrated competence. |
| Error | Text explains the problem and recovery. Invalid fields have an associated error and a dashed border; an invalid submit focuses the first invalid field. Resource errors offer retry. |
| Access denied | Explain unavailability and offer a way back. A component is not server authorization; M0's free public course requires no account. |
| Network unavailable | Explain the condition honestly and offer retry. This workshop only simulates the message; caching/connectivity handling belongs to JUV-112. |
| Disabled | Native disabled button with dashed border and nearby text explaining why it is unavailable. |

## Layout and review

Use shared palette, spacing, radii and motion tokens. Input text is at least 16 px; actionable controls are at least 44 × 44 CSS px. Focus has a visible contrasting outline; error, current and disabled states include a cue beyond color. Cards stack on narrow viewports, labels wrap and no fixed content height clips enlarged text.

Keyboard review: skip to main, reach workshop navigation, activate the form link, submit an empty field, correct it, submit with Enter/Space, continue to the card and state selector, choose each state and activate recovery. Native select uses platform arrow-key behavior. No trap, timer-based focus movement, network request or local storage is involved. Navigation current state follows hash changes.

The demo's timer only simulates field validation. It is cleaned up on unmount and does not validate a learning outcome. The catalogue/publication and accepted lesson text remain unchanged. [Validation evidence and limits](../delivery/VALIDATION-JUV-104.md).
