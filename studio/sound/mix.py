"""Mixes voice, music and effects of each lesson: DIR/<lesson>/{voice.wav,timing.json,sounds.json} -> mix.wav.

    python -I studio/sound/mix.py --work DIR --soundfont FILE.sf2 [--lessons 1,4]
"""
import argparse, json, pathlib, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import numpy as np
import pyloudnorm
import scipy.signal as sg
import soundfile as sf
import effects, music

RATE = 48000
VOICE, MUSIC, DUCK, TARGET, CEILING = -17., -25.5, 9.5, -16., -1.6   # LUFS, LUFS, dB under the voice, LUFS, dB true peak
meter = pyloudnorm.Meter(RATE)
to_level = lambda sound, target: sound * 10 ** ((target - meter.integrated_loudness(sound.astype(np.float64))) / 20)

def presence(voice):
    """0 without voice, 1 with voice: quick to open, slow to close, slightly ahead of the words."""
    step = RATE // 100; frames = len(voice) // step; level = np.sqrt((voice[:frames * step].reshape(frames, step) ** 2).mean(1)); on = (level > 10 ** (-44 / 20)).astype(float)
    on = np.concatenate([on[12:], np.zeros(12)]); out = np.zeros(frames); value = 0.
    for index, target in enumerate(on): value += (target - value) * (.16 if target > value else .022); out[index] = value
    return np.interp(np.arange(len(voice)), np.arange(frames) * step, out)
def limit(sound, ceiling_db):
    """Look-ahead limiter on the oversampled peak."""
    ceiling = 10 ** (ceiling_db / 20); peak = np.abs(sg.resample_poly(sound, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(sound)]
    need = np.minimum(1, ceiling / np.maximum(peak, 1e-9)); size = int(.004 * RATE)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    return sound * uniform_filter1d(minimum_filter1d(need, size * 2 + 1), size)[:, None]

def mix(folder, number, palettes, soundfont):
    timing = json.loads((folder / 'timing.json').read_text()); sounds = json.loads((folder / 'sounds.json').read_text())
    voice, _ = sf.read(folder / 'voice.wav', dtype='float32'); length = int(np.ceil(timing['duration'] * RATE)); voice = np.pad(voice, (0, max(0, length - len(voice))))[:length]
    voice = to_level(voice, VOICE); there = presence(voice)
    song = music.score(number, timing, palettes, soundfont)[:length]; song = np.pad(song, ((0, length - len(song)), (0, 0))); song = to_level(song, MUSIC)
    root = music.SONGS[number][0]; layer = np.zeros((length + RATE * 3, 2), np.float32); last = {}
    for index, sound in enumerate(sounds):
        # The same effect never fires twice within a few hundredths of a second.
        if sound['at'] - last.get(sound['name'], -9) < .045: continue
        last[sound['name']] = sound['at']; clip = effects.make(sound['name'], sound.get('step', 0), sound.get('length'), root, index) * sound.get('gain', 1) * .5
        at = max(0, int(sound['at'] * RATE)); layer[at:at + len(clip)] += clip[:len(layer) - at]
    layer = layer[:length] * (1 - .3 * there)[:, None]
    warm = music.room(np.repeat(voice[:, None], 2, 1), .5, 9, .055)
    total = warm + song * (10 ** (-DUCK * there / 20))[:, None] + layer
    total = limit(to_level(total, TARGET), CEILING); total = limit(to_level(total, TARGET), CEILING)
    sf.write(folder / 'mix.wav', total.astype(np.float32), RATE, subtype='PCM_24')
    peak = 20 * np.log10(np.abs(sg.resample_poly(total, 4, 1, axis=0)).max()); speaking = there > .8
    db = lambda sound, where: 20 * np.log10(np.sqrt((sound[where] ** 2).mean()) + 1e-9)
    return {'loudness': round(float(meter.integrated_loudness(total)), 1), 'truePeak': round(float(peak), 1), 'effects': len(sounds), 'voiceOverMusic': round(float(db(voice, speaking) - db((song * (10 ** (-DUCK * there / 20))[:, None]).mean(1), speaking)), 1)}

if __name__ == '__main__':
    parser = argparse.ArgumentParser(); parser.add_argument('--work', required=True); parser.add_argument('--soundfont', required=True); parser.add_argument('--lessons', default='1,2,3,4,5,6,7,8'); options = parser.parse_args()
    work = pathlib.Path(options.work); scripts = {str(lesson['number']): lesson for lesson in json.loads((work / 'script.json').read_text())}
    for number in options.lessons.split(','):
        started = time.time(); result = mix(work / number, int(number), [scene['palette'] for scene in scripts[number]['scenes']], options.soundfont)
        print(f'lesson {number}: {result} in {time.time() - started:.0f} s', flush=True)
