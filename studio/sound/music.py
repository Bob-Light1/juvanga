"""Original music for the course videos: a light highlife-flavoured groove written here, note by note, and played by a
General MIDI soundfont. Every lesson has its own key, tempo and figures; the arrangement follows its scenes.

    from music import score; stereo = score(number, timing, palettes, soundfont)
"""
import numpy as np
import scipy.signal as sg

RATE = 48000
# key (MIDI root), beats per minute, lead instrument, figure, chord loop
SONGS = {
    1: (67, 106, 12, 0, 'I IV I V | vi IV I V'), 2: (62, 100, 108, 1, 'I vi IV V | I iii IV V'), 3: (65, 104, 12, 2, 'I IV vi V | ii V I I'), 4: (60, 98, 108, 3, 'vi IV I V | IV V I I'),
    5: (69, 102, 12, 1, 'I V vi IV | I V IV V'), 6: (63, 104, 108, 0, 'I IV I V | ii IV I V'), 7: (67, 108, 12, 3, 'I iii vi IV | ii V I V'), 8: (65, 110, 12, 2, 'I IV I V | vi ii IV V'),
}
CHORDS = {'I': (0, [0, 4, 7, 9]), 'ii': (2, [0, 3, 7, 10]), 'iii': (4, [0, 3, 7, 10]), 'IV': (5, [0, 4, 7, 9]), 'V': (7, [0, 4, 7, 10]), 'vi': (9, [0, 3, 7, 10])}
# Sixteen steps a bar: chord degree or None. The figures leave the off-beats open, as in highlife guitar and balafon parts.
FIGURES = [
    [0, None, 2, None, 1, 2, None, 1, None, 2, None, 1, 3, None, 2, None],
    [2, None, 1, 0, None, 1, 2, None, 3, None, 2, 1, None, 2, 1, None],
    [0, 2, None, 1, None, 2, 0, None, 1, None, 3, None, 2, None, 1, 2],
    [None, 1, 2, None, 3, None, 2, None, 0, 1, None, 2, None, 3, 2, None],
]
ANSWERS = [[None, None, 4, None, None, None, 5, None, None, 4, None, None, 2, None, None, None], [None] * 8 + [2, None, 4, None, 5, None, 4, None], [4, None, None, 2, None, None, 0, None] + [None] * 8, [None, None, None, None, 5, None, 4, None, 2, None, None, None, 4, None, None, None]]
PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16]
# How full the arrangement is, by scene colour.
ENERGY = {'night': .34, 'white': .7, 'cream': .74, 'sky': .8, 'mint': .84, 'blush': .56, 'gold': 1.}


def play(soundfont, events, program, seconds, bank=0, channel=0):
    """events: (time, key, velocity 0..1, length)."""
    from tinysoundfont import Synth
    synth = Synth(gain=-4, samplerate=RATE); font = synth.sfload(str(soundfont)); synth.program_select(channel, font, bank, program, bank == 128) if bank == 128 else synth.program_select(channel, font, bank, program)
    timeline = sorted([(at, 1, key, velocity) for at, key, velocity, _ in events] + [(at + length, 0, key, 0) for at, key, _, length in events])
    out, position = [], 0
    def advance(until):
        nonlocal position
        while position < until:
            size = min(4096, until - position); out.append(np.frombuffer(bytes(synth.generate(size)), np.float32).reshape(-1, 2).copy()); position += size
    for at, on, key, velocity in timeline:
        advance(int(max(0, at) * RATE)); synth.noteon(channel, key, int(np.clip(velocity, .02, 1) * 127)) if on else synth.noteoff(channel, key)
    advance(int(seconds * RATE))
    return np.concatenate(out)[:int(seconds * RATE)]

def balance(sound, target):
    import pyloudnorm
    measured = pyloudnorm.Meter(RATE).integrated_loudness(sound.astype(np.float64))
    return sound * 10 ** ((target - measured) / 20) if np.isfinite(measured) else sound

def room(sound, seconds=1.5, seed=3, wet=.2):
    chance = np.random.default_rng(seed); t = np.arange(int(seconds * RATE)) / RATE
    tail = chance.standard_normal((len(t), 2)) * np.exp(-t * 6.2 / seconds)[:, None]; tail[:int(.012 * RATE)] = 0
    tail = sg.sosfilt(sg.butter(2, [260, 6400], 'bp', fs=RATE, output='sos'), tail, axis=0); tail /= np.sqrt((tail ** 2).sum(0))
    return sound + wet * np.stack([sg.fftconvolve(sound[:, side], tail[:, side])[:len(sound)] for side in (0, 1)], 1)
def pan(sound, place): return sound * np.array([np.cos((place + 1) * np.pi / 4), np.sin((place + 1) * np.pi / 4)]) * 1.414


