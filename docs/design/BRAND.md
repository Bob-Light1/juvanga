# Juvanga brand guidelines — version 1

## Name and personality

Name: **Juvanga**. Tagline, translated: **Learn. Practise. Progress.** French launch tagline: “Apprendre. Pratiquer. Progresser.” Initial description, translated: “Practical training in artificial intelligence.” Warmth, mastery, clarity, trust. Do not present the coined name as a literal translation. Name origins and brand checks remain in the source documents.

## Selected logo

**Variant B: J monogram + sun**, examined alongside variants A, C and D. Decision ADR-003. B is compact, legible at small sizes, simple and usable beyond training. A explains learning but adds rays/pages; C depends on a long word; D is too vertical and detailed for the interface.

Symbol B is canonical; accompany it with the name in the header and at first contact. The supplied horizontal lockup combines symbol B and the vectorized Juvanga lettering already present in proposal A without creating a new symbol. Sources retained; provenance in `apps/web/public/brand/manifest.json`.

- `juvanga-symbol.svg`: circular symbol, minimum 24 px, 32 px recommended.
- `juvanga-lockup.svg`: symbol + name, minimum width 140 px.
- `juvanga-lockup-dark.svg`: sand lettering on night background; contrast preserved.
- App icons (JUV-131, [DEC-28](../product/DECISIONS.md#dec-28-rounded-and-maskable-app-icons--2026-12-13)), all drawn from symbol B without changing it. `npm run brand:icons` (with `PLAYWRIGHT_CHANNEL=chrome`) writes the SVG sources, rasterizes every PNG and the ICO, and refreshes the hashes in `brand/manifest.json`; `tests/brand-icons.test.mjs` checks sizes, opacity, margins and hashes.
  - `juvanga-app-icon.svg`, `icon-192.png`, `icon-512.png` ("any", computers and browsers): a night superellipse tile with a 6% margin and transparent corners; the symbol is 45% of the canvas high.
  - `juvanga-app-icon-maskable.svg`, `icon-maskable-192.png`, `icon-maskable-512.png` (Android): full-bleed night square; the symbol stays inside the safe zone, a centred circle whose radius is 40% of the width, so each launcher crops its own shape.
  - `juvanga-apple-touch-icon.svg`, `apple-touch-icon.png` (iPhone, iPad): opaque 180 px square; iOS rounds the corners.
  - `juvanga-favicon.svg` and `favicon.ico` (16, 32, 48 px): a rounded tile that fills the canvas; the 16 px image uses `juvanga-favicon-16.svg`, with a heavier stroke.
  - The symbol sits 2 units right of its box centre, so that the stem and the sun look centred.
- Clear space: at least one small-sun diameter around the artwork.
- Preserve proportions and colors; no stretching, added shadows, rotation, gradients or looping animation.
- At 16 px, use the supplied favicon and check legibility; do not shrink a full lockup.
- Accessibility: accessible name “Juvanga — home” (French UI: “Juvanga — accueil”) for a link; decorative image `alt=""` if the name is already announced nearby.

## Canonical palette

Do not combine earlier PDF palette variants. Technical source: `packages/design/tokens.css`; permitted pairs: `packages/design/contrast.json`.

| Token | Hex | Usage |
| --- | --- | --- |
| night | #14213D | Primary text, navigation, night panels |
| sand | #FFFFFF | Page background and text on night panels. The role kept its name when the light page became white (DEC-37) |
| brand-sand | #FBF3E4 | Brand cream: logo lettering, app icons, attestation image. Never an interface role |
| white | #FFFFFF | Form surfaces, text on dark semantic colors |
| highlight | #EAF0FE | The one coloured surface: covers, exercise call, « À retenir », active tab |
| tint, inset, stage | #F5F7FB | Neutral areas: demos, recap, tips, quiet areas inside a white card |
| gold | #F5B82E | The sun, the learner, progress and the line under the home title. Not a button, area or marker (DEC-39) |
| dawn | #E8590C | Brand colour kept in the palette; the interface no longer uses it (DEC-39) |
| action | #1D4ED8 | The only action colour: buttons with white text, links to act on, current step, focus outline |
| leaf | #1F7A5C | Right answers and success, with explicit text and icon |
| muted | #4B5563 | Secondary text on white/sand |
| border | #7A746A | Interactive borders on white/sand |
| danger | #B42318 | Error; helpful message associated with the field |
| warning | #854D0E | Warning, light background, never color alone |

Body text: contrast ≥4.5:1. Large text: ≥3:1. Meaningful control/focus: ≥3:1. Gold on sand and white on gold are prohibited for text. Buttons use the action colour. `npm run check:contrast` calculates ratios; do not estimate visually.

## Typography and composition

Fraunces for large headings (600/700), Inter for interface and reading (400/600). Local fonts and Latin subsets, `font-display: swap`, with SIL OFL licenses in `apps/web/public/fonts/`. JUV-105 adds two preloaded Latin WOFF2 files (84,876 bytes combined), metric-adjusted Arial/Georgia fallbacks (Liberation Sans or Arimo with Arial's adjustment, and Liberation Serif or Tinos with its own, where Arial or Georgia is missing; JUV-136, 2026-12-24), then system fallbacks when those faces are unavailable. Android phones have none of these and keep unadjusted fallbacks. See the font manifest for source URLs and SHA-256 hashes. Interface weights 400/600/700 and heading weights 600/700 are available.

Body 17–18 px, minimum 16 px for mobile fields; line height 1.55–1.65; reading width 65–72 characters. Fluid headings with `clamp`, no text in images. Spacing scale 4/8/12/16/24/32/48/64 px; corner radii 8/16/24 px; product target touch controls at least 44 × 44 px. Subtle shadows; white background in the light scheme, neutral areas and one action colour.

## Orientation visuals — 2026-11-26

The project owner selected these JUV-115 options from a proposal sheet: home illustration **A, the learning loop**; icon style **3, line + sun**; motion level **lively**. Rejected options: B (worksheet scene), C (path on night background); icon styles 1 (plain line) and 2 (night disc like the symbol).

- Learning loop (replaced on the home page by the challenge, JUV-137, 2026-12-24; the learner and her sun stay, in `HeroLearner.tsx`): four nodes clockwise from the top (useful task, clear criteria, practice, worked solution) around a gold sun, on a white arch replacing the large home symbol card. The drawing is decorative and textless; a visible ordered list carries the steps.
- Icons: `apps/web/src/components/icons.tsx`. 24 px grid, 2 px round stroke in `currentColor`, with a gold sun disc behind the top right. Always `aria-hidden` next to visible text; never the only carrier of meaning.
- All artwork is original to the project; no external asset or library. The symbol, palette and typography are unchanged.

After reviewing the screenshots the same day, the owner asked for the loop in the first phone screen, a drawn character and a better menu, then selected from a second sheet: **character A**, a learner holding her notebook in front of the sun at the loop centre (rejected: B, a learner with a phone; C, the same learner in brand colors only), and **menu 1**, a bottom tab bar on phones (rejected: a "Menu" button; pill tabs under the logo). The character adds two illustration-only tones, `--illustration-skin` and `--illustration-hair` in `packages/design/tokens.css`, never used for interface text or controls. On phones, the loop sits between the title and the introduction with a side legend. The menu labels are shortened to "Accueil", "Parcours" and "Ma reprise", and wide screens keep the links at the top right.

## Dark scheme and illustrated states — 2026-12-10

The owner approved the JUV-118 plan on 2026-12-10. It adds a dark scheme and reuses the learner drawing in more states.

- **Dark scheme:** it follows the device setting (`prefers-color-scheme`); there is no manual switch. The same roles keep their names with night and sand swapped: page `#0E1830`, raised surfaces `#1A2847`, text `#F4EBDB`, and lighter action, success, error, warning, muted and border tones. Gold is unchanged, and text on gold always uses `--color-on-gold` (night). Night panels (notice, practice call, course end) become raised surfaces with a gold top edge. Lesson screenshots are dimmed to 90% brightness. The header switches to the supplied `juvanga-lockup-dark.svg`. `npm run check:contrast` checks every pair in [contrast.json](../../packages/design/contrast.json) in both schemes.
- **Illustrated states:** the learner from the loop is now [a reusable drawing](../../apps/web/src/components/illustrations.tsx) with four poses: notebook (empty resume), search with a question mark (not-found, missing lesson, empty catalogue), offline with a crossed cloud (offline page) and celebrate with raised arms and sparkles (course end). The drawings are decorative, contain no text and keep the approved tones.
- Unchanged: the symbol, the light palette, the typefaces and the logo rules. The symbol is never animated.

## Appearance choice — 2026-12-11

[DEC-20](../product/DECISIONS.md#dec-20-appearance-choice-stored-on-the-device--2026-12-11) supersedes "there is no manual switch" above. Under "Apparence" at the foot of every public page, the learner picks "Automatique" (the default, which follows the device), "Clair" or "Sombre". The tokens and contrast pairs are unchanged; the choice only selects which of the two sets applies. The switch reuses the pill of the home before/after switch, with icons instead of words (owner review, same day): a half-filled circle, a line sun and a crescent moon, drawn without the gold sun accent so that the three stay distinct.

## Tone

One primary action per screen. Concrete verbs: “Resume the lesson”, “Submit my exercise”, “View my payment” (localized into French for launch). Explain the next step after an error. No false counters, fictional testimonials, autonomous-AI promises or misleading certificates.

## Light scheme — 2026-12-19 (colours superseded by DEC-39)

The owner chose variant B of the [comparison](../operations/OWNER-ACTIONS.md#6-choose-the-appearance-decided) for the light scheme and kept the dark scheme as it was ([DEC-37](../product/DECISIONS.md#dec-37-appearance-light-variant-b-dark-unchanged--2026-12-19), JUV-135). This replaces the cream page and night buttons of the light palette.

- **What differs between schemes is a role in `tokens.css`:** button, section label, marker, card edge, note edge, progress and active tab. The dark blocks give each role its JUV-118 value.
- **White on white:** cards with a full border stay white. Blocks without one use `tint`, and quiet areas inside a white card use `inset`.
- **Notes keep their meaning:** orange edge for « À retenir », brown for « Attention », gold for « Astuce », night for a practice note.
- **On night panels** the section label takes the panel's text colour, because orange is too dark there. JUV-136 uses gold instead, which is readable on night.

## Depth and light — 2026-12-19 (JUV-136, DEC-38; colours and light superseded by DEC-39)

Adopted by the owner on 2026-12-20 ([DEC-38](../product/DECISIONS.md#dec-38-visual-design-the-juv-136-proposal-is-adopted--2026-12-20)). The owner had found JUV-135 clear and airy but dull, and asked for a much richer design with the same colours. The palette values, the logo and the typefaces do not change. What changes is how much of the page each colour covers, and the relief.

- **Colours as areas, not outlines.** Full-width bands alternate white, light gold (`inset`) and night. A course cover is a full gold area with night text. Each band has one flat colour behind its text, so contrast stays measurable; light sits in a separate decorative layer.
- **The sun is the motif.** It rises behind the learner on the home page, on course covers, and behind the curved night horizon that ends every page. One thin gold line marks that horizon. The logo itself is never reused as decoration.
- **Relief instead of grey rules.** Cards have a hairline (`--hairline`) and a soft shadow tinted with night. There are three levels: `--shadow-sm`, `--shadow-md`, `--shadow-lg`. Grey outlines remain only on controls that need a visible edge.
- **Two new quiet surfaces,** both light tints of existing colours: `mint` `#E8F4EF` from leaf, for progress, right answers and tips; `blush` `#FFF0E7` from dawn, for warnings and wrong answers. A label or an icon always repeats the meaning.
- **Night areas** (`stage`) use gold for labels, focus and the main button.
- **Corners:** 32 px (`--radius-xl`) for large cards and covers, full pills for buttons and labels.
- **Dark scheme:** same colours as before, with the same new composition.
- **On paper:** browsers drop backgrounds, so night areas print as ink on white, buttons keep a white face, and the menu, footer and decorative light are left out. Scroll entrances never hide a block on paper.
- **Forced colours (high contrast):** the footer lockup keeps its night field, and the current tab and appearance choice take the system highlight.
- **Enlarged text (up to 200%):** the steps around the learner never meet, the home facts grow downwards, the course programme title keeps its words whole, and phone tab labels stop growing at 15 px so that "Ma progression" stays one word.
- **French typography:** a non-breaking space now precedes `: ; ? ! »` and follows `«` in the interface copy, so that a line never starts with a lone sign. The same space joins a number to its unit (`1 h 15`, `15 min`) and a lesson to its number. No word changed.

## One action colour — 2026-12-24 (JUV-137, DEC-39)

- **White page, flat neutral areas.** No gradient or light layer, no night or gold area, no curved horizon, no marker before labels and headings.
- **One action colour per scheme:** blue `#1D4ED8` with white text by day, `#93B4FF` with night text in the dark scheme.
- **Gold is the sun:** its drawings, the learner, reading progress and ~~the line under the home title~~ (removed by [DEC-41](../product/DECISIONS.md#dec-41-home-page-in-steps-no-line-under-the-title-realistic-demo-phones--2026-12-24)).
- **Green and red only say right and wrong;** the warning note keeps its light orange surface.
- **Labels** are plain muted text, not small orange capitals.
- **Dark scheme:** same composition. Neutral areas `#16233F`, cards `#1A2847`, page `#0E1830`.
- The learner's hairband and earrings take the action colour. The logo, app icons and attestation image do not change.
