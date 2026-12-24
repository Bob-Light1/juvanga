"""Local speech tools: speaking (Supertonic 3), hearing (Whisper), placing words in time and small voice treatments."""
import dataclasses, hashlib, json, os, pathlib, re, unicodedata
import numpy as np
import scipy.signal as sg
import soundfile as sf

RATE = 48000
# Who speaks. Changing an entry only regenerates the sentences concerned.
CAST = {
    'narrator': {'engine': 'supertonic', 'voice': 'F3', 'speed': .92, 'steps': 10},
    'user': {'engine': 'supertonic', 'voice': 'F3', 'speed': .95, 'steps': 10},
    'bot': {'engine': 'supertonic', 'voice': 'M1', 'speed': .88, 'steps': 10},
}
FIRST_SEED = 11
# Takes chosen by hand, sentence by sentence, where the automatic choice left something to the ear.
CHOSEN = {
    'Dans ce cours, vous allez apprendre à travailler avec un assistant i a : chatte-gépété, ou Claude.': 18,      # no pause in the middle of « un assistant i a »
    'Bienvenue. Ce cours gratuit vous apprend à utiliser chatte-gépété ou Claude pour des tâches de bureau : rédiger, reformuler, résumer, organiser.': 53,      # clear « bureau »
    'À retenir : Juvanga n’est affilié ni à open a i, qui édite chatte-gépété, ni à Anthropic, qui édite Claude.': 46,      # clear « open a i »
    'Et les limite : ce qu’il ne faut pas inventer, comme un nom de responsable, une heure de fin ou un motif.': 46,      # « nom de responsable », not « nombre »
}
THREADS = int(os.environ.get('STUDIO_THREADS', '3'))


@dataclasses.dataclass
class Take:
    sound: np.ndarray
    key: str
    text: str
    errors: float = 1.
    heard: str = ''


# --- Sound helpers -----------------------------------------------------------------------------------------------
def envelope(sound, step=.01):
    size = int(RATE * step); count = int(np.ceil(len(sound) / size))
    return np.sqrt(np.mean(np.pad(sound, (0, count * size - len(sound))).reshape(count, size) ** 2, 1))
def trim(sound, keep=.04, floor_db=-42):
    level = envelope(sound); loud = np.nonzero(level > level.max() * 10 ** (floor_db / 20))[0]
    if not len(loud): return sound
    first, last = max(0, int((loud[0] * .01 - keep) * RATE)), min(len(sound), int(((loud[-1] + 1) * .01 + keep + .05) * RATE))
    cut = sound[first:last].copy(); ramp = int(.012 * RATE); cut[:ramp] *= np.linspace(0, 1, ramp); tail = int(.05 * RATE); cut[-tail:] *= np.linspace(1, 0, tail) ** 2
    return cut
def shorten_pauses(sound, longest=.34, floor_db=-40):
    """Long silences inside a sentence are brought back to a natural length."""
    level = envelope(sound); quiet = level < level.max() * 10 ** (floor_db / 20); keep = np.ones(len(sound), bool); start = None
    for index, silent in enumerate([*quiet, False]):
        if silent and start is None: start = index
        elif not silent and start is not None:
            if (index - start) * .01 > longest and start > 0:
                extra = (index - start) * .01 - longest; middle = (start + index) / 2 * .01
                keep[int((middle - extra / 2) * RATE):int((middle + extra / 2) * RATE)] = False
            start = None
    return sound[keep]
def loudness(sound):
    import pyloudnorm
    return pyloudnorm.Meter(RATE, block_size=min(.4, len(sound) / RATE * .9)).integrated_loudness(sound.astype(np.float64))
def level_to(sound, target):
    out = sound * 10 ** ((target - loudness(sound)) / 20); peak = np.abs(out).max()
    return (out * min(1, .89 / peak)).astype(np.float32)
