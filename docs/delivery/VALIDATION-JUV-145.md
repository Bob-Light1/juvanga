# JUV-145 — A narrated film and an audio reading for each lesson

Owner: Claude · Branch: `feat/JUV-145-course-media`, from `main` at `b9b68f2` · Date: 2026-12-24 · Status: `in_review`. Publication approved by the owner on 2026-12-25, with [JUV-146](VALIDATION-JUV-146.md). Requested by the owner ([DEC-42](../product/DECISIONS.md#dec-42-narrated-videos-and-audio-readings-for-the-free-course--2026-12-24)). Design: [ADR-019](../architecture/decisions/019-lesson-media.md). Making them again: [studio guide](../../studio/README.md).

**First viewing, 2026-12-24.** The owner watched the films and called them good work for a first version, already usable. They reported five words that sounded wrong and a presenter whose hands looked stuck on her back, and asked to change only what would surely be better. Both are [corrected below](#after-the-first-viewing).

**Second report, same day.** The owner opened the corrected version and said that everything plays in Chrome, in Firefox and on a phone, but that no film and no sound starts in Opera. The [cause was found and corrected](#opera-on-linux).

**Answer of 2026-12-25.** The owner says that the five words sound right and that the arms are right in the films. They noted that the presenter still had her old arms on the pages themselves; [she is now drawn the same way everywhere](#presenter-on-the-pages). The other checks on this page are measurements and automatic tests.

## Result

| Lesson | Film | Light | High | Open copy | Reading | Usual | Open copy |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1. Compte et interface | 1 min 41 | 3.9 MB | 7.6 MB | 4.8 MB | 6 min 48 | 1.9 MB | 1.6 MB |
| 2. Ce que l’IA sait faire | 1 min 28 | 3.4 MB | 6.9 MB | 4.2 MB | 3 min 40 | 1.0 MB | 0.9 MB |
| 3. Demande claire | 1 min 25 | 3.4 MB | 6.6 MB | 4.2 MB | 4 min 48 | 1.3 MB | 1.1 MB |
| 4. Vérifier et améliorer | 1 min 14 | 3.1 MB | 6.0 MB | 3.9 MB | 4 min 06 | 1.1 MB | 0.9 MB |
| 5. Protéger les informations | 1 min 12 | 2.8 MB | 5.4 MB | 3.5 MB | 4 min 43 | 1.3 MB | 1.1 MB |
| 6. Donner du contexte | 1 min 16 | 3.2 MB | 6.4 MB | 4.0 MB | 4 min 46 | 1.3 MB | 1.1 MB |
| 7. Second avis | 1 min 09 | 3.4 MB | 6.9 MB | 4.5 MB | 5 min 43 | 1.6 MB | 1.3 MB |
| 8. Exercice final | 1 min 05 | 2.9 MB | 5.9 MB | 4.0 MB | 2 min 08 | 0.6 MB | 0.5 MB |

All 48 files together: 130 MB, 42 of them for the open copies. A browser asks for one copy only, never for both.

- Every lesson of course v2 opens with a panel: the film, then the reading. Older versions and other courses show nothing.
- Nothing plays or downloads before a press. Duration and weight are written next to each choice; phones get the light film first.
- While a lesson is read, the page marks the passage and follows it until the learner scrolls.
- The page, the last picture of each film and the end of each reading say that the voices are synthetic.
- Published course documents are unchanged.

## After the first viewing

### Words

The recogniser writes « observez » whether its last letter is read aloud or not, so the first checks had missed all of this. The defects were measured in the finished voice.

| Film | Reported by the owner | Measured before | Written for the voice | Measured now |
| --- | --- | --- | --- | --- |
| 1, twice | « T-chat-gpt » | A vowel between « t » and « ch » | « chatte-gépété » | « ch », « a », a closed « t », « gé » |
| 2 | « Observez-zzz » | A final hiss of 130 ms | « observé » | None |
| 3 | « Comparez-zzz » | A final hiss of 150 ms | « comparé » | None |
| 6 | « 15 Mare » | No « s » | « marsse » | An « s » of 240 ms |
| 8 | « Trois-ssss » | A final hiss of 170 ms | « troi » | None |

The same measure went over the 578 different sentences of the films and readings. It found « les limites » in film 3, eight sentences of the readings with a last letter read aloud, and « ChatGPT » said the same wrong way in twelve more. In all, 29 sentences were spoken again: 7 in the films, 22 in the readings, two of them only to spell « trois » the same way everywhere. Four takes were chosen by hand, for a misplaced pause or an unclear word. None shows the defect any more, and the other sentences are the same takes as before.

The studio now makes this check on every take. A last letter read aloud hisses for 110 ms or more; the end of a normal « t » lasts 70 ms at most.

Left as it is: a light « e » after a final consonant, as in « réflexe », in about twenty places. It is ordinary in spoken French, and the owner did not mention it.

### Presenter

Her arms were too short and drawn behind the jacket, so her hands came out at the hips. They are drawn again in front of it, with shoulders, elbows, wrists and hands made for each gesture. Her face, hair and clothes are the same. She now holds her notebook, waves, shows the assistant, thinks, signs and celebrates. Some fifty pictures were looked at, eighteen of them between two gestures; no arm looked broken.

Words and timing did not change in films 4, 5 and 7. The studio, run again on the stored takes, gave the same sixteen voice tracks to the byte.

### Sound of the readings

Nobody had reported this one; it appeared while the new files were being checked. The encoder left short accidents in the eight readings: in 72 places, its error was louder than the voice for 20 ms or more. Another setting of the same encoder leaves none, at the same weight, and halves the usual error. The films had no such accident and keep their setting. The studio also encodes a sound again when compression lifts a peak to 0 dB; one film needed it.

## Presenter on the pages

The site has its own drawing of the presenter, one component for every page, and it had kept the defects of the first films: hands on the notebook with no arm behind them, and raised arms that came out from behind the jacket.

- **Same drawing as the films.** The arms, hands and jacket come from the studio, at angles its own code calculates. She holds her notebook with two whole arms, and raises both at the end of a lesson and of the course. Face, hair, colours and scenes are the same.
- **Greeting on the home page.** The arm used to appear in place of the hand. It now leaves the notebook, opens its hand on the way, waves twice and comes back, in 1.9 s instead of 1.6. The first attempts stretched the arm sideways, then detached the hand from the sleeve; both were seen on enlarged pictures and corrected. A new test measures the joints during the whole wave, and that the hand stays inside a 360 px screen.
- **Framing.** She is 5% smaller in her circle, so that her hands are no longer cut by its edge.
- **Dark appearance.** On the home page the outline of the sleeve is lighter there, or the raised hand would seem to float.

Looked at: the four poses at 290 px, two of them at 560 and 88 px, eighteen moments of the greeting, and the home page, a lesson end and « Ma progression » in the page.

## Opera on Linux

Reproduced in the owner's own Opera, version 129, with a new profile and no window: each press downloaded the whole file, then « Chargement… » stayed for ever.

- **Cause.** This Opera reads neither H.264 nor AAC, the formats of every film and reading. They need a licence; Opera looks for an outside library in three places, and none exists on this computer. The files of the first viewing fail there in the same way, so the corrections above are not the cause.
- **A copy it can read.** Each film now also exists in AV1 and Opus, and each reading in Opus. The page asks the browser before any download and takes the copy it reads. The other browsers keep the same files as before.
- **No silent wait.** A browser that reads neither copy says so on the page and downloads nothing. A file that arrives and cannot be read shows the failure message.

| Check of the open copies | Result |
| --- | --- |
| The eight lessons in the owner's Opera | Each film and each reading starts, jumps to its middle and near its end, without an error. Only the open copies are asked for |
| The 18,895 pictures, compared with the high version | Likeness (SSIM) 0.997 as a rule, 0.987 at worst. The least faithful one was looked at: no visible difference |
| Sound | Same length and start; -16 LUFS for the films, -18 for the readings; no peak at 0 dB; none of the accidents that the first AAC readings had |
| Weight | Films from 3.5 to 4.8 MB, between the light and the high version. Readings about 15 % lighter than in AAC |

With a first setting, the presenter's eyes kept a blurred trace when she blinked. It was seen on enlarged pictures and corrected before the films were made.

Three new tests cover the choice of the copy, a browser that reads neither, and a file that cannot be read. They fail when the old behaviour is put back.

## Sound: checked by a machine

Each of the 654 sentences was spoken, heard again by a speech recogniser, compared with its text, and spoken again when a word came back wrong. A last pass on 2026-12-24 looked at every remaining difference, word by word:

| Passage | Finding | Action |
| --- | --- | --- |
| « claude.ai », film 1 and reading 1 | Heard « claude.i », another address. The comparison could not recognise a web address, so it had kept a bad take | Comparison corrected; good takes used; first quarter of film 1 drawn again |
| « nom entre crochets », reading 5, three times | A false link: « nom-m-entre » | Written differently for the voice; heard right in all three |
| « matricule 000 000 », reading 5 | The recogniser wrote endless zeros | Voice kept: each group of three zeros lasts about 1.2 s, the normal pace. The recogniser may no longer repeat itself |
| « ChatGPT » and « OpenAI », reading 1 | Unclear in three sentences | Spelled differently after the first viewing; the clearest takes kept |
| « ce cours » / « secours », « Ses désaccords » / « C’est des accords », « Leçon » / « Le son » | Same sounds in French | None |

### Where to listen first

| Where | Words |
| --- | --- |
| Film 1, 0:08 and 0:17 | « ChatGPT », « chatgpt.com, ou claude.ai » |
| Film 2, 1:22 | « Et observez » |
| Film 3, 0:36 and 1:22 | « Et les limites », « Et comparez » |
| Film 6, 0:43 and 0:59 | « Le 15 mars »; « un autre onglet », heard once as « anglais » |
| Film 8, 0:23 | « Trois : vérifiez » |
| Reading 1, 0:26 and 0:56 | « ChatGPT », « OpenAI » |
| Reading 1, 1:12 and 1:36 | « chatgpt.com », « claude.ai » |
| Reading 5, 2:34, 3:42 and 3:58 | « nom, entre crochets » |
| Reading 5, 3:13 | « matricule zéro zéro zéro, zéro zéro zéro » |
| Reading 7, 1:51 and 2:35 | « Ses désaccords avec la première réponse »; « un compte sur ChatGPT et sur Claude » |

## Files

Every served file was decoded from start to end on 2026-12-24:

- **Length:** films and readings match their listed duration to a tenth of a second. Picture and sound both start at zero.
- **Loudness:** films at -16 LUFS, readings at -18 LUFS; no peak reaches 0 dB.
- **Weight:** readings stay under 300 KB per minute and posters under 40 KiB. The posters of lessons 4 and 8 were too heavy; the studio now lowers their quality until they fit.
- **Offline copy:** the built worker lists no film and no reading.

`tests/lesson-media.test.mjs` keeps checking names, weights, block marks and transcripts. Two of its rules were wrong and were corrected: it ignored the « Un exemple pour comprendre » part of the page, and refused a sentence that ends with a colon before another speaker.

## Player: two defects found and corrected

| Defect | Cause | Correction |
| --- | --- | --- |
| On a computer, « Lire le texte de la vidéo » slipped from under the pointer when pressed. The complete browser suite caught it in three lessons | The text beside the film was centred, so it moved when the transcript opened | Aligned at the top |
| On a slow line, the lesson moved down when the scripts arrived: 149 px at 360 px wide | The quality choice and « Écouter » appeared only then | Their place is kept from the first paint. A new test covers it, and fails when the defect is put back |

The lesson text still moves by 27 px on a phone and 38 px on a computer when the progress block fills in. The code on `main` does the same.

## French copy to approve

- Panel: « L’essentiel en vidéo », « Qualité de la vidéo », « Légère », « Haute », « Lire le texte de la vidéo », « Masquer le texte de la vidéo », « Écouter la leçon », « Le passage lu se surligne dans la page. », « Écouter », « Pause », « Reprendre ».
- Note: « Les voix sont des voix de synthèse. Rien ne se télécharge avant votre appui. »
- Audio bar: « Reculer de 10 secondes », « Avancer de 10 secondes », « Vitesse de lecture », « Voir le passage lu », « Fermer le lecteur », « Chargement… ».
- Failure: « La vidéo n’a pas pu se charger. Vérifiez votre connexion, puis réessayez. », « La lecture n’a pas pu se charger. Vérifiez votre connexion, puis réessayez. », « Réessayer ».
- Browser that reads neither copy: « Ce navigateur ne sait pas lire ce format. Ouvrez cette page dans un autre navigateur, ou lisez le texte. »
- Without JavaScript: « Sans JavaScript, ouvrez les fichiers : la vidéo, la lecture audio ».
- The spoken words of the films are in `studio/script.js`, and on each page under « Lire le texte de la vidéo ».

## Evidence

Run on 2026-12-24 with Node 24.22.3 on the owner's computer, on the corrected version. The complete suites used Playwright's bundled Chromium, as on GitHub.

- `npm run verify`: passed, with 168 unit tests, 9 of them for the recordings. An earlier run had found ordinary spaces before « : » and units in the new copy; they were corrected.
- Player on the real files, `tests/browser/lesson-media.spec.ts`: 15 of 15, in Chromium and in Chrome 148. They cover the first press, the change of quality, the followed reading, one voice at a time, a lost connection, a browser without `MediaSource`, one without H.264 and AAC, one that reads neither copy, a file that cannot be read, scripts that arrive late, accessibility in both schemes and a page without JavaScript.
- Every one of the 71 passages marked by the readings exists on its built page, in the same order. Version 1 pages have no panel.
- Captures of the page reviewed at 360 and 1280 px, in both schemes, before the corrections. Since then, only the poster of film 1 has changed; it was looked at by itself, and so was the panel in Opera.
- Initial JavaScript: 217,698 bytes gzip, from about 206,600; the limit is 256,000.
- Main browser suite, complete, in two groups at the same time, one in the repository and one in an identical copy on its own port: 118 of 120 passed. The two others were run again alone. « actual 200% browser zoom » had run out of time on the busy computer, and passed in 16 s. « a course image opens full screen », at 360 px, failed once more, then passed three times in a row; the next section explains why.
- Reader suite, complete: 35 of 35, in the same copy.
- An earlier complete run on Chrome 148, before the two corrections of the player, passed 113 of 115. One failure was the button that moved; the next section explains the other.

Run again on 2026-12-25, with the presenter redrawn on the pages:

- `npm run verify`: passed, 168 unit tests; initial JavaScript 218,230 bytes gzip.
- Main browser suite: 121 of 121, in two halves at the same time. Reader suite: 35 of 35.
- `tests/browser/learner-motion.spec.ts`: 10 of 10 in Chrome. In the owner's Opera, 9 of 10 at first: one test went back to the home page before the next page had replaced it. The test now waits for that page, and passed four times in a row in Opera.
- Firefox, started without a window: two poses and the home drawing at rest look the same. The greeting was not played there.

## Found on the way, not corrected here

When a link is pressed while an animated scroll is still running, the next page opens a little below its top: 3 to 97 px measured. Pressed 0.9 s later, it always opens at the top. The code on `main` does the same, in Chrome 148 and in Chromium 158. The test "page changes keep focus, scroll and history" sees it in Chrome 148 only, and fails there without this ticket too.

On a first visit, an image opened just before the offline worker takes control of the page is not added to the offline copy; opening it again later adds it. On a slow disk this moment lasts longer, and the 360 px image test then fails. The code on `main` does the same: with the worker delayed by three seconds, the image is lost there too; without the delay, it is kept in both.

## Not verified

- **Listening:** on 2026-12-25 the owner confirmed the five corrected words, and said that the readings play normally on a phone. They did not say whether they heard a whole one. A recogniser judges words, not tone or rhythm.
- **Devices:** Firefox and a phone play everything according to the owner; Claude tested neither. No Safari or iPhone, no screen reader, no Opera on Windows, macOS or a phone. The path for browsers without `MediaSource` was tested only by removing it from Chrome.
- **Live host:** playback on `juvanga.pages.dev` itself. The tests imitate its answers and its security policy.
- **Learners:** whether films make the course easier to follow.
