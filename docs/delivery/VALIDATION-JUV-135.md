# JUV-135 — Brighten the light scheme with the owner's chosen variant

Owner: Claude · Branch: `feat/JUV-135-brighter-light-scheme`, from `main` at `d89984e` · Date: 2026-12-19 · Status: `in_review` until the owner approves the result.

## Origin

Tester feedback R1 asked for more brightness and livelier colours. The owner compared variants and chose "Mode claire : B" and "Mode sombre : Actuel" ([DEC-37](../product/DECISIONS.md#dec-37-appearance-light-variant-b-dark-unchanged--2026-12-19)).

## Changes

- **Tokens.** Variant B was a comparison stylesheet. It is now a set of roles in `packages/design/tokens.css`; the dark blocks give each role its previous value ([palette](../design/BRAND.md#light-scheme--2026-12-19)).
- **Beyond the comparison.** It covered the home page, a lesson and an exercise. With a white page, blocks that were white or cream without a full border would have disappeared. They now use a light gold tone: notes, next-lesson card, quiz feedback, demo source and notes, phone diagram, illustration halo, read-only field and offline notice.
- **Two differences from the comparison.** Warning, tip and practice notes keep their own edge colours, which the comparison had painted orange. The label on the course-end panel stays light, because orange on night blue is hard to read.
- **Installed app.** The splash background in the manifest is white.
- **Unchanged:** logo, app icons, attestation image, copy and behaviour.

## Evidence

Run on 2026-12-19 with Node 24 and Chrome:

- `npm run verify`: passed, 144 unit tests. Every contrast pair passes in both schemes, including the new ones; the lowest new text ratio is 4.68:1 (action on highlight, minimum 4.5).
- Dark scheme, before and after: 38 full-page captures (19 pages at 360 and 1280 px) are pixel-identical. The captures show each page as loaded, not every open or answered state.
- Light scheme: Claude looked at captures of the home page at both widths, and of the course, lessons 1, 3 and 8, an exercise, progress, N1 offer, not-found and offline pages at 360 px.
- `npm run test:reader`: 33 passed.
- `npm run test:e2e`: 85 passed.

New browser tests check the light colours, that the dark ones are kept, and that ten public routes have no accessibility violation or sideways scroll at 360 and 1280 px.

## Owner review — 2026-12-19

The owner finds the application clear and airy, as the testers wanted, but too dull: it does not make people want to stay. The owner asked for a richer design with the same colours, proposed in [JUV-136](VALIDATION-JUV-136.md). JUV-135 stays `in_review` until the owner chooses.

On 2026-12-20 the owner adopted JUV-136, which builds on these changes ([DEC-38](../product/DECISIONS.md#dec-38-visual-design-the-juv-136-proposal-is-adopted--2026-12-20)). At the owner's request, both tickets were merged into `main` and pushed on 2026-12-21; they stay `in_review` until the live check on a real phone and a tester retest.

## Not verified

Physical phones, Safari, Firefox and Opera; screen brightness outdoors; testers' opinion of the new colours.
