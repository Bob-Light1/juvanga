# Resume note — 2026-12-24 — JUV-145, films and readings of the free course

**Continued the same day.** Steps 1 to 7 are done; results are in [the validation record](../delivery/VALIDATION-JUV-145.md) and [the handoff](2026-12-24-course-media.md). The owner's listening and decision remain. The rest of this note describes the state it found.

Written by another Claude session at the owner's request, from the stopped session's transcript and a read-only check of the files at about 13:45 UTC. The earlier session (« Vidéos et sons automatisés du cours ») stopped on a network error: each request carried 28 images, about 15 MB, more than the connection could send. This note takes precedence over [the handoff it had prepared](2026-12-24-course-media.md), which was written ahead of the facts: it says `in_review` and cites a validation record that does not exist yet.

## The owner's request

> "J'aimerais que tu produises toute les videos et les sons de ce cours, sans mon intervention. […] Tu peux augmenter les limites de poids de videos […]. Le plus important c'est de faire faire le cours soit plus digeste et visuel et agreablement mouvemente."

Course: `premiers-pas-ia` v2, published and immutable. No commit, merge or push has been asked for. A merge to `main` publishes.

## State found

Branch `feat/JUV-145-course-media`, in the main folder `juvanga`, at `b9b68f2`, the same commit as `main`. **Nothing is committed**: 21 tracked files changed, plus new files (`studio/`, the player, the media, ADR-019, tests).

| Item | State |
| --- | --- |
| Voices, sound mix, pictures, two film versions and poster | done for lessons 1 to 8 (65 to 101 s each) |
| Full readings spoken (`reading.wav`) | done for lessons 1 to 8 (2 min 09 to 6 min 48) |
| Readings encoded and lesson listed for the site | **only lessons 2 and 8**; 1, 3, 4, 5, 6 and 7 remain |
| Player in the lesson page, CSP, cache rule, French copy | written; seen on phone and desktop sizes with sample files |
| Browser tests of the player | written; a first run on sample files had a failure and was put off until the real files exist |
| `node --test tests/lesson-media.test.mjs` | 5 pass, 4 fail; the missing lessons explain at least the first two |
| `docs/delivery/VALIDATION-JUV-145.md`, STATUS | not written; ADR-019 and the handoff link to the first, so `check:docs` must fail until it exists |

No voice, drawing or encoding job is running.

## Work files at risk

Voices, frames, models and tools are in `/tmp/claude-1001/s/483822010147/scratchpad` (4.4 GB). **A restart of the computer can erase them.** The six missing readings exist only there. Finish step 1 before any restart.

## Next steps

1. Encode the six readings and list the lessons. The script keeps what exists, so no film is drawn or encoded again:

   ```bash
   cd ~/Projects/juvanga
   export PATH=$HOME/.nvm/versions/node/v24.22.3/bin:$PATH
   S=/tmp/claude-1001/s/483822010147/scratchpad
   FFMPEG=$S/venv-onnx/lib/python3.12/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2 nice node studio/publish.mjs $S/work 1,3,4,5,6,7
   node --test tests/lesson-media.test.mjs
   ```

2. Copy `$S/work`, `$S/models` and the instrument bank `$S/dl/sf2` to a lasting place, as [the studio guide](../../studio/README.md) describes with `~/juvanga-media`.
3. Check the doubtful sentences below, and correct them if the voice is wrong.
4. Run `tests/browser/lesson-media.spec.ts` on the real files; look at the player at 360 px and on a desktop, in both schemes.
5. Write the validation record and the STATUS entry; correct the first handoff.
6. Run `npm run verify`, then `test:e2e`, then `test:reader`, never at the same time.
7. Check whether `main` moved. Look inside `~/.cache/supertonic3` before removing it; the first session created it.
8. Report to the owner in French, then ask whether to commit, merge and so publish.

## Sentences to check

The recogniser compared what it heard with the text. Most differences are only spelling (« email », « ChatGPT »). These deserve an ear or a second take:

- **Reading 5, the request with « matricule zéro zéro zéro, zéro zéro zéro »:** the recogniser wrote an endless row of zeros. It may be the recogniser looping or a fault in the voice; compare the length of the take with its text.
- Reading 5: « nom entre crochets » heard as « nos mâtre-crochets ».
- Reading 1: « Pour ce cours » heard as « Pour secours »; « Champ de saisie » as « chants de saisies ».
- Reading 7: « Ses désaccords » heard as « C'est des accords ».
- Film 1: « claude point a i » heard as « clod.i ».

The full list is in `$S/work/reading-report.json` and `voice-report.json`.

## Decisions to keep

- Local open voices (Supertonic 3), original music, no online account. The film, the reading and the page say that the voice is synthetic: the licence requires it.
- Nothing plays or downloads before a press; the weight is shown first; the light film is the default on phones.
- No B-frames, so that picture and sound start together.
- DEC-42 and ADR-019 belong to this ticket.
- Nobody has listened to the result. Say so in the report; the owner listens before publication.

## Working on this connection

It sends about 150 KB/s at best. Look at few pictures: one at a time, reduced to about 800 px wide, saved as JPEG. Prefer measurements and tests to contact sheets. Compact the conversation before it holds more than about ten images.
