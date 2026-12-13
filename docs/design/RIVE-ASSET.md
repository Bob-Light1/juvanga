# Rive learner animation — asset brief (JUV-122)

> **Superseded on 2026-12-13.** Rive was dropped ([DEC-26](../product/DECISIONS.md#dec-26-rive-dropped-the-learner-is-animated-with-motion--2026-12-13)); this brief is kept as a record and is not to be sent.

For the project owner, or an animator the owner commissions. The file replaces the still learner in the home hero ([ADR-017](../architecture/decisions/017-rive-animation.md)). Until it exists, the site keeps the current SVG learner.

## Character and scene

- **Who:** the learner already drawn for Juvanga (JUV-115 character A, owner-selected on 2026-11-26): a young woman holding a notebook, in front of the Juvanga sun. Source drawing: `apps/web/src/components/illustrations.tsx` (`Learner`, pose `notebook`) and the home loop in `LearningLoop.tsx`.
- **Keep:** her proportions, hair, skin tone, clothes and notebook. A viewer must recognise the same person as on the rest of the site.
- **Never animate the Juvanga logo symbol** (the J with its sun dot), in a loop or otherwise. The large sun behind the learner may breathe gently; it is not the logo.

## Artboard

- One artboard, square, 320 × 320 units, transparent background. It is shown at about 236 px wide on phones and computers.
- Keep everything inside a 16-unit margin, so nothing is cut at small sizes.

## Palette

Use only these colours, taken from `packages/design/tokens.css` (light theme):

| Use | Colour |
| --- | --- |
| Outlines, hair details, dark clothes | night `#14213D`, hair `#2B1B14` |
| Skin | `#8D5A3B` |
| Background shapes, highlights | sand `#FBF3E4`, white `#FFFFFF` |
| Sun | gold `#F5B82E` |
| Notebook tick, success | leaf `#1F7A5C` |
| Rare accent | action `#C2410C` |

The site also has a dark theme with a night-blue background. Provide a boolean input `dark` that switches outlines and light shapes so the learner stays readable on `#0E1830`. Or keep a sand-coloured outline that reads on both backgrounds.

## State machine

Name it `Learner`. Inputs:

| Input | Type | Effect |
| --- | --- | --- |
| `wave` | trigger | A short wave or nod, under 1.2 s, then back to idle. The site fires it on pointer hover or touch. |
| `celebrate` | trigger | Arms raised once, under 1.6 s, then back to idle. The site fires it at most once, at the end of a lesson. |
| `dark` | boolean | Optional; see Palette. |

States:
- **Idle:** slow breathing and an occasional blink, looping. Movement stays small, under about 4 units, and slow, with a cycle of 3 s or more. No flashing.
- **Wave** and **celebrate:** each returns to idle on its own.

The first frame of idle must look like the still SVG learner. The page swaps the SVG for the animation without a visible jump.

## Limits

- **File size:** at most 60 KB for the `.riv` file.
- **No text, no audio, no raster images.** The site uses Rive's light runtime, which does not render Rive Text or play audio. Draw everything as vector shapes.
- **No external assets or fonts** referenced by the file.
- **No Rive splash screen.** Files exported from Rive's Free plan play a Rive splash screen ([plan facts](../SOURCES.md#juv-122-rive-plan-facts--2026-12-13)). Export from a paid plan, or have the animator do so.

## Delivery

- The `.riv` file and the editor source file, if separate.
- A short written licence or transfer from the author. It must allow Juvanga to modify, publish and use the animation commercially, without time limit. The owner records it as described in [OWNER-ACTIONS](../operations/OWNER-ACTIONS.md#5-supply-the-rive-learner-animation-juv-122).
- Name of the author and the Rive editor version used.
