# JUV-128 — Remove the before/after section from the home page

Owner: Claude · Branch: `feat/JUV-128-remove-home-compare` (stacked on JUV-127) · Date: 2026-12-13 · Status: done with owner approval.

## Request

On 2026-12-13 the owner sent a screenshot of the home section « Avant · après — La même demande, une meilleure réponse. » and asked to remove only that part ([DEC-23](../product/DECISIONS.md#dec-23-home-beforeafter-section-removed--2026-12-13)).

## What changed

- `Home` no longer renders `CompareSection`; the component, its `Exchange` helper, the `compare*` copy keys, the `.home-compare` and `.compare-*` styles, `showcase.compare` and `comparison()` are removed.
- The appearance switch keeps the pill styles it shared with the removed switch, now under `.theme-options` only.
- `Marked` and `Notes` are private to `lesson/Demo.tsx` again; the home page was their only other user.
- Lesson 3, its demo `demo-vague-clear` and every file under `content/` are unchanged.
- Tests: the static home test checks the section headings in order (demo, challenge, course card) and that no before/after text remains; the compare checks are removed from the reduced-motion and accessibility tests; the unit test for `comparison()` is removed.
- Docs: DEC-23, COMPONENTS.md and MOTION.md.

## Owner approval

On 2026-12-13, after Claude restarted the phone preview with this build and asked whether to merge, the owner answered: "Oui, fusionne et pousse vers main". The owner did not describe what was checked in the preview; this record rests on that statement.

## Evidence

Run on 2026-12-13 with Node 24 and the Chrome channel, one after the other:

- `npm run verify`: passed. 124 unit tests (the removed `comparison()` test accounts for the drop from 125), 189,765 bytes gzip JS, 68 public resources, 22 prerendered pages, cache `juvanga-public-85dfb9ca58fddf006275`.
- `npm run test:e2e`: 61 passed, including the home, PWA and lesson 3 demo scenarios.
- `npm run test:reader`: 33 passed; `npm run build` afterwards restored the public output.
- The built `index.html` contains « Une réponse que vous pouvez vérifier » and no « Avant · après », « meilleure réponse » or `home-compare`.
- `git diff` shows no change under `content/`.
- Two earlier runs are not evidence: the first stopped at lint on an unused constant, the second at `check:docs` on the link to this file. In both, `test:e2e` served an older build. The second also failed the lesson 3 demo test at 1280 px; that failure did not recur on the current build.

## Not verified

- What the owner looked at in the phone preview.
- Real phones, Safari, Firefox and screen readers.