def polish(sound):
    """Clears the rumble, adds a little presence and evens the level, as on any studio voice."""
    sound = sg.sosfilt(sg.butter(2, 75, 'hp', fs=RATE, output='sos'), sound)
    low, high = (sg.sosfiltfilt(sg.butter(1, band, 'bp', fs=RATE, output='sos'), sound) for band in ([170, 420], [2600, 5200]))
    sound = sound + .10 * low + .16 * high
    smooth = np.maximum(sg.sosfiltfilt(sg.butter(1, 9, fs=RATE, output='sos'), np.abs(sound)), 1e-5); reference = np.percentile(smooth, 88)
    gain = np.minimum((smooth / reference) ** -.32, 1.6); gain[smooth < reference * .06] = 1.
    return (sound * sg.sosfiltfilt(sg.butter(1, 12, fs=RATE, output='sos'), gain)).astype(np.float32)
def robot(sound):
    """The assistant: same clarity, with a light metallic double."""
    t = np.arange(len(sound)) / RATE; out = sound.astype(np.float64).copy()
    for delay, depth, speed, gain in ((.009, .0012, .7, .42), (.0145, .0016, 1.1, .3)):
        position = np.arange(len(sound)) - (delay + depth * np.sin(2 * np.pi * speed * t)) * RATE; out += gain * np.interp(position, np.arange(len(sound)), sound, left=0)
    out = sg.sosfilt(sg.butter(2, [150, 7600], 'bp', fs=RATE, output='sos'), out)
    return (out / np.abs(out).max() * np.abs(sound).max()).astype(np.float32)


