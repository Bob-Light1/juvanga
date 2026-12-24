"""Speaks the video scripts.

Every sentence is spoken by a local open model, heard again by a speech recogniser (a sentence that comes back wrong is
spoken again), aligned word by word with its script, then laid out with its silences.

    python -I studio/sound/voice.py --work DIR --models DIR [--lessons 1,4] [--takes 4]

Reads DIR/script.json (studio/export.mjs). Writes DIR/<lesson>/voice.wav and timing.json, and DIR/voice-report.json.
"""
import argparse, json, pathlib, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import numpy as np
import soundfile as sf
from speech import RATE, Speaker, Listener, envelope, level_to, robot

GAP = .4          # after a sentence
SCENE_GAP = .38   # added between two scenes, while the picture changes
LEAD = .55        # before the first word
FPS = 30

parser = argparse.ArgumentParser()
parser.add_argument('--work', required=True); parser.add_argument('--models', required=True)
parser.add_argument('--lessons', default='1,2,3,4,5,6,7,8'); parser.add_argument('--takes', type=int, default=4)
options = parser.parse_args()
work = pathlib.Path(options.work)
speaker, listener = Speaker(options.models, work / 'takes'), Listener(options.models, work / 'takes')
report_file = work / 'voice-report.json'

for lesson in json.loads((work / 'script.json').read_text()):
    number = lesson['number']
    if str(number) not in options.lessons.split(','): continue
    clock, started, clips, scenes, worst = LEAD, time.time(), [], [], []
    for index, scene in enumerate(lesson['scenes']):
        start, cues, lines = 0 if not index else clock - .1, {}, []
        for line in scene['lines']:
            if 'pause' in line: clock += line['pause']; continue
            take = listener.best_take(speaker, line['spoken'], line['voice'], options.takes)
            words = listener.align(take, [word['spoken'] for word in line['words']])
            sound = robot(take.sound) if line['voice'] == 'bot' else take.sound
            clips.append((clock, level_to(sound, -19.)))
            timed = []
            for word, (first, last) in zip(line['words'], words):
                for cue in word['cues']: cues[cue] = round(clock + first, 3)
                timed.append({'shown': word['shown'], 'start': round(clock + first, 3), 'end': round(clock + last, 3)})
            lines.append({'voice': line['voice'], 'words': timed})
            worst.append((round(take.errors, 3), line['spoken'], take.heard))
            clock += len(sound) / RATE + GAP
        scenes.append({'id': scene['id'], 'start': round(start, 3), 'cues': cues, 'lines': lines})
        clock += SCENE_GAP
    duration = np.ceil(clock * FPS) / FPS
    for index, scene in enumerate(scenes): scene['end'] = scenes[index + 1]['start'] if index + 1 < len(scenes) else round(float(duration), 3)
    track = np.zeros(int(round(duration * RATE)), np.float32)
    for at, sound in clips:
        position = int(round(at * RATE)); part = sound[:len(track) - position]; track[position:position + len(part)] += part
    folder = work / str(number); folder.mkdir(parents=True, exist_ok=True)
    sf.write(folder / 'voice.wav', track, RATE, subtype='PCM_24')
    level = envelope(track, 1 / FPS); top = np.percentile(level[level > .01], 92) if (level > .01).any() else 1
    timing = {'duration': round(float(duration), 3), 'scenes': scenes, 'levelRate': FPS, 'level': [round(float(value), 3) for value in np.clip(level / top, 0, 1)]}
    (folder / 'timing.json').write_text(json.dumps(timing, ensure_ascii=False))
    worst.sort(reverse=True)
    # Read again each time: two processes may share the lessons.
    report = json.loads(report_file.read_text()) if report_file.exists() else {}
    report[str(number)] = {'duration': timing['duration'], 'sentences': len(worst), 'meanWordErrors': round(float(np.mean([item[0] for item in worst])), 4), 'worst': [item for item in worst[:5] if item[0] > 0]}
    report_file.write_text(json.dumps(report, ensure_ascii=False, indent=1))
    print(f"lesson {number}: {duration:.1f} s, {len(worst)} sentences, {100 * report[str(number)]['meanWordErrors']:.1f}% words misheard, done in {time.time() - started:.0f} s", flush=True)
    for errors, text, heard in worst[:4]:
        if errors > .1: print(f'   {errors:.0%} « {text} » -> « {heard} »', flush=True)
