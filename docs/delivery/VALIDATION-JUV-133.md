# JUV-133 — Make the course attestation easy to find and to earn

Owner: Claude · Branch: `feat/JUV-133-attestation-access`, from `main` at `2033cac` · Date: 2026-12-17 · Status: `in_review` until a tester retests. The owner approved the French copy on 2026-12-17.

## Origin

In the M0 sessions of 2026-12-16, all four testers were blocked at the attestation ([owner's summary](../reviews/M0-ACCEPTANCE.md#sessions-of-2026-12-16-owners-summary)). Claude [reproduced](../reviews/M0-ACCEPTANCE.md#attestation-block-reproduced--2026-12-17) the block: the attestation worked, but every reading path hid it. The owner then asked: "Oui, commit et ouvre le ticket", and "Oui, fusionne et commence JUV-133".

## Findings and changes

| # | Finding | Change |
| --- | --- | --- |
| 1 | At the end of lesson 8 the paid offer came first, and nothing mentioned the attestation. | `LessonAttestation` sits before the course-end panel. With every lesson read, it offers « Créer mon attestation », which marks the lesson read and opens the course page at `#attestation`; the form scrolls into view and takes focus. |
| 2 | On the course page the form was 1.1 screens down, with no sign of it on the first screen. | Once every lesson is read, « Parcours terminé. Créer mon attestation » sits under the course title, and the attestation moves above the progress panel. |
| 3 | « Encore N leçons » gave a count only. | The unread lessons are listed by title, each with its link, on the last lesson and on the course page. |
| 4 | Without consent nothing counted, and nothing said so where it mattered. | Where consent is missing, the last lesson and the course page offer « Enregistrer ma progression sur cet appareil ». Before any choice, the lesson prompt says that the attestation needs consent ([ADR-012 amendment](../architecture/decisions/012-local-progress.md#amendment--2026-12-17-juv-133)). Lessons read before consent still never count. |

## French copy for owner review

In `apps/web/src/i18n/fr.ts`:

- New, under the lesson prompt « Reprendre ici la prochaine fois ? »: « Avec votre accord, les leçons lues comptent pour l’attestation de parcours. »
- New link: « Créer mon attestation ».
- New, before that link at the top of the course page: « Parcours terminé. »
- Changed: « Encore N leçons à lire jusqu’au bout sur cet appareil pour créer votre attestation de parcours » now ends with « : » and the list of lessons, instead of a full stop.
- Reused unchanged: « Votre attestation de parcours », « Enregistrer ma progression sur cet appareil », and the existing condition and introduction sentences.

Owner review, 2026-12-17, after trying a local build: "C'est bon, les textes sont validés, commite et fusionne".

## Evidence

Run on 2026-12-17 with Node 24.22.3, in the `juvanga-JUV-113-feedback` worktree:

- `npm run typecheck` and `npm run lint` passed.
- `npm run verify` passed: documentation, course, contrast, 144 unit tests, lint, typecheck and build.
- `PLAYWRIGHT_CHANNEL=chrome npx playwright test tests/browser/sharing.spec.ts`: 13 passed, including the new JUV-133 scenario at 360 × 640 px (consent from the last lesson, unread lessons, the link to `#attestation`, focus, the pointer, axe with no violation, no horizontal scroll).
- `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`: 82 passed, 1 failed. The failure was `demo-phone.spec.ts` « a demo scrolls inside its phone… at 1280px »: the « Lancer la démo » button was not found. That test does not touch the attestation; rerun alone three times at both widths, it passed 6 of 6.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:reader`, run after the previous suite: 33 passed.

Claude also replayed the reproduction paths on the fixed build, in headless Chromium:

| Path | Before | After |
| --- | --- | --- |
| Consent, 8 lessons read, phone 390 px | No word of the attestation at the end of lesson 8; form 1.1 screens down | Ready message and « Créer mon attestation » before the paid offer; pointer on the first screen; the link brings the form to the top of the screen, focused |
| Consent, 8 lessons read, phone 360 × 640 px | Not measured | Pointer on the first screen; form 1.3 screens down, reached by the pointer |
| Consent declined or unanswered | Condition stated in grey, no way to act | Condition and the consent button, on the last lesson and on the course page |
| Lessons 5 to 7 skipped | « Encore 3 leçons » | « Encore 3 leçons … : » followed by the three titles as links |

## Not verified

- A retest with a tester, as the [acceptance report](../reviews/M0-ACCEPTANCE.md) requires for a blocking issue.
- Real phones, Safari, Opera and Firefox; screen readers.
- Nothing was deployed.
