"""Sound effects, all synthesised here. Pitched ones follow the key of the lesson's music (pentatonic steps).

    make(name, step=0, length=None, root=65, seed=0) -> stereo array at 48 kHz, already at its place in the mix
"""
import numpy as np
import scipy.signal as sg

RATE = 48000
PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
hertz = lambda key: 440 * 2 ** ((key - 69) / 12)
clock = lambda seconds: np.arange(int(seconds * RATE)) / RATE
def tone(root, step, octave=1): return hertz(root + 12 * octave + PENTATONIC[int(step) % len(PENTATONIC)])
def band(sound, low, high, order=2): return sg.sosfilt(sg.butter(order, [low, min(high, 23000)], 'bp', fs=RATE, output='sos'), sound)
def pluck(frequency, seconds=.5, bright=.35, decay=9., attack=.002):
    """A struck wooden bar: the fourth harmonic fades quickly, as on a balafon."""
    t = clock(seconds); body = np.sin(2 * np.pi * frequency * t) * np.exp(-decay * t) + bright * np.sin(2 * np.pi * frequency * 3.98 * t) * np.exp(-decay * 3.4 * t) + bright * .35 * np.sin(2 * np.pi * frequency * 9.2 * t) * np.exp(-decay * 8 * t)
    return body * np.minimum(1, t / attack)
def bell(frequency, seconds=1.5, decay=3.2):
    t = clock(seconds); return sum(gain * np.sin(2 * np.pi * frequency * ratio * t) * np.exp(-decay * speed * t) for ratio, gain, speed in ((1, 1, 1), (2.0, .5, 1.5), (3.01, .24, 2.3), (4.23, .12, 3.6))) * np.minimum(1, t / .003)
