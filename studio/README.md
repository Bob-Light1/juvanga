# Studio: the films and readings of the free course

This directory makes the two recordings offered on each lesson page of `premiers-pas-ia` v2 ([JUV-145](../docs/backlog/epics/public-learning.md#juv-145), [ADR-019](../docs/architecture/decisions/019-lesson-media.md)): a captioned film of one to two minutes, and the whole lesson read aloud. Everything is drawn, spoken and mixed on one computer, without any online service or account.

The site does not need this directory. Its build and tests only use the finished files in `apps/web/public/media/lessons/` and their list, `apps/web/src/content/lesson-media.json`.

## How a film is made

1. **`script.js`** holds what each film says, scene by scene. Marks such as `[never]` name a moment; the pictures and sounds are attached to these names, never to a number of seconds.
2. **`sound/voice.py`** speaks each sentence with an open model, listens to it with a speech recogniser, and speaks it again when a word comes back wrong. It also looks in the sound for faults that the recogniser forgives: a last letter read aloud (« observez-zz »), « ChatGPT » without its « t ». It then finds when each word is said and writes `timing.json`.
3. **`lessons/01.js` to `08.js`** draw the scenes with HTML and SVG. A frame depends only on its time: `seek(12.4)` always gives the same picture. The captions, the mouths and the marks all follow `timing.json`. The people are in `engine/cast.js`: `POSES` says where a hand goes and which shape it takes, the arm bends by itself, and `pose()` moves from one to the next.
4. **`sound/mix.py`** composes the music of the lesson, computes the sound effects asked for by the scenes and lowers both under the voice.
5. **`render.mjs`** draws every frame in headless Chrome. **`publish.mjs`** encodes a light and a high version in H.264, read almost everywhere, and one open copy in AV1 for the browsers that leave H.264 out. It names each file after its content and writes the list read by the site.

The reading follows a shorter path: `reading.mjs` turns the published lesson into text for the ear, `sound/reading.py` speaks it and notes when each block of the page is read, `publish.mjs` encodes it in AAC and in Opus, the open format.

## Rules for the content

- Restate the published lesson. Add no fact, figure or promise. A new version of the course needs new recordings.
- Fictional data only, named as such on screen (« Exemple fictif »). Rebuilt screens say « écran reconstitué »; no logo or real interface is copied.
- The voices are synthetic: the closing picture of each film, the last sentence of each reading and the lesson page say so. The licence of the voice model requires it. Never imitate a real person.
- Text that carries information is at least 40 pixels high on the 1080 × 1350 picture, and nothing important sits under the captions (below 1062).

## Set up once

Node 24 and Chrome are already used by the project. The rest stays outside the repository, for example in `~/juvanga-media`:

```bash
export WORK=~/juvanga-media/work MODELS=~/juvanga-media/models PATH=~/.nvm/versions/node/v24.22.3/bin:$PATH
uv venv --python 3.12 ~/juvanga-media/venv
uv pip install --python ~/juvanga-media/venv/bin/python -r studio/sound/requirements.txt
uv pip install --python ~/juvanga-media/venv/bin/python --no-deps tinysoundfont==0.3.7
export FFMPEG=$(~/juvanga-media/venv/bin/python -c 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())')
```

[uv](https://docs.astral.sh/uv/) is one program to download; `venv` and `pip` do the same where Python has them. TinySoundFont, which plays the instruments, is installed apart and alone: its only dependency, PyAudio, serves live playback, needs a compiler and is never used here.

| Needed | Where from | Place |
| --- | --- | --- |
| Voices: Supertonic 3 (OpenRAIL-M) | `Supertone/supertonic-3` on Hugging Face: `config.json`, `onnx/`, `voice_styles/` | `$MODELS/supertonic-3` |
| Recogniser: Whisper small, 8 bits (MIT) | `rhasspy/faster-whisper-small-int8` on Hugging Face | `$MODELS/whisper-small-int8` |
| Instruments: GeneralUser GS 2.0.3 | `mrbumpy409/GeneralUser-GS` on GitHub | `~/juvanga-media/GeneralUser-GS.sf2` |
| FFmpeg with libx264, libsvtav1, libopus and libwebp | installed by `imageio-ffmpeg` with the lines above | named in `FFMPEG` |

Licences and dates of consultation are in [SOURCES.md](../docs/SOURCES.md).

## Make a lesson again

`P` stands for `~/juvanga-media/venv/bin/python -I`, and 5 for the lesson.

```bash
node studio/export.mjs $WORK                                                        # script -> script.json
P studio/sound/voice.py --work $WORK --models $MODELS --lessons 5                    # voice.wav, timing.json
node studio/cues.mjs $WORK 5                                                        # sounds.json
node studio/preview.mjs 5 /tmp/5.png --count=45 --columns=9 --scale=.21 --timing=$WORK/5/timing.json   # look before drawing
P studio/sound/mix.py --work $WORK --soundfont ~/juvanga-media/GeneralUser-GS.sf2 --lessons 5          # mix.wav
for slice in 1 2 3 4; do node studio/render.mjs 5 $WORK --slice=$slice/4; done       # pictures
node studio/poster.mjs $WORK 5                                                      # poster.png
node studio/reading.mjs $WORK                                                       # lessons -> reading.json
P studio/sound/reading.py --work $WORK --models $MODELS --soundfont ~/juvanga-media/GeneralUser-GS.sf2 --lessons 5
node studio/publish.mjs $WORK 5                                                     # files of the site and their list
npm test                                                                            # checks files, weights and blocks
```

- Sentences already spoken are kept in `$WORK/takes`: changing one sentence costs one sentence. A new voice or speed in `CAST` (`sound/speech.py`) speaks everything again.
- When every take of a sentence comes back wrong, write it differently for the voice, often with one more comma: `{shown|spoken}` in `script.js`, `spoken` in `reading.mjs` or `reading-overrides.json`. `--takes 4` tries more takes. The reports list the sentences to check; many are only homophones.
- When a word sounds wrong to a person, write it as it should sound: `{mars|marsse}` makes the « s » heard, `{Trois|Troi}` keeps it silent. `faults` in `sound/speech.py` refuses the takes where the fault remains. When the ear prefers another take, name it in `CHOSEN`.
- `render.mjs` and `publish.mjs` skip what exists. Delete `slice-*.mkv`, `high.mp4`, `light.mp4` and `open.mp4` of a lesson to draw it again, or `reading.m4a` and `reading-open.m4a` to encode its reading again. Encode one film at a time: `open.mp4` alone takes 1.6 GB of memory. Use the same browser for all the slices of a film (`PLAYWRIGHT_CHANNEL=chrome` until now): it gives the same pictures to the byte, so a slice where nothing changed can stay.
- `still.mjs 5 /tmp/five --at=12.4,30` draws single pictures at full size. After a change of gesture, look at the moments between two poses too. `keep-browser.mjs` keeps Chrome open between two previews; pass the address it prints in `STUDIO_BROWSER`.
- On the two-core laptop that made the first series, one second of film takes four to eight seconds to draw, and one sentence about ten seconds to speak and check.

## Known limits

- The recogniser checks that words can be understood, not that the tone is right: listen before publishing a change.
- Words are placed to about a tenth of a second.
- Another voice, for example the owner's, only needs a `voice.wav` and a `timing.json` in the same form; everything else follows.
