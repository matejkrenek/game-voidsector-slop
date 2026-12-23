# Original soundtrack: notes and synthesizers, no samples. Run: python3 soundtrack.py <folder> (needs numpy, scipy and ffmpeg)
# Here are the menu, the flight and the first boss, places.py and bosses.py add the rest with the instruments from band.py
# A song is a seamless loop of equally long stems <song>-<stem>.ogg: everything wraps around the end of the loop
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
CHORDS = {'m': [0, 3, 7, 10], 'M': [0, 4, 7, 11], 's': [0, 5, 7, 12], '9': [0, 3, 7, 14]}

class Song:
    def __init__(s, id, bpm, chords):
        s.id, s.beat = id, 60 / bpm
        s.chords = [(int(c[:-1]), CHORDS[c[-1]]) for c in chords.split()]   # one chord per bar, MIDI root + kind
        s.bars = len(s.chords); s.n = round(s.bars * 4 * s.beat * SR); s.stems = {}
    def put(s, stem, at, wave, pan=0, vol=1):   # at in beats
        out = s.stems.setdefault(stem, np.zeros((s.n, 2))); i = (int(at * s.beat * SR) + np.arange(len(wave))) % s.n; a = (pan + 1) * np.pi / 4
        np.add.at(out, (i, 0), wave * np.cos(a) * vol); np.add.at(out, (i, 1), wave * np.sin(a) * vol)

def saw(f, n, detune=0, phase=None):
    t = np.arange(n) / SR; p = (rng.random() if phase is None else phase) + f * 2 ** (detune / 1200) * t; x = p % 1; d = f / SR; y = 2 * x - 1
    a = x < d; y[a] -= -(1 - x[a] / d) ** 2; b = x > 1 - d; y[b] -= (1 - (1 - x[b]) / d) ** 2
    return y
def pulse(f, n, w=.5): return (saw(f, n, phase=0) - saw(f, n, phase=w)) * .5
def env(n, a, r, hold=1.0, decay=0):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.minimum(1, np.maximum(0, n / SR - t) / r)
    return e * (hold + (1 - hold) * np.exp(-t * decay)) if decay else e
def low(x, f, q=2): return sosfilt(butter(q, min(f, 20000), 'low', fs=SR, output='sos'), x, axis=0)
def high(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x, axis=0)
def sweep(x, f0, f1, k):   # a cheap moving filter: fades between fixed ones
    t = np.arange(len(x)) / SR; m = np.exp(-t * k); return low(x, f0) * m + low(x, f1) * (1 - m)

def pads(s, lo, cut, vol=.1):
    for b, (r, c) in enumerate(s.chords):
        n = int((4 * s.beat + .9) * SR)
        for i, k in enumerate(c):
            m = r + k
            while m < lo: m += 12
            for d in (-9, 0, 8): s.put('pad', b * 4, low(saw(hz(m), n, d), cut) * env(n, .7, .9), pan=d / 14, vol=vol)
def bass(s, pat, cut=900, vol=.5, oct=0):
    for b, (r, _) in enumerate(s.chords):
        for i, ch in enumerate(pat):
            if ch == '.': continue
            m = 36 + (r - 36) % 12 + oct + {'1': 0, '5': 7, '8': 12}[ch]; m -= 12 if m > 43 + oct else 0; n = int(s.beat * .25 * .95 * SR * (2 if pat[(i + 1) % 16] == '.' else 1))
            x = saw(hz(m), n, phase=0) * .6 + pulse(hz(m), n, .3) * .4 + np.sin(2 * np.pi * hz(m) * np.arange(n) / SR) * .7
            s.put('bass', b * 4 + i / 4, sweep(x, cut * 3, cut * .5, 14) * env(n, .003, .02), vol=vol * (1 if i % 4 == 0 else .8))
def arp(s, pat, lo, vol=.16, echo=.45, duty=.25):
    for b, (r, c) in enumerate(s.chords):
        for i in range(16):
            k = pat[i % len(pat)]
            if k == '.': continue
            m = r + c[int(k) % 4] + 12 * (int(k) // 4)
            while m < lo: m += 12
            n = int(.32 * SR); x = low(pulse(hz(m), n, duty), 4200) * env(n, .002, .05, .1, 11)
            for e in range(4): s.put('arp', b * 4 + i / 4 + e * .75, x, pan=[-.3, .5, -.6, .3][e], vol=vol * echo ** e)
def lead(s, notes, vol=.2):   # (bar, beat, length, midi)
    for b, at, l, m in notes:
        n = int((l * s.beat + .25) * SR); t = np.arange(n) / SR; v = 1 + .004 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .4)
        p = np.cumsum(hz(m) * v) / SR; x = sum(np.sin(2 * np.pi * k * p) / k ** 1.25 for k in range(1, 9)) * env(n, .03, .25, .65, 3)
        for e in range(4): s.put('lead', b * 4 + at + e * 1.5, x, pan=[0, -.5, .5, -.2][e], vol=vol * .42 ** e)