# --- Speaking ----------------------------------------------------------------------------------------------------
class Speaker:
    def __init__(self, models, cache):
        self.models, self.cache, self.engines, self.styles = pathlib.Path(models), pathlib.Path(cache), {}, {}
        self.cache.mkdir(parents=True, exist_ok=True)
    def _supertonic(self, text, cast, seed):
        from supertonic import TTS
        engine = self.engines.get('supertonic') or self.engines.setdefault('supertonic', TTS(model_dir=str(self.models / 'supertonic-3'), auto_download=False, intra_op_num_threads=THREADS))
        style = self.styles.get(cast['voice']) or self.styles.setdefault(cast['voice'], engine.get_voice_style(cast['voice']))
        np.random.seed(seed)
        wav, _ = engine.synthesize(text, voice_style=style, lang='fr', total_steps=cast['steps'], speed=cast['speed'])
        return np.asarray(wav).squeeze(), 44100
    def take(self, text, voice, seed):
        cast = CAST[voice]; key = hashlib.sha256(json.dumps([text, cast, seed, 4], sort_keys=True).encode()).hexdigest()[:20]; file = self.cache / f'{key}.wav'
        if not file.exists():
            sound, rate = getattr(self, f"_{cast['engine']}")(text, cast, seed)
            divisor = np.gcd(rate, RATE); sound = sg.resample_poly(sound.astype(np.float64), RATE // divisor, rate // divisor)
            sf.write(file.with_suffix('.part.wav'), level_to(shorten_pauses(trim(polish(sound))), -19.), RATE, subtype='PCM_16'); file.with_suffix('.part.wav').rename(file)
        return Take(sf.read(file, dtype='float32')[0], key, text)


# --- Placing words on the voice ------------------------------------------------------------------------------------
def weight(word):
    """Roughly how many sounds a word has: the expected share of a sentence it lasts."""
    heard = re.sub(r'ou|on|an|en|in|un|ch|gn|ai|eu|au', 'x', ''.join(sounds(word)))
    return max(1.4, len(heard) + .8 * len(re.findall(r"[a-z]['’]", word.lower())))
def place(sound, words, hints, step=.01):
    """Start and end of each word, in order. The recogniser is often a few tenths of a second off on short words, so its
    times are weighed against two facts: how long each word should last, and where the voice comes back after a pause."""
    level = envelope(sound, step); loud = level > np.percentile(level, 95) * .07; frames = np.arange(len(loud) + 1)
    silent, runs = 0, []
    for frame, voiced in enumerate(loud):
        # A closed « t » leaves the same silence as a pause, but almost no voice comes after it.
        if voiced and silent >= 9 and loud[frame:frame + 14].sum() >= 9: runs.append(frame)
        silent = 0 if voiced else silent + 1
    first, last = np.nonzero(loud)[0][[0, -1]]; spoken = np.concatenate([[0], np.cumsum(loud)])
    back = np.zeros(len(frames), int)          # the last return of the voice at or before each frame
    for frame in runs: back[frame:] = frame
    expected = np.array([weight(word) for word in words]); expected = expected * (spoken[-1] / expected.sum())
    reach = min(260, len(frames)); best = np.where(np.abs(frames - first) <= 1, 0., 1e6); path = []
    for index in range(1, len(words) + 1):
        ends = np.full(1, last + 1) if index == len(words) else frames
        starts = ends[:, None] - np.arange(1, reach)[None, :]; valid = starts >= 0; starts = np.maximum(starts, 0)
        lasts = spoken[ends][:, None] - spoken[starts]; ideal = expected[index - 1]
        cost = best[starts] + np.minimum(((lasts - ideal) / (.4 * ideal + 3)) ** 2, 9) + 1e6 * ~valid
        returned = back[ends][:, None]; cost += (.8 if ' ' in words[index - 1] else 5) * ((returned > starts) & (ends[:, None] > returned))      # a pause inside a word, natural only in « i a » or « quinze heures »
        if index < len(words):
            hint = hints[index][0] / step; paused = (back[ends] == ends) & (ends > 0)
            cost += (np.minimum(np.abs(ends - hint), 32) / 9 + 6. * ~np.append(loud, False)[ends] - (1.5 if re.search(r'[,;:.!?…]$', words[index - 1]) else .3) * paused)[:, None]
        choice = cost.argmin(1); path.append(starts[np.arange(len(ends)), choice]); best = cost[np.arange(len(ends)), choice]
    marks = [last + 1]
    for step_back in reversed(path): marks.append(int(step_back[marks[-1]] if len(step_back) > 1 else step_back[0]))
    marks.reverse(); spans = []
    for begin, finish in zip(marks, marks[1:]):
        voiced = np.nonzero(loud[begin:finish])[0]
        spans.append([round(begin * step, 3), round((begin + (voiced[-1] + 1 if len(voiced) else finish - begin)) * step, 3)])
    return spans


# --- Faults that the recogniser forgives and a listener does not ---------------------------------------------------
# Words that rightly end with a hissing sound. After any other one, a hiss before a pause is a last letter read aloud: « observez-zz ».
HISSING = re.compile(r'(?:[cgsxz]es?|ches?|[sx]tes?|sques?|[aiou]f|[fv]es?|phes?|[tpck]res?|[cgs]ent|vent|mars|marsse|fils|sens|plus|tous|bus|us|six|dix|index|os|as)$')
# Words respelled so that their last consonant is heard, without the vowel that may follow: « marsse-euh ».
CRISP = re.compile(r'^(?:marsse|limite)$')
# « ChatGPT » is spelled « chatte-gépété » for the voice, which may still swallow the « t » (« chat j’ai pété ») or add a vowel after it.
# Its outline: ch, a, closed t, g, é, closed p, é, closed t, é.
NAME, OUTLINE = 'chatte-gépété', re.compile(r'[sh]{6,}~*V{5,15}[~.]{3,}[sh]{0,5}~*V{0,6}[sh]{5,}~*V{5,}[~.]{3,}[sh]?~*V{5,}[~.]{4,}[sh]{0,9}~*V{4,}')
def outline(sound):
    """The voice drawn with one letter every 10 ms: V vowel, s sharp hiss, h breath or « r », ~ faint, . silence."""
    size, hop = int(.02 * RATE), int(.01 * RATE); tones, _, waves = sg.stft(sound, RATE, nperseg=size, noverlap=size - hop, boundary=None, padded=False)
    high, low = (10 * np.log10((np.abs(waves) ** 2)[(tones >= first) & (tones < last)].sum(0) + 1e-12) for first, last in ((4500, 11000), (100, 4000))); top = np.percentile(low, 97)
    return ''.join('.' if max(hiss, voice) < -38 else 's' if hiss - voice > 8 else 'h' if hiss - voice > -14 else 'V' if voice > -16 else '~' for hiss, voice in zip(high - top, low - top))
def endings(drawn, text):
    """Each word written before a pause, with the outline of the voice up to that pause."""
    pauses = [(found.start() / len(drawn), drawn[:found.start()]) for found in re.finditer(r'[~.]{8,}|$', drawn) if found.start() > 10]
    phrases = [phrase for phrase in re.split(r'(?<=[,.;:!?])\s+', text) if re.search(r'\w', phrase)]; total, at = sum(map(len, phrases)), 0
    for phrase in phrases:
        at += len(phrase); place, before = pauses[-1] if at == total else min(pauses, key=lambda pause: abs(pause[0] - at / total))
        # A pause heard far from the written one is a breath in the middle of a phrase: it proves nothing.
        if at == total or abs(place - at / total) < max(.09, 25 / len(drawn)): yield re.sub(r'\W+$', '', phrase).split()[-1].lower(), before.rstrip('~.')
def faults(sound, text):
    """What to count against a take, beside the words misheard. 0 when nothing would catch the ear."""
    drawn = outline(sound); count = 0.
    for word, before in endings(drawn, text):
        # Measured on 578 sentences: a last letter read aloud hisses for 110 ms or more, a « t » let go for 70 ms at most.
        read_aloud = re.search(r'[sh]*$', before)[0].count('s') > 8 and not HISSING.search(word)
        if read_aloud or CRISP.search(word) and re.search(r'[sh]~?V{4,}$', before): count += .5
    # « Faites critiquer » has the same outline as the name, elsewhere in the sentence.
    heard = [found.start() / len(drawn) for found in OUTLINE.finditer(drawn)]
    return count + .25 * any(min((abs(found.start() / len(text) - at) for at in heard), default=1) > .12 for found in re.finditer(NAME, text))


# --- Hearing -----------------------------------------------------------------------------------------------------
UNITS = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split()
TENS = {2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante', 8: 'quatre-vingt'}
def spell(number):
    if number < 20: return UNITS[number]
    if number < 100:
        ten, unit = divmod(number, 10)
        if ten in (7, 9): return f'{TENS[ten - 1]} {UNITS[10 + unit]}'
        return TENS[ten] + (f' {UNITS[unit]}' if unit else '')
    if number < 1000: return (f'{UNITS[number // 100]} ' if number >= 200 else '') + 'cent' + (f' {spell(number % 100)}' if number % 100 else '')
    return (f'{spell(number // 1000)} ' if number >= 2000 else '') + 'mille' + (f' {spell(number % 1000)}' if number % 1000 else '')
# The same sounds, as the recogniser likes to write them. « claude.i » stays wrong: the address would be another one.
SPELLINGS = ((r"\b(?:t[\s'’-]?)?(?:ch|sh)at(?:te)?[\s-]?(?:gpt|gépété)", 'chatgpt'), (r'\bcloud\b', 'claude'), (r'\bmars\b', 'marsse'), (r'\bopen\W*ai\b', 'open a i'), (r'\bwww\.', ''), (r'\.(?=(?:com|i)\b)', ' point '), (r'\.ai\b', ' point a i'),
    (r'\be-?mails?\b|\bimèle\b', 'imel'), (r'\bmails?\b|\bmèle\b', 'mel'), (r'\bentre[\s-]*croch\w*', 'entre crochets'), (r'\bnoms?\b', 'non'))
def sounds(text):
    """Words reduced to roughly how they sound, so that spelling variants do not count as errors."""
    text = text.lower(); text = re.sub(r'(\d)[\s\u00a0\u202f](\d{3})\b', r'\1\2', text); text = re.sub(r'(\d+)\s*h\b', r'\1 heures', text)
    text = re.sub(r'\d+', lambda found: f" {spell(int(found[0]) % 1000000) if found[0][0] != '0' else ' '.join(UNITS[int(digit)] for digit in found[0])} ", text).replace('œ', 'e').replace('%', ' pour cent ')
    text = re.sub(r'\bi\.?\s?a\b', 'ia', text); text = re.sub(r"[cdjlmnst]['’]|qu['’]", ' ', text)
    text = ''.join(letter for letter in unicodedata.normalize('NFD', text) if not unicodedata.combining(letter))
    words = []
    for word in re.sub(r'[^a-z]+', ' ', text).split():
        for pattern, value in ((r'ph', 'f'), (r'qu|q|ck|c(?=[aou]|$)', 'k'), (r'c(?=[eiy])|ss|sc(?=[ei])', 's'), (r'eaux?|aux?|os?$|ot$', 'o'), (r'ent$|es?$|ts?$|ds?$|s$|x$|p$', ''), (r'ez$|er$|ai[st]?$|ee?$', 'e'), (r'ain|ein|in(?![ae])', 'in'), (r'(.)\1', r'\1'), (r'y', 'i'), (r'h', '')): word = re.sub(pattern, value, word)
        if word: words.append(word)
    return words
def compared(text):
    """Script and hearing, brought to the same spellings before their sounds are compared."""
    text = text.lower()
    for pattern, value in SPELLINGS: text = re.sub(pattern, value, text)
    return sounds(text)
def errors_by_sentence(sentences, heard):
    """Share of wrong words in each sentence, when several were transcribed in one go."""
    a, owner = [], []
    for index, sentence in enumerate(sentences): words = compared(sentence); a += words; owner += [index] * len(words)
    b = compared(heard); table = np.zeros((len(a) + 1, len(b) + 1), int); table[:, 0] = np.arange(len(a) + 1); table[0] = np.arange(len(b) + 1)
    for i, x in enumerate(a, 1):
        for j, y in enumerate(b, 1): table[i, j] = min(table[i - 1, j] + 1, table[i, j - 1] + 1, table[i - 1, j - 1] + (x != y))
    wrong, i, j = np.zeros(len(sentences)), len(a), len(b)
    while i or j:
        if i and j and table[i, j] == table[i - 1, j - 1] + (a[i - 1] != b[j - 1]): wrong[owner[i - 1]] += a[i - 1] != b[j - 1]; i -= 1; j -= 1
        elif i and table[i, j] == table[i - 1, j] + 1: wrong[owner[i - 1]] += 1; i -= 1
        else: wrong[owner[max(0, i - 1)]] += 1; j -= 1
    return [float(count / max(1, owner.count(index))) for index, count in enumerate(wrong)]
def word_errors(expected, heard):
    a, b = compared(expected), compared(heard)
    if ''.join(a) == ''.join(b): return 0.
    row = np.arange(len(b) + 1)
    for i, x in enumerate(a, 1):
        previous = row.copy(); row[0] = i
        for j, y in enumerate(b, 1): row[j] = min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (x != y))
    return row[-1] / max(1, len(a))

class Listener:
    def __init__(self, models, cache):
        self.models, self.cache, self.last, self.model = pathlib.Path(models), pathlib.Path(cache), (None, None, 0), None
    def _load(self):
        """The recogniser is loaded only when a sentence was never heard before."""
        if self.model: return
        from faster_whisper import WhisperModel
        from faster_whisper.tokenizer import Tokenizer
        from faster_whisper.transcribe import get_suppressed_tokens
        self.model = WhisperModel(str(self.models / 'whisper-small-int8'), device='cpu', compute_type='int8', cpu_threads=THREADS)
        self.tokenizer = Tokenizer(self.model.hf_tokenizer, True, task='transcribe', language='fr')
        self.silent = list(get_suppressed_tokens(self.tokenizer, [-1]))
    def _listen(self, take):
        """One pass of the recogniser over a take, kept for the alignment that usually follows."""
        if self.last[0] != take.key:
            from faster_whisper.audio import pad_or_trim
            self._load()
            features = self.model.feature_extractor(self._slow(take.sound))
            self.last = (take.key, self.model.encode(pad_or_trim(features)), features.shape[-1])
        return self.last[1:]
    @staticmethod
    def _slow(sound): return sg.resample_poly(sound, 1, 3).astype(np.float32)
    def _notes(self, take): return self.cache / f'{take.key}.json'
    def judge(self, take):
        notes = json.loads(self._notes(take).read_text()) if self._notes(take).exists() else {}
        if 'heard' not in notes:
            notes['heard'] = self._transcribe(take); self._notes(take).write_text(json.dumps(notes, ensure_ascii=False))
        take.heard = notes['heard']; take.errors = word_errors(take.text, take.heard) + faults(take.sound, take.text)
        return take
    def judge_together(self, takes, longest=27.):
        """The recogniser always works on half a minute, so short sentences are first checked several at a time. Those heard
        as written are settled; the others are left to `best_take`, which listens to them alone."""
        groups, room = [], 0.
        for take in takes:
            notes = json.loads(self._notes(take).read_text()) if self._notes(take).exists() else {}
            if 'heard' in notes: continue
            seconds = len(take.sound) / RATE + .6
            if not groups or room + seconds > longest: groups.append([]); room = 0.
            groups[-1].append(take); room += seconds
        for group in groups:
            silence = np.zeros(int(.6 * RATE), np.float32); together = np.concatenate([part for take in group for part in (take.sound, silence)])
            heard = self._transcribe(Take(together, '+'.join(take.key for take in group), ''))
            for take, errors in zip(group, errors_by_sentence([take.text for take in group], heard)):
                if errors <= .001: self._notes(take).write_text(json.dumps({'heard': take.text, 'together': True}, ensure_ascii=False))
    def _transcribe(self, take):
        # Without a limit on repetition, « zéro zéro zéro » sends the recogniser round in circles.
        self._load(); prompt = self.model.get_prompt(self.tokenizer, [], without_timestamps=True)
        found = self.model.model.generate(self._listen(take)[0], [prompt], beam_size=2, max_length=self.model.max_length, no_repeat_ngram_size=6, suppress_blank=True, suppress_tokens=self.silent)[0]
        return self.tokenizer.decode(found.sequences_ids[0]).strip()
    def best_take(self, speaker, text, voice, tries):
        """The first take that is heard as written, without a fault; otherwise the closest one. A fault earns more attempts."""
        if text in CHOSEN: return self.judge(speaker.take(text, voice, CHOSEN[text]))
        best = None
        for attempt in range(max(tries, 8)):
            if attempt >= tries and not faults(best.sound, text): break
            take = self.judge(speaker.take(text, voice, FIRST_SEED + attempt * 7))
            if best is None or take.errors < best.errors - 1e-6: best = take
            if best.errors <= .001: break
        return best
    def align(self, take, spoken):
        """Start and end of each script word, in seconds."""
        notes = json.loads(self._notes(take).read_text()) if self._notes(take).exists() else {}
        if notes.get('words') != spoken:
            encoded, frames = self._listen(take)
            found = self.model.find_alignment(self.tokenizer, [self.tokenizer.encode(' ' + ' '.join(spoken))], encoded, frames)[0]
            # Letters carry the times: recogniser words and script words are cut differently.
            times = []
            for piece in found:
                letters = [letter for letter in piece['word'] if not letter.isspace()]
                times += [(piece['start'] + (piece['end'] - piece['start']) * index / max(1, len(letters)), piece['start'] + (piece['end'] - piece['start']) * (index + 1) / max(1, len(letters))) for index in range(len(letters))]
            spans, at = [], 0
            for word in spoken:
                size = len(re.sub(r'\s', '', word)); part = times[at:at + size]; at += size
                spans.append([float(part[0][0]), float(part[-1][1])] if part else [spans[-1][1] if spans else 0., spans[-1][1] if spans else 0.])
            notes.update(words=spoken, spans=spans); self._notes(take).write_text(json.dumps(notes, ensure_ascii=False))
        return place(take.sound, spoken, notes['spans'])