def click(chance, low, high, seconds=.03, decay=220.): t = clock(seconds); return band(chance.standard_normal(len(t)), low, high) * np.exp(-decay * t)
def thump(high, low, seconds=.26, decay=13.): t = clock(seconds); pitch = low + (high - low) * np.exp(-t * 34); return np.sin(2 * np.pi * np.cumsum(pitch) / RATE) * np.exp(-decay * t) * np.minimum(1, t / .0015)
def air(chance, seconds, path, width=.55, shape=None):
    """Moving air: noise whose colour travels along path (times 0..1, frequencies)."""
    size = 1024; noise = chance.standard_normal(int(seconds * RATE) + size); f, t, z = sg.stft(noise, RATE, nperseg=size, noverlap=size * 3 // 4)
    place = np.clip(t / seconds, 0, 1); centre = np.exp(np.interp(place, [p for p, _ in path], [np.log(v) for _, v in path]))
    z = z * np.exp(-.5 * ((np.log(np.maximum(f, 20))[:, None] - np.log(centre)[None]) / width) ** 2)
    out = sg.istft(z, RATE, nperseg=size, noverlap=size * 3 // 4)[1][:int(seconds * RATE)]; at = np.linspace(0, 1, len(out))
    out = out * (np.sin(np.pi * at ** .8) ** 1.5 if shape is None else shape(at)); return out / (np.abs(out).max() + 1e-9)
def plus(first, second):
    out = np.zeros(max(len(first), len(second))); out[:len(first)] += first; out[:len(second)] += second; return out
def lay(seconds, *parts):
    out = np.zeros(int(seconds * RATE))
    for at, sound, gain in parts:
        first = int(at * RATE); piece = sound[:len(out) - first]; out[first:first + len(piece)] += piece * gain
    return out


def _swish(c, step, length, root): return air(c, .36, [(0, 500), (.45, 2600), (1, 900)]), -21
def _sweep(c, step, length, root): return lay(1.5, (0, air(c, .7, [(0, 300), (.5, 2400), (1, 700)], .7), .8), *[(.14 + .05 * i, bell(tone(root, s, 2), 1.1, 5), .1) for i, s in enumerate((0, 2, 3, 5))]), -17
def _rise(c, step, length, root): return lay(1.6, (0, air(c, 1.0, [(0, 260), (1, 3400)], .7, lambda x: x ** 1.4 * np.minimum(1, (1 - x) * 9)), .7), (.75, bell(tone(root, 5, 1), .85, 5), .22)), -19
def _fly(c, step, length, root): return air(c, max(.7, length or 1.2), [(0, 700), (.4, 2100), (1, 1100)], .5, lambda x: np.sin(np.pi * x) ** 1.1 * (1 + .25 * np.sin(38 * x))), -22
def _pop(c, step, length, root): f = tone(root, step); t = clock(.17); return np.sin(2 * np.pi * np.cumsum(f * (1 - .42 * np.exp(-t * 60))) / RATE) * np.exp(-26 * t) * np.minimum(1, t / .002) + .25 * pluck(f * 2, .17, .2, 40), -18
def _step(c, step, length, root): return pluck(tone(root, step), .4), -20
def _tickup(c, step, length, root): return pluck(tone(root, step + 3, 1), .55, .3, 8), -19
def _success(c, step, length, root): return lay(1.1, (0, pluck(tone(root, 2, 1), .5), .8), (.09, pluck(tone(root, 3, 1), .6), .9), (.18, pluck(tone(root, 5, 1), .9, .35, 6), 1.), (.18, bell(tone(root, 5, 2), .9, 6), .16)), -16
def _chime(c, step, length, root): return lay(2.1, *[(.075 * i, bell(tone(root, s, 1), 1.7, 3), .5) for i, s in enumerate((0, 2, 3, 5, 7))]), -18
def _signature(c, step, length, root): return lay(2.2, *[(at, plus(pluck(hertz(root + key), 1.3, .4, 4), .35 * bell(hertz(root + key + 12), 1.5, 3)), gain) for at, key, gain in ((0, 7, .7), (.17, 12, .8), (.34, 16, .85), (.6, 19, 1.))]), -13
def _shimmer(c, step, length, root): return lay(1.2, *[(c.uniform(0, .5), bell(tone(root, c.integers(0, 8), 3), .6, 9), .3) for _ in range(9)]), -25
def _cheer(c, step, length, root): return lay(1.9, (0, thump(260, 90, .16, 24), .8), (0, click(c, 900, 7000, .09, 60), .9), *[(.05 + c.uniform(0, .9), bell(tone(root, c.integers(0, 9), 2), .6, 9), .16) for _ in range(16)], (.02, air(c, .9, [(0, 4200), (1, 1600)], .6, lambda x: np.exp(-3.6 * x)), .3)), -16
def _doubt(c, step, length, root): t = clock(.46); f = tone(root, 0, 0) * 2 ** (np.interp(t, [0, .14, .4], [0, 0, 7]) / 12); wave = np.sin(2 * np.pi * np.cumsum(f) / RATE); return (wave + .25 * np.sin(4 * np.pi * np.cumsum(f) / RATE)) * np.sin(np.pi * np.clip(t / .46, 0, 1)) ** .7 * (1 + .1 * np.sin(2 * np.pi * 7 * t)), -20
def _wrong(c, step, length, root): return lay(.5, (0, plus(pluck(hertz(root - 1), .22, .5, 15), .5 * thump(240, 150, .2, 18)), 1.), (.13, plus(pluck(hertz(root - 6), .34, .5, 11), .5 * thump(190, 110, .28, 14)), 1.)), -18
def _impact(c, step, length, root): return lay(.5, (0, thump(170, 52, .42, 9), 1.), (0, click(c, 200, 3200, .05, 90), .5), (0, pluck(tone(root, 0, 0), .4, .3, 10), .25)), -14
def _stamp(c, step, length, root): return lay(.42, (0, thump(210, 70, .3, 14), 1.), (0, click(c, 500, 6500, .06, 70), 1.1), (.012, air(c, .16, [(0, 2600), (1, 900)], .8, lambda x: np.exp(-7 * x)), .5)), -13
def _block(c, step, length, root): return lay(.2, (0, pluck(640 * 2 ** (int(step) / 12), .12, .5, 42), 1.), (0, click(c, 800, 5000, .015, 320), .4)), -19
def _snap(c, step, length, root): return lay(.18, (0, click(c, 1400, 6500, .03, 260), 1.), (.004, pluck(tone(root, step, 1), .15, .2, 34), .5)), -20
def _tap(c, step, length, root): return lay(.16, (0, click(c, 900, 5200, .02, 300), .8), (0, thump(330, 170, .1, 40), .8)), -18
def _switch(c, step, length, root): return lay(.3, (0, click(c, 1500, 7000, .02, 330), .9), (.07, click(c, 700, 4200, .03, 240), 1.), (.07, thump(260, 120, .16, 26), .8)), -15
def _lock(c, step, length, root): return lay(.5, (0, click(c, 2200, 8000, .02, 260), .7), (.09, click(c, 900, 4600, .04, 150), 1.), (.09, thump(230, 96, .24, 17), .9), (.09, bell(1480, .3, 18), .12)), -15
def _shutter(c, step, length, root): return lay(.34, (0, click(c, 1800, 9000, .035, 170), 1.), (.075, click(c, 1100, 6500, .05, 120), .9), (.075, thump(180, 90, .1, 34), .3)), -16
def _paper(c, step, length, root): t = np.linspace(0, 1, int(.34 * RATE)); rustle = np.interp(t, np.linspace(0, 1, 26), c.uniform(.15, 1, 26)); return band(c.standard_normal(len(t)), 1300, 8200) * rustle * np.sin(np.pi * t ** .6) ** 1.2, -25
def _marker(c, step, length, root): t = np.linspace(0, 1, int(.38 * RATE)); squeak = np.interp(t, np.linspace(0, 1, 12), c.uniform(.5, 1, 12)); return (band(c.standard_normal(len(t)), 2100, 5600) + .1 * np.sin(2 * np.pi * np.cumsum(2300 + 500 * t) / RATE)) * squeak * np.sin(np.pi * t) ** .8, -27
def _pen(c, step, length, root): size = max(.4, length or 1.); t = np.linspace(0, 1, int(size * RATE)); hand = np.abs(np.sin(2 * np.pi * np.cumsum(np.interp(t, np.linspace(0, 1, 14), c.uniform(3.2, 6.4, 14))) / RATE)) ** 1.6; return band(c.standard_normal(len(t)), 2600, 7800) * hand * np.minimum(1, np.minimum(t, 1 - t) * 14), -27
def _key(c, step, length, root): return lay(.09, (0, click(c, 1500 + c.uniform(-200, 400), 6200, .022, 280), .9), (.002, thump(300 + c.uniform(-40, 40), 190, .06, 60), .5)), -28
def _tick(c, step, length, root): return lay(.12, (0, pluck(2250, .06, .4, 90), .7), (0, click(c, 2600, 9000, .012, 400), .7)), -21
def _dice(c, step, length, root): return lay(.42, *[(at + c.uniform(0, .02), pluck(c.uniform(700, 1250), .07, .6, 64), c.uniform(.5, 1)) for at in (0, .07, .13, .2, .3)]), -21
def _scan(c, step, length, root): t = clock(max(.7, length or .9)); x = t / t[-1]; f = 520 * 2 ** (1.3 * np.sin(np.pi * x)); return (np.sin(2 * np.pi * np.cumsum(f) / RATE) * .6 + air(c, len(t) / RATE, [(0, 1200), (.5, 3600), (1, 1200)], .4) * .5) * np.sin(np.pi * x) * (1 + .3 * np.sin(2 * np.pi * 15 * t)), -25
def _stream(c, step, length, root): size = max(.4, length or 1.); return lay(size + .1, *[(at + c.uniform(0, .016), pluck(tone(root, c.integers(0, 6), 2), .05, .2, 90), c.uniform(.3, 1)) for at in np.arange(0, size, .058)]), -30
def _send(c, step, length, root): return lay(.5, (0, air(c, .3, [(0, 700), (1, 3600)], .5), .5), (.12, pluck(tone(root, 3, 1), .3, .25, 13), .8), (.18, pluck(tone(root, 5, 1), .3, .25, 13), .8)), -19
def _receive(c, step, length, root): return lay(.6, (0, bell(tone(root, 3, 1), .4, 9), .8), (.1, bell(tone(root, 1, 1) * 1.4983, .5, 8), .8)), -20


def make(name, step=0, length=None, root=65, seed=0):
    chance = np.random.default_rng(seed); sound, peak = globals()[f'_{name}'](chance, step, length, root)
    tail = min(len(sound) // 4, int(.03 * RATE)); sound[-tail:] *= np.linspace(1, 0, tail)
    sound = sound / (np.abs(sound).max() + 1e-9) * 10 ** ((peak + 6) / 20); place = 0. if name in ('impact', 'signature', 'chime', 'stamp') else chance.uniform(-.35, .35)
    return np.stack([sound * np.cos((place + 1) * np.pi / 4), sound * np.sin((place + 1) * np.pi / 4)], 1).astype(np.float32) * 1.414
NAMES = sorted(name[1:] for name, value in list(globals().items()) if name.startswith('_') and callable(value) and not name.startswith('__'))
