# The band of places.py and bosses.py: notes written as text, more instruments and drums. Everything is computed, no samples
#   chords 'Fmaj9 Dm9'     one per bar
#   tune   'a4/6 c5/2 r/8 | ...'   note/length in sixteenths, r is a rest, every bar must be full
#   pattern 'x..5'         one letter per sixteenth, x is full strength, 1 to 9 weaker, a dot is silence
import re, sys, zlib
from functools import lru_cache
from multiprocessing import Pool
import numpy as np
from soundtrack import SR, hz, saw, pulse, env, low, high, render
from scipy.signal import butter, sosfilt

NOTES = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
KINDS = {'': [0, 4, 7], 'm': [0, 3, 7], '5': [0, 7, 12], 'm7': [0, 3, 7, 10], '7': [0, 4, 7, 10], 'maj7': [0, 4, 7, 11], 'm9': [0, 3, 7, 10, 14], '9': [0, 4, 7, 10, 14],
         'maj9': [0, 4, 7, 11, 14], '6': [0, 4, 7, 9], '7b9': [0, 4, 7, 10, 13], 'm7b5': [0, 3, 6, 10], 'sus': [0, 5, 7], 'dark': [0, 1, 7, 12], 'cold': [0, 3, 6, 13]}
def pitch(name): return NOTES[name[0].lower()] + (name[1:2] == '#') - (name[1:2] == 'b')
def midi(name): return pitch(name) + 12 * (int(name[-1]) + 1)
def chord(text):
    root, kind = re.fullmatch(r'([A-G][#b]?)(.*)', text).groups()
    return pitch(root), KINDS[kind]
def band(x, f, q): return sosfilt(butter(1, [f * (1 - .5 / q), f * (1 + .5 / q)], 'band', fs=SR, output='sos'), x)
def secs(n): return np.arange(n) / SR
def power(ch): return 0 if ch == '.' else 1 if ch == 'x' else int(ch) / 10