def score(number, timing, palettes, soundfont):
    root, tempo, lead, figure, loop = SONGS[number]; chance = np.random.default_rng(100 + number)
    duration = timing['duration']; sign = duration - 1.75 + .12
    # The tempo bends by a hair so that a bar starts exactly when the brand signs.
    bars = max(4, round(sign / (240 / tempo))); bar = sign / bars; step = bar / 16
    chords = loop.replace('| ', '').split(); scenes = timing['scenes']
    def energy(at):
        value = ENERGY[palettes[0]]
        for scene, palette in zip(scenes, palettes):
            if at >= scene['start'] - step * 2: value = ENERGY[palette]
        return value
    tracks = {name: [] for name in ('lead', 'answer', 'guitar', 'bass', 'pad', 'drums')}
    def note(track, at, key, velocity, length, loose=.006): tracks[track].append((max(0, at + chance.normal(0, loose)), int(key), velocity * chance.uniform(.86, 1.06), length))
    for index in range(bars):
        start = index * bar; name = chords[index % len(chords)]; base, shape = CHORDS[name]; power = energy(start + step); after = energy(start + bar + step); last = index == bars - 1; first = index == 0
        tones = [root + base + interval for interval in shape] + [root + base + 12, root + base + 12 + shape[1]]
        while tones[0] > root + 7: tones = [tone - 12 for tone in tones]
        low = root + base - 24; low = low - 12 if low > 48 else low
        pattern = FIGURES[figure] if index % 4 != 3 else FIGURES[(figure + 1) % 4]
        for place, degree in enumerate(pattern):
            if degree is None or (power < .45 and place % 4 == 3) or (last and place > 9): continue
            accent = 1. if place % 4 == 0 else .82 if place % 2 == 0 else .68
            note('lead', start + place * step, tones[degree] + (12 if lead == 108 else 0), accent * (.5 + .22 * power), step * 1.8)
            if power > .72 and place % 4 == 0 and lead == 12: note('lead', start + place * step, tones[degree] - 12, accent * .34, step * 1.6)
        if power > .5 and index % 2 and not last:
            for place, degree in enumerate(ANSWERS[(number + index // 2) % 4]):
                if degree is not None: note('answer', start + place * step, root + 12 + PENTATONIC[degree], .42 + .14 * power, step * 3)
        if power > .6 and not first:
            for place in (2, 6, 10, 14) if index % 2 else (2, 5, 8, 11, 14):
                for tone in tones[1:3]: note('guitar', start + place * step, tone, .34 + .12 * power, step * .9)
        for place, interval, strength in ((0, 0, 1.), (6, 7, .78), (8, 0, .84), (11, 7, .66), (14, 12, .72)) if power > .5 else ((0, 0, .8),):
            if last and place > 6: continue
            note('bass', start + place * step, low + interval, strength * (.5 + .16 * power), step * (2.4 if power > .5 else 13), .003)
        for tone in tones[:3]: note('pad', start, tone - 12, .3, bar * .98)
        if first and power < .9 and number != 8: groove = .3
        else: groove = power
        for place in range(16):
            at = start + place * step
            if last and place > 8: break
            if groove > .4: note('drums', at + (step * .09 if place % 2 else 0), 82, (.5 if place % 4 == 2 else .3) * (.5 + .4 * groove), .05)
            if groove > .5 and place in (0, 8): note('drums', at, 36, .52 * groove + .1, .1, .002)
            if groove > .66 and place in (6, 14): note('drums', at, 36, .22 * groove, .1, .002)
            if groove > .5 and place in (4, 12): note('drums', at, 37, .36 * groove + .06, .1, .002)
            if groove > .62 and place in (3, 6, 10, 13): note('drums', at, [63, 64, 62, 64][(place + index) % 4], .3 * groove, .1)
            if groove > .92 and place in (4, 12): note('drums', at, 39, .3, .1, .002)
        # A short rise announces a fuller scene.
        if after > power + .12 or (index % 8 == 7 and not last):
            for place, key in ((12, 64), (13, 63), (14, 63), (15, 62)): note('drums', start + place * step, key, .4 + .05 * (place - 12), .1, .003)
    # Last bar: the chord of rest, ringing under the brand.
    rest = [root - 24, root - 12, root, root + 4, root + 7, root + 12, root + 16, root + 19]
    for index, key in enumerate(rest[2:]): note('lead', sign + index * step * .75, key + (12 if lead == 108 else 0), .62 - index * .03, 1.6, .002)
    note('bass', sign, rest[0], .72, 1.7, 0); note('drums', sign, 36, .5, .1, 0); note('drums', sign, 82, .5, .1, 0)
    for key in rest[2:6]: note('pad', sign, key - 12, .34, 1.7, 0)
    length = duration + .02
    # Each part is brought to a set loudness, so that the balance does not depend on the soundfont.
    def part(name, program, target, place=0., **more):
        return pan(balance(play(soundfont, tracks[name], program, length, **more), target), place)
    mix = part('lead', lead, -20., -.22) + part('answer', 11 if lead == 12 else 12, -25.5, .38) + part('guitar', 24, -26., .3) + part('bass', 33, -21.5)
    mix += sg.sosfilt(sg.butter(1, 2600, fs=RATE, output='sos'), part('pad', 89, -28.), axis=0)
    drums = part('drums', 0, -22.5, bank=128, channel=9); air = sg.sosfilt(sg.butter(1, 5200, 'hp', fs=RATE, output='sos'), drums, axis=0)
    mix = room(mix, 1.5, 3, .22) + room(drums + .8 * air, .7, 5, .12)
    mix = sg.sosfilt(sg.butter(2, 42, 'hp', fs=RATE, output='sos'), mix, axis=0)
    fade = int(.55 * RATE); mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5; begin = int(.02 * RATE); mix[:begin] *= np.linspace(0, 1, begin)[:, None]
    return (mix / np.abs(mix).max() * .8).astype(np.float32)