def drums(s, kick, snare, hat, vol=1):
    n = int(.42 * SR); t = np.arange(n) / SR; K = np.sin(2 * np.pi * (46 * t + 9.5 * (1 - np.exp(-t * 32)) / 2)) * np.exp(-t * 8.5) + high(rng.normal(0, 1, n), 2000) * np.exp(-t * 300) * .3
    n = int(.34 * SR); t = np.arange(n) / SR; S = low(high(rng.normal(0, 1, n), 900), 8500) * np.exp(-t * 15) * .5 + np.sin(2 * np.pi * 188 * t) * np.exp(-t * 24) * .6
    n = int(.09 * SR); t = np.arange(n) / SR; H = high(rng.normal(0, 1, n), 7500) * np.exp(-t * 60) * .3
    n = int(.4 * SR); t = np.arange(n) / SR; T = np.sin(2 * np.pi * (80 * t + 5 * (1 - np.exp(-t * 14)))) * np.exp(-t * 9)
    for b in range(s.bars):
        fill = b % 8 == 7
        for i in range(16):
            at = b * 4 + i / 4
            if kick[i] == 'x': s.put('drums', at, np.tanh(K * 1.6), vol=.75 * vol)
            if snare[i] == 'x': s.put('drums', at, S, vol=.8 * vol)
            if hat[i] != '.': s.put('drums', at, H, pan=.25 if i % 2 else -.15, vol=int(hat[i]) / 9 * vol)
            if fill and i >= 10: s.put('drums', at, T, pan=(i - 13) / 5, vol=.5 * vol)
def duck(s, stems, depth=.5):   # sidechain: pads breathe with the kick
    t = (np.arange(s.n) / SR / s.beat) % 1; g = 1 - depth * np.exp(-t * 5)
    for k in stems: s.stems[k] *= g[:, None]
def room(x, sec, wet):
    n = min(len(x), int(sec * 1.2 * SR)); t = np.arange(n) / SR; out = x.copy()
    for c in (0, 1):
        ir = np.zeros(len(x)); ir[:n] = low(high(rng.normal(0, 1, n), 250), 5200) * np.exp(-6.9 * t / sec); ir /= np.sqrt((ir ** 2).sum())
        out[:, c] += wet * np.fft.irfft(np.fft.rfft(x[:, c]) * np.fft.rfft(ir), len(x))
    return out

LEVEL = {'pad': -25, 'bass': -23, 'arp': -27, 'lead': -25, 'drums': -22}
WET = {'pad': (3, .35), 'lead': (2.6, .35), 'arp': (2.2, .3), 'bass': (.4, .04), 'drums': (.7, .12)}   # seconds of the room, its amount
def render(s, out, levels={}, wet={}):
    for k, x in s.stems.items():
        x = room(x, *{**WET, **wet}[k])
        x *= 10 ** ({**LEVEL, **levels}[k] / 20) / np.sqrt((x ** 2).mean()); x = np.tanh(x * 1.1) / 1.1
        path = os.path.join(out, f'{s.id}-{k}.ogg')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', '3', path], input=x.astype('<f4').tobytes(), check=True)
        print(path, round(len(x) / SR, 2), 's', os.path.getsize(path) // 1000, 'kB', 'peak', round(float(abs(x).max()), 2))

def compose():
    home = Song('home', 84, '45m 41M 48M 43s 45m 41M 38m 40m')
    pads(home, 57, 1300); bass(home, '1.......5.......', 500, .42); arp(home, '0.2.1.3.4.2.3.1.', 64, .13, .55, .5)
    lead(home, [(0, 0, 3, 76), (0, 3, 1, 74), (1, 0, 3, 72), (2, 0, 2, 67), (2, 2, 2, 72), (3, 0, 4, 74), (4, 0, 3, 76), (4, 3, 1, 79), (5, 0, 3, 81), (5, 3, 1, 79), (6, 0, 2, 77), (6, 2, 2, 74), (7, 0, 3.5, 71)], .16)
    void = Song('void', 112, '45m 45m 41M 41M 48M 48M 43s 43s 45m 45m 41M 41M 38m 38m 40m 40s')
    pads(void, 57, 1700, .085); bass(void, '1.111.1.1.111.8.', 1100, .42); arp(void, '0123421304213424', 69, .13, .4)
    lead(void, [(0, 0, 1.5, 69), (0, 1.5, 1.5, 72), (0, 3, 3, 76), (2, 0, 1.5, 77), (2, 1.5, 1.5, 76), (2, 3, 3, 72), (4, 0, 1.5, 79), (4, 1.5, 1.5, 76), (4, 3, 3, 72), (6, 0, 2, 74), (6, 2, 5, 79), (8, 0, 1.5, 81), (8, 1.5, 1.5, 79), (8, 3, 3, 76), (10, 0, 1.5, 77), (10, 1.5, 1.5, 81), (10, 3, 3, 84), (12, 0, 2, 81), (12, 2, 2, 77), (13, 0, 3, 74), (14, 0, 3, 76), (15, 0, 3.5, 71)], .15)
    drums(void, 'x...x...x...x.x.', '....x.......x...', '3.5.3.5.3.5.3.55'); duck(void, ['pad', 'arp'])
    boss = Song('boss', 140, '40m 40m 41M 40m 40m 43M 41M 38m 40m 40m 41M 40m 45m 43M 41M 47m')
    pads(boss, 52, 1100, .1); bass(boss, '1.11.11.1.11.185', 1500, .46); arp(boss, '0.3.4.3.0.3.5.4.', 64, .14, .35, .125)
    drums(boss, 'x.x...x.x.x..xx.', '....x.......x..x', '5555555555555555'); duck(boss, ['pad'], .35)
    return home, void, boss

if __name__ == '__main__':
    for s in compose(): render(s, sys.argv[1] if len(sys.argv) > 1 else '.')
