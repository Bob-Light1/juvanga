# Handoff — 2026-12-24 — Claude

- Ticket(s), branch and commit if any: JUV-145 (`in_review`), branch `feat/JUV-145-course-media`, from `main` at `b9b68f2`. Not merged: a merge to `main` publishes, and the owner decides on that.
- Session objective: eight narrated films and eight audio readings for the free course, at the owner's request, without their intervention.
- Completed / evidence: [figures, checks, corrections and copy](../delivery/VALIDATION-JUV-145.md). After the owner's first viewing on the same day, five words and the presenter were [corrected](../delivery/VALIDATION-JUV-145.md#after-the-first-viewing) and the eight films made again. They then reported that nothing plays in Opera on their Linux computer: [one open copy of each file](../delivery/VALIDATION-JUV-145.md#opera-on-linux) was added for the browsers without H.264 and AAC. On 2026-12-25 they approved the words and the films, and asked for the same arms on the pages: [done](../delivery/VALIDATION-JUV-145.md#presenter-on-the-pages).
- Commands actually run and results: see the evidence.
- Not verified: whether the owner heard a whole reading; no test by Claude on a real phone, in Safari or with a screen reader; no learner.
- New decisions (ADR/DEC links): [ADR-019](../architecture/decisions/019-lesson-media.md), [DEC-42](../product/DECISIONS.md#dec-42-narrated-videos-and-audio-readings-for-the-free-course--2026-12-24).
- Blockers / owner / next action: the owner looks at the presenter on the pages, listens to at least two readings on a phone, starting with the moments listed in the evidence, then decides on publication.
- Files in progress and conflict risks: none known.
- Work files: voices, pictures, models, instruments and tools are in `~/juvanga-media` on the owner's computer, outside the repository. With them, changing one sentence costs one sentence; without them, the lesson is spoken again with [the studio](../../studio/README.md). The films of the first viewing are in the folder `before-corrections` (1.1 GB). The new ones were approved on 2026-12-25; delete it only when the owner says so.
- Trap: each new version of a film adds its full weight to the Git history. Approve words and pictures first, render once.
- Trap: the speech recogniser does not hear a last letter read aloud or a missing one. The studio now measures it; a person still has to listen.
- Trap: the first push carries 130 MB, some fifteen minutes on the owner's connection.
- Trap: the presenter is drawn twice, in `studio/engine/cast.js` for the films and in `apps/web/src/components/illustrations.tsx` for the pages. Change both.
- Trap: a browser may lack H.264 and AAC. Try a change of format in the owner's Opera; Playwright can start it without a window through `executablePath`.
- History: a first session stopped on a network error before the end; the [resume note](2026-12-24-course-media-resume.md) describes that moment. This handoff replaces one written ahead of the facts.
- Next task and first command: `npm run --silent task -- JUV-145`.
