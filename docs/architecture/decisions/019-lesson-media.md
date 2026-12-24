# ADR-019 — A narrated video and an audio reading for each lesson

- Date: 2026-12-24
- Status: adopted for JUV-145 at the project owner's request ([DEC-42](../../product/DECISIONS.md#dec-42-narrated-videos-and-audio-readings-for-the-free-course--2026-12-24)). It amends [ADR-016](016-living-lessons.md), which rejected video in M0, and replaces the owner-recorded audio of JUV-141 by synthetic voices.
- Owner: Claude

## Context and constraint

ADR-016 kept video out of the lessons because it weighs megabytes on prepaid data and because Claude had no voice to offer. DEC-40 opened the door to audio only, read by the owner. On 2026-12-24 the owner asked for all the videos and sounds of the free course, without any work on their side, and allowed heavier files.

These constraints stay:

- N0 v2 is published and immutable. A learner must be able to finish it without sound, without JavaScript and offline.
- Nothing plays or downloads by itself; mobile data costs money in the first market.
- No provider account, no paid service, no secret, no learner data sent anywhere.
- The security policy stays `'self'`, and the site stays static files on Cloudflare Pages.

**Measured on the live host on 2026-12-24:** Pages answers a request for a byte range with status 200 and the whole file, not with 206. Safari refuses to play a file served that way, and other browsers cannot move inside it. A plain `<video src>` would therefore fail for part of the learners.

## Decision

1. **Two media for each lesson of N0 v2**, in a panel above the lesson text:
   - a film of one to two minutes, 4:5 portrait, with burnt-in captions and a transcript;
   - the whole lesson read aloud.
   Both restate the published lesson and add no fact. They are companions, not course content: they live in app code, keyed by course version, so they can be replaced without a new course version (DATA-03).
2. **Made on the project's own machine** by the sources in [`studio/`](../../../studio/README.md): scripts, drawings, voices, music, effects and encoding. No cloud service, account or upload is involved. Running the studio again rebuilds every file.
3. **Synthetic voices, always declared.** The voices come from Supertonic 3, an open model that runs locally. Its licence allows commercial use, claims no right on the result and requires a clear statement that the content is machine-made. The page, the last picture of each film and the last sentence of each reading say so. No real person's voice is imitated.
4. **Original music and effects.** The music is written note by note by the studio and played with a free instrument bank; the effects are computed. Nothing is sampled from a recording.
5. **Files.** H.264 and AAC in fragmented MP4, the pair with the widest support on phones and browsers.
   - Film: a light version, 720 × 900, and a high version, 1080 × 1350.
   - Reading: AAC at 38 kbit/s, one channel, at most 300 KB per minute.
   - Names carry a hash of the content, and `/media/lessons/*` may be kept by browsers for a year.
   - Each file stays under the 25 MiB that Pages accepts.
6. **Playback.** The player reads the file with `fetch` and feeds the browser piece by piece through `MediaSource` (`ManagedMediaSource` on iPhone), so the film starts at once. Where neither exists, it downloads the file first and plays it from memory. The security policy gains `media-src 'self' blob:`.
7. **The learner decides.**
   - No audio or video element exists in the page before a press. Duration and weight are written next to each choice.
   - The light version is the default on phones, on slow connections and when the device asks to save data.
   - One medium speaks at a time. The reading can be paused, moved, slowed down and closed from a bar at the bottom of the screen.
   - While the lesson is read, the page marks the passage being read and follows it until the learner scrolls.
8. **Offline copy unchanged.** Films and readings never enter the service worker's lists. Offline, the panel says that the file could not load, and the text stays complete.

## Alternatives and reasons for choosing

- **The owner's voice** (DEC-40, JUV-141): warmer, and still possible later in the same player. Set aside because the owner asked for no work on their side.
- **Hosted voice services:** two public demonstrations of open models (Qwen3-TTS and Chatterbox) gave good French, but their free quota ended after a few sentences, and the course needs more than six hundred. Commercial services were not evaluated: they need an account that nobody has opened.
- **Generated video:** not tried. The lessons need exact words, readable screens and the same characters from one scene to the next, which drawings made in code give by construction.
- **A video platform (YouTube):** free delivery, but it brings trackers, advertising, suggestions and an external player into a page whose policy is `'self'`, and it needs a provider account.
- **Object storage (R2):** answers byte ranges and keeps the repository light. It needs an account setting that is not configured. Move there if the media of a second course are added.
- **Files that a plain `<video>` can play:** depends on byte ranges, which the host does not offer.
- **A service worker that answers byte ranges:** more code in the file that offline reading depends on.
- **Captions as a separate track:** lighter to translate. Burnt-in captions follow the voice word by word and work in every player; the transcript covers search, screen readers and copying.

## Consequences

- The repository grows by the weight of the media (figures in the [validation](../../delivery/VALIDATION-JUV-145.md)). Each new version of a film adds its full weight to the history: change scripts first, render once.
- A course version that replaces N0 v2 needs new media; until then its lessons simply show no panel.
- The studio needs Chrome, FFmpeg and a Python environment that are not project dependencies. Building and testing the site does not need them.
- Synthetic French is understandable but less warm than a person. The owner and the testers judge it.

## Amendment — 2026-12-24: one open copy for browsers without H.264 and AAC

The owner found that no film and no reading starts in Opera on their Linux computer, while Chrome, Firefox and a phone play everything. Checked in that Opera (129): it reads neither H.264 nor AAC, which need a licence, and the outside library it looks for is not on the computer. It reads AV1, VP9 and Opus. The page downloaded the whole file for nothing, then waited without a word.

1. **One more copy of each file, in the same MP4 container:** the film in AV1 and Opus, 1080 × 1350; the reading in Opus. One film is enough: it is nearly as sharp as the high version and much lighter.
2. **The page asks the browser which copy it reads, before any download,** and asks about the usual one first. A browser that plays H.264 and AAC keeps the same files as before.
3. **Silence is never the answer.** A browser that reads neither copy says so on the page and downloads nothing. A file that arrives and cannot be read shows the failure message.

Alternatives:

- **A message alone:** free and honest, but these learners would have no film and no voice.
- **Asking the learner to add a library to Opera:** beyond most people.
- **VP9 instead of AV1:** the same browsers read it, but on six seconds of film 1 it was a fifth heavier for a slightly lower quality.
- **AV1 for everyone:** it would save data for the same sharpness. Set aside for now: Safari is documented as reading it only on recent devices, and its cost in battery on entry-level phones is not measured. Worth a separate test.

Consequences: the repository grows by the weight of these copies, and the studio needs an FFmpeg with SVT-AV1 and Opus, which `imageio-ffmpeg` installs.

## Validation and rollback

Evidence: [VALIDATION-JUV-145](../../delivery/VALIDATION-JUV-145.md). To remove the media from the site, empty `courses` in `apps/web/src/content/lesson-media.json`: the panels disappear and nothing else changes.