class Score:
    def __init__(s, id, bpm, chords, steps=16):   # steps = sixteenths in a bar: 16 is 4/4, 12 is 3/4, 14 is 7/8
        s.id, s.beat, s.steps, s.step = id, 60 / bpm, steps, 15 / bpm
        s.chords = [chord(c) for c in chords.split()]
        s.bars = len(s.chords); s.n = round(s.bars * steps * s.step * SR); s.stems = {}
        s.rng = np.random.default_rng(zlib.crc32(id.encode()))
    def put(s, stem, at, wave, pan=0, vol=1):   # at in sixteenths from the start, the end of the loop continues at its beginning
        out = s.stems.setdefault(stem, np.zeros((s.n, 2))); i = round(at * s.step * SR) % s.n; a = (pan + 1) * np.pi / 4
        while len(wave):
            part = wave[:s.n - i]; out[i:i + len(part), 0] += part * np.cos(a) * vol; out[i:i + len(part), 1] += part * np.sin(a) * vol
            wave = wave[len(part):]; i = 0
    def echo(s, stem, at, wave, pan=0, vol=1, gap=3, keep=.4, times=4):
        for e in range(times): s.put(stem, at + e * gap, wave, pan if not e else (.6 if e % 2 else -.6) * (1 if pan <= 0 else -1), vol * keep ** e)

    def tune(s, stem, sound, text, start=0, vol=.2, pan=0, gap=3, keep=.35, times=4, shift=0, swing=0):
        for b, bar in enumerate(text.split('|')):
            at = 0
            for item in bar.split():
                name, length = item.split('/'); length = int(length)
                if name != 'r':
                    late = swing if at % 4 == 2 else 0
                    s.echo(stem, (start + b) * s.steps + at + late, sound(midi(name) + shift, length * s.step), pan, vol, gap, keep, times)
                at += length
            assert at == s.steps, f'{s.id} {stem} bar {start + b}: {at} of {s.steps}'
    def comp(s, stem, sound, pattern, lo, bars=None, vol=.1, long=1.0, spread=.5, strum=0, only=None):   # whole chords in a rhythm
        for b in bars or range(s.bars):
            r, c = s.chords[b]; pat = pattern[(b * s.steps) % len(pattern):][:s.steps]; notes = sorted(lo + (r + k - lo) % 12 for k in (c[1:] if only == 'upper' else c))
            hits = [i for i, ch in enumerate(pat) if ch != '.']
            for h, i in enumerate(hits):
                length = ((hits[h + 1] if h + 1 < len(hits) else s.steps) - i) * s.step * long
                for k, m in enumerate(notes): s.put(stem, b * s.steps + i + k * strum, sound(m, length), (k / max(1, len(notes) - 1) - .5) * 2 * spread, vol * power(pat[i]))
    def line(s, stem, sound, pattern, lo, bars=None, vol=.4, long=.95):   # bass: 1 root, 5 fifth, 8 octave, 3 third, 7 seventh, 2 half a tone above, 4 tritone
        for b in bars or range(s.bars):
            r, c = s.chords[b]; pat = pattern[(b * s.steps) % len(pattern):][:s.steps]; root = lo + (r - lo) % 12
            hits = [i for i, ch in enumerate(pat) if ch != '.']
            for h, i in enumerate(hits):
                m = root + {'1': 0, '5': c[2] if len(c) > 2 else 7, '8': 12, '3': c[1], '7': 10, '2': 1, '4': 6}[pat[i]]
                s.put(stem, b * s.steps + i, sound(m, min(((hits[h + 1] if h + 1 < len(hits) else s.steps) - i), 8) * s.step * long), 0, vol)
    def run(s, stem, sound, pattern, lo, bars=None, vol=.15, long=1.5, gap=3, keep=.4, times=4, spread=.4):   # arpeggio: digits are notes of the chord going up
        for b in bars or range(s.bars):
            r, c = s.chords[b]; pat = pattern[(b * s.steps) % len(pattern):][:s.steps]; notes = sorted(lo + (r + k - lo) % 12 for k in c)
            for i, ch in enumerate(pat):
                if ch != '.': k = int(ch); s.echo(stem, b * s.steps + i, sound(notes[k % len(notes)] + 12 * (k // len(notes)), s.step * long), spread * np.sin(i * 1.7), vol, gap, keep, times)
    def groove(s, kit, bars=None, vol=1, swing=0, **voices):   # drums: a voice of the kit = its pattern
        for name, pattern in voices.items():
            sound, level, pan = kit[name]
            for b in bars or range(s.bars):
                for i in range(s.steps):
                    p = power(pattern[(b * s.steps + i) % len(pattern)])
                    if p: s.put('drums', b * s.steps + i + (swing if i % 4 == 2 else 0) + s.rng.normal(0, .015), sound, pan, vol * level * p * s.rng.uniform(.9, 1))
    def hit(s, kit, name, *bars, at=0, vol=1):
        sound, level, pan = kit[name]
        for b in bars: s.put('drums', b * s.steps + at, sound, pan, level * vol)
    def duck(s, stems, depth=.5, every=4, k=18):
        t = (np.arange(s.n) / SR / s.step) % every * s.step; g = 1 - depth * np.exp(-t * k)
        for x in stems: s.stems[x] *= g[:, None]

# Instruments: sound(midi, seconds) -> wave. A note is computed once
def sound(f): return lru_cache(None)(f)
noise = np.random.default_rng(11)
def vibrato(m, n, rate=5.3, depth=.005, after=.25, glide=0):   # phase in turns
    t = secs(n); return np.cumsum(hz(m) * (1 + depth * np.minimum(1, t / after) * np.sin(2 * np.pi * rate * t)) * 2 ** (-glide / 12 * np.exp(-t * 22))) / SR
def sines(p, levels): return sum(a * np.sin(2 * np.pi * k * p) for k, a in levels)

@sound
def strings(m, sec):
    n = int((sec + .8) * SR); return low(sum(saw(hz(m), n, d) for d in (-9, 0, 8)), 1500) * env(n, min(.6, sec / 3), .8) * .5
@sound
def bright(m, sec):   # short stab of saws
    n = int((sec + .1) * SR); return low(sum(saw(hz(m), n, d) for d in (-14, -5, 6, 13)), 3600) * env(n, .004, .09, .35, 9) * .4
@sound
def piano(m, sec):   # electric piano
    n = int((min(sec, 2.5) + .3) * SR); t = secs(n); p = hz(m) * t
    return (np.sin(2 * np.pi * p + 1.3 * np.exp(-t * 5) * np.sin(2 * np.pi * p)) + .12 * np.sin(2 * np.pi * 14 * p) * np.exp(-t * 28)) * np.exp(-t * 1.6) * env(n, .003, .25)
@sound
def vibes(m, sec):
    n = int((sec + 1) * SR); t = secs(n); p = hz(m) * t
    return (np.sin(2 * np.pi * p) + .22 * np.sin(2 * np.pi * 4 * p) * np.exp(-t * 6) + .06 * np.sin(2 * np.pi * 10 * p) * np.exp(-t * 20)) * np.exp(-t * 1.7) * (1 - .25 * (1 + np.sin(2 * np.pi * 5.4 * t)) / 2) * env(n, .002, .7)
@sound
def flute(m, sec):
    n = int((sec + .12) * SR); p = vibrato(m, n, 5, .005, .5); breath = band(noise.normal(0, 1, n), min(hz(m) * 2, 9000), 2) * .10
    return (sines(p, [(1, 1), (2, .28), (3, .14), (4, .04)]) + breath) * env(n, .05, .12)
@sound
def nylon(m, sec):   # plucked string: higher partials fade sooner
    n = int((min(sec, 1.6) + .15) * SR); t = secs(n); f = hz(m)
    return sum(np.sin(2 * np.pi * k * f * t) * np.sin(np.pi * k * .23) / k * np.exp(-t * (2.2 + 1.1 * k)) for k in range(1, 12) if k * f < 9000) * env(n, .002, .12)
@sound
def clav(m, sec):
    n = int((min(sec, .3) + .04) * SR); return high(low(pulse(hz(m), n, .18), 3800), 250) * env(n, .001, .03, .1, 14)
@sound
def whistle(m, sec):   # soft synth lead with a slide into the note
    n = int((sec + .25) * SR); p = vibrato(m, n, 5, .004, .35, .7); return (sines(p, [(1, 1), (2, .3), (3, .22), (5, .06)])) * env(n, .02, .25, .75, 3)
@sound
def horn(m, sec):   # low brass opening as it swells
    n = int((sec + .3) * SR); p = vibrato(m, n, 4.6, .003, .6); x = sum(np.sin(2 * np.pi * k * p) / k for k in range(1, 22) if k * hz(m) < 9000); a = np.minimum(1, secs(n) / .14)
    return (low(x, 500) * (1 - a) + low(x, 1900) * a) * env(n, .05, .3)
@sound
def choir(m, sec):
    n = int((sec + .6) * SR); x = sum(np.interp(vibrato(m + d, n, r, .006, .3) % 1, [0, 1], [-1, 1]) for d, r in ((-.09, 4.7), (.02, 5.3), (.1, 5.9)))
    return (sum(band(x, f, q) * a for f, q, a in ((620, 5, 1), (1080, 7, .7), (2650, 9, .28))) + low(x, 350) * .25) * env(n, min(.25, sec / 3), .55)
@sound
def organ(m, sec):
    n = int((sec + .06) * SR); p = hz(m) * secs(n); return sines(p, [(k, a) for k, a in ((.5, .5), (1, 1), (2, .8), (3, .35), (4, .5), (6, .2), (8, .3)) if k * hz(m) < 12000]) * env(n, .008, .06) * .45
@sound
def guitar(m, sec):   # distorted, root with a fifth
    n = int((sec + .05) * SR); x = sum(saw(hz(m + k), n, d) for k in (0, 7) for d in (-7, 6)); x = np.tanh(high(x, 110) * (2.2 + 2 * np.exp(-secs(n) * 9))); return high(low(low(x, 4200), 5200), 90) * env(n, .002, .04) * .5
@sound
def scream(m, sec):   # distorted solo
    n = int((sec + .15) * SR); p = vibrato(m, n, 5.8, .009, .3, 1); x = np.tanh(3 * sum(np.sin(2 * np.pi * k * p) / k for k in range(1, 14) if k * hz(m) < 10000)); return low(x, 4200) * env(n, .008, .14) * .6
@sound
def chip(m, sec, w=.25):
    n = int((sec + .02) * SR); p = vibrato(m, n, 6.5, .006, .2); return low(np.where(p % 1 < w, 1.0, -1.0) - (2 * w - 1), 9000) * env(n, .001, .02, .55, 7) * .6
@sound
def chip8(m, sec): return chip(m, sec, .125)
@sound
def pluck(m, sec):
    n = int((sec + .15) * SR); x = pulse(hz(m), n, .3); t = np.exp(-secs(n) * 16); return (low(x, 5200) * t + low(x, 1100) * (1 - t)) * env(n, .002, .1, .05, 7)
@sound
def bell(m, sec):
    n = int((sec + 2.5) * SR); t = secs(n); return sum(a * np.sin(2 * np.pi * hz(m) * k * t) * np.exp(-t * d) for k, a, d in ((.5, .5, .7), (1, 1, 1), (1.19, .5, 1.4), (1.5, .4, 1.8), (2, .6, 2), (2.74, .3, 3.2), (4.1, .2, 5))) * env(n, .002, .5)
@sound
def ping(m, sec):   # sonar
    n = int(3 * SR); t = secs(n); return np.sin(2 * np.pi * hz(m) * t + .6 * np.exp(-t * 7) * np.sin(2 * np.pi * hz(m) * 2.01 * t)) * np.exp(-t * 2.4) * env(n, .004, .6)
@sound
def ghost(m, sec):   # far voice that slides in and trembles
    n = int((sec + 1.5) * SR); p = vibrato(m, n, 4.3, .009, 1.5, 1.5); return sines(p, [(1, 1), (2, .16), (3, .07)]) * env(n, min(1.2, sec / 2), 1.8)
@sound
def upright(m, sec):   # soft round bass
    n = int((sec + .08) * SR); t = secs(n); p = hz(m) * t; return (np.sin(2 * np.pi * p) + .45 * np.sin(4 * np.pi * p) * np.exp(-t * 5) + .2 * np.sin(6 * np.pi * p) * np.exp(-t * 9)) * env(n, .006, .08, .45, 3)
@sound
def funk(m, sec):
    n = int((sec + .03) * SR); x = saw(hz(m), n, phase=0) + pulse(hz(m), n, .4); t = np.exp(-secs(n) * 13); return (low(x, 2600) * t + low(x, 500) * (1 - t) + np.sin(2 * np.pi * hz(m) * secs(n)) * .6) * env(n, .003, .03, .6, 6) * .6
@sound
def reese(m, sec):   # restless bass of detuned saws
    n = int((sec + .04) * SR); x = saw(hz(m), n, -22) + saw(hz(m), n, 21) + saw(hz(m), n, 3); return (np.tanh(low(x, 950) * 1.3) + np.sin(2 * np.pi * hz(m) * secs(n)) * .7) * env(n, .004, .04) * .6
@sound
def acid(m, sec):
    n = int((sec + .02) * SR); x = saw(hz(m), n, phase=0); t = np.exp(-secs(n) * 17); y = low(x, 3200) * t + low(x, 420) * (1 - t) + band(x, 900, 4) * t * 1.5; return (np.tanh(y * 2.4) * .7 + np.sin(2 * np.pi * hz(m) * secs(n)) * .5) * env(n, .002, .02)
@sound
def growl(m, sec):
    n = int((sec + .12) * SR); t = secs(n); p = hz(m) * t; return np.tanh(2.2 * np.sin(2 * np.pi * p + (2.4 + np.sin(2 * np.pi * 3.1 * t)) * np.sin(2 * np.pi * p)) + np.sin(2 * np.pi * p)) * env(n, .015, .1) * .7
@sound
def drone(m, sec):
    n = int((sec + 4) * SR); t = secs(n); p = hz(m) * t; return (np.sin(2 * np.pi * p) + .5 * np.sin(2 * np.pi * (p + .11 * t)) + .3 * np.sin(4 * np.pi * p + np.sin(2 * np.pi * .13 * t)) + low(saw(hz(m), n), 260) * .5) * env(n, 2.5, 4)

# Drums
def wood(sec): return secs(int(sec * SR))
def white(t): return noise.normal(0, 1, len(t))
def boom(sec, f, drop, fall, fade): t = wood(sec); return np.sin(2 * np.pi * (f * t + drop / fall * (1 - np.exp(-t * fall)))) * np.exp(-t * fade)
def metal(sec, fs, fade): t = wood(sec); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * fade * (1 + i * .35)) for i, f in enumerate(fs)) / len(fs) * 2
_t = wood(.34); SNARE = low(high(white(_t), 900), 8500) * np.exp(-_t * 15) * .5 + np.sin(2 * np.pi * 188 * _t) * np.exp(-_t * 24) * .6
_t = wood(.5); BIG = np.tanh(low(high(white(_t), 500), 7000) * np.exp(-_t * 9) * .9 + np.sin(2 * np.pi * 165 * _t) * np.exp(-_t * 16))
_t = wood(.09); HAT = high(white(_t), 7500) * np.exp(-_t * 60)
_t = wood(.35); OPEN = high(white(_t), 7000) * np.exp(-_t * 11)
_t = wood(.06); SHAKE = high(white(_t), 5500) * np.sin(np.pi * _t / .06) ** 2
_t = wood(2.4); CRASH = high(white(_t), 3500) * np.exp(-_t * 2.6)
_t = wood(.25); CLAP = band(white(_t), 1500, 1.2) * (np.exp(-_t * 22) + sum(np.exp(-np.maximum(0, _t - d) * 180) * (_t >= d) for d in (0, .012, .024)))
_t = wood(.25); BRUSH = band(white(_t), 3500, .8) * np.exp(-_t * 14) * np.minimum(1, _t / .01)
KICK = np.tanh((boom(.42, 46, 152, 32, 8.5) + high(np.pad(white(wood(.02)), (0, int(.42 * SR) - int(.02 * SR))), 2000) * .15) * 1.6)
HARD = np.tanh(boom(.4, 50, 260, 38, 8) * 3.2)
KIT = {   # voice: wave, level, position
    'kick': (KICK, .75, 0), 'hard': (HARD, .7, 0), 'soft': (boom(.3, 52, 60, 30, 11), .7, 0), 'snare': (SNARE, .8, 0), 'big': (BIG, .8, 0), 'clap': (CLAP, .7, .1), 'brush': (BRUSH, .6, .15),
    'hat': (HAT, .28, .25), 'open': (OPEN, .22, .25), 'shaker': (SHAKE, .2, -.35), 'crash': (CRASH, .3, -.2), 'ride': (metal(.5, (3150, 4270, 5430, 7110), 7), .12, .35),
    'rim': (metal(.09, (1700, 2480), 60), .4, -.25), 'tom': (boom(.45, 80, 70, 14, 8), .6, .3), 'low': (boom(.6, 58, 55, 12, 6), .75, -.3), 'taiko': (np.tanh(boom(1.1, 48, 60, 16, 3.6) * 2) , .8, 0),
    'anvil': (metal(.7, (820, 1377, 2210, 3170, 4630), 8), .4, .4), 'pipe': (metal(.4, (410, 655, 1130, 1790), 11), .45, -.45), 'tick': (metal(.05, (2900, 4100), 90), .3, .5)
}

def main(songs, levels):   # python3 <file>.py <folder> [song ...]
    out, wanted = (sys.argv[1:2] or ['.'])[0], sys.argv[2:]
    with Pool() as pool: pool.starmap(perform, [(f, out, *levels.get(f.__name__, ({}, {}))) for f in songs if not wanted or f.__name__ in wanted], chunksize=1)
def perform(f, out, levels, wet): render(f(), out, levels, wet)
