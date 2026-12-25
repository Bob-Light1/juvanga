"""Speaks each lesson in full, as an audio reading.

    python -I studio/sound/reading.py --work DIR --models DIR --soundfont FILE.sf2 [--lessons 1,4] [--takes 2]

Reads DIR/reading.json (studio/reading.mjs). Writes DIR/<lesson>/reading.wav (mono), reading-blocks.json (when each block
of the page is read) and DIR/reading-report.json. A short phrase of the lesson's own music opens, separates and closes it.
"""
import argparse, json, pathlib, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import numpy as np
import pyloudnorm
import soundfile as sf
import music, speech
from mix import limit

RATE, GAP, TARGET, CEILING = speech.RATE, .36, -18., -1.6   # s after a sentence, LUFS (one channel), dB true peak
STEPS = 10

def jingle(number, soundfont, kind):
    """The opening, a passage to the next part, and the ending, in the key and on the instrument of the lesson's music."""
    root, _, lead, _, _ = music.SONGS[number]; high = 12 if lead == 108 else 0
    notes = {'open': [(0, 0), (.16, 7), (.32, 4), (.5, 12), (.74, 16), (1.02, 19)], 'pass': [(0, 7), (.14, 12), (.28, 16)], 'close': [(0, 7), (.17, 12), (.34, 16), (.6, 19), (.6, 12)]}[kind]
    seconds = {'open': 2.7, 'pass': 1.3, 'close': 2.9}[kind]
    song = music.play(soundfont, [(at + .01, root + key + high, .72 - .04 * index, 1.2) for index, (at, key) in enumerate(notes)], lead, seconds)
    if kind != 'pass': song += .55 * music.play(soundfont, [(.0, root + key - 12, .4, seconds * .7) for key in (0, 4, 7)], 89, seconds)
    song = music.room(song, 1.2, 3, .2).mean(1); fade = int(.5 * RATE); song[-fade:] *= np.linspace(1, 0, fade) ** 1.5
    return (song / np.abs(song).max() * (.3 if kind != 'pass' else .2)).astype(np.float32)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(); parser.add_argument('--work', required=True); parser.add_argument('--models', required=True); parser.add_argument('--soundfont', required=True)
    parser.add_argument('--lessons', default='1,2,3,4,5,6,7,8'); parser.add_argument('--takes', type=int, default=2); options = parser.parse_args()
    work = pathlib.Path(options.work); report_file = work / 'reading-report.json'
    for cast in speech.CAST.values(): cast['steps'] = STEPS
    speaker, listener = speech.Speaker(options.models, work / 'takes'), speech.Listener(options.models, work / 'takes')
    readings = {str(reading['number']): reading for reading in json.loads((work / 'reading.json').read_text())}
    for number in options.lessons.split(','):
        started, clips, blocks, heard, last = time.time(), [], [], [], None
        clips.append((0., jingle(int(number), options.soundfont, 'open'))); clock = 1.9
        listener.judge_together([speaker.take(line['text'], line['voice'], speech.FIRST_SEED) for line in readings[number]['lines'] if 'text' in line])
        for line in readings[number]['lines']:
            if 'pause' in line: clock += line['pause']; continue
            if line['text'].startswith(('Un exemple pour comprendre', 'À vous de jouer')): clips.append((clock, jingle(int(number), options.soundfont, 'pass'))); clock += .75
            take = listener.best_take(speaker, line['text'], line['voice'], options.takes)
            sound = speech.level_to(speech.robot(take.sound) if line['voice'] == 'bot' else take.sound, -19.)
            block = line.get('block')
            if block and block != last: blocks.append({'block': block, 'start': round(clock, 2)})
            elif last and not block: blocks.append({'block': None, 'start': round(clock, 2)})
            last = block; clips.append((clock, sound)); clock += len(sound) / RATE + GAP; heard.append((round(take.errors, 3), line['text'], take.heard))
        clips.append((clock, jingle(int(number), options.soundfont, 'close'))); clock += 2.9
        track = np.zeros(int(clock * RATE) + 1, np.float32)
        for at, sound in clips:
            position = int(round(at * RATE)); part = sound[:len(track) - position]; track[position:position + len(part)] += part
        level = lambda sound: sound * 10 ** ((TARGET - pyloudnorm.Meter(RATE).integrated_loudness(sound.astype(np.float64))) / 20)
        track = limit(level(track)[:, None], CEILING)[:, 0]
        folder = work / number; folder.mkdir(parents=True, exist_ok=True)
        sf.write(folder / 'reading.wav', track.astype(np.float32), RATE, subtype='PCM_16')
        (folder / 'reading-blocks.json').write_text(json.dumps({'duration': round(len(track) / RATE, 2), 'blocks': blocks}, ensure_ascii=False))
        report = json.loads(report_file.read_text()) if report_file.exists() else {}
        report[number] = {'seconds': round(len(track) / RATE, 1), 'errors': round(float(np.mean([item[0] for item in heard])), 4), 'check': [item for item in heard if item[0] > .1]}
        report_file.write_text(json.dumps(report, ensure_ascii=False, indent=1))
        print(f"lesson {number}: {report[number]['seconds']} s, {len(heard)} sentences, {report[number]['errors']:.1%} misheard, {len(report[number]['check'])} to check, {time.time() - started:.0f} s of work", flush=True)
