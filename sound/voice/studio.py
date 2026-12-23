"""The voice of the studio logo: a synthetic voice says "slop", "it", "haaard" on the slams of ui/studio.js.

Speech is made by flite (voice rms), WORLD takes it apart and puts it back with the flat pitch of a machine and a long "a", then it goes through metal.
Needs: apt install flite ffmpeg, pip install numpy scipy soundfile pyworld
Run: python3 sound/voice/studio.py
"""
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import pyworld
import soundfile
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

RATE = 44100
STEP = 0.005  # s, one frame of WORLD
LENGTH = 4.2
# word: when its vowel begins (the slam), pitch at the start and end in Hz, how many times longer its vowel is
WORDS = [('slop', 0.3, 165, 150, 1.25), ('it', 0.95, 165, 160, 1.3), ('hard', 1.55, 165, 110, 11)]


def speak(text):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        subprocess.run(['flite', '-voice', 'rms', '-t', text, '-o', f.name], check=True)
        x, rate = soundfile.read(f.name)
    loud = np.flatnonzero(np.abs(x) > np.abs(x).max() * 0.006)
    return np.ascontiguousarray(x[loud[0]:loud[-1]]), rate


def machine(text, start, end, long):
    """The word with a flat pitch and a longer vowel. Returns the wave and the time at which its vowel begins."""
    x, rate = speak(text)
    f0, times = pyworld.harvest(x, rate, frame_period=STEP * 1000)
    spectrum, noise = pyworld.cheaptrick(x, f0, times, rate), pyworld.d4c(x, f0, times, rate)
    energy = spectrum.sum(axis=1) * (f0 > 0)
    vowel = np.flatnonzero(energy > energy.max() * 0.12)
    first, last = vowel[0], vowel[-1]
    # The middle of the vowel is stretched, its edges keep the consonants readable
    a, b = first + (last - first) * 0.2, first + (last - first) * 0.5
    frames = np.concatenate([np.arange(0, a), np.linspace(a, b, int((b - a) * long)), np.arange(b, len(f0) - 1)])
    i = frames.astype(int)
    pitch = np.where((f0[i] > 0) & (i <= last), np.linspace(start, end, len(i)), 0)
    # A smaller throat: the spectrum moves up
    bins = np.arange(spectrum.shape[1])
    deep = np.array([np.exp(np.interp(bins * 1.0, bins, np.log(row))) for row in spectrum[i]])
    voices = [pyworld.synthesize(np.ascontiguousarray(pitch * k), np.ascontiguousarray(deep), np.ascontiguousarray(noise[i]), rate, STEP * 1000) for k in (1, 1.008, 0.5)]
    n = min(map(len, voices))
    low = sosfilt(butter(2, 500, fs=rate, output='sos'), voices[2][:n])
    louder = np.interp(np.arange(n) / rate / STEP, np.arange(len(i)), np.where(pitch > 0, 1, 1.6))  # consonants stand out
    full = np.interp(np.arange(n) / rate / STEP, np.arange(len(i)), i >= first)  # a single voice until the vowel, so that an H stays an H
    y = voices[0][:n] + full * (0.6 * voices[1][:n] + 0.25 * low)
    y = resample_poly(y * louder, RATE, rate)
    return y / np.abs(y).max(), first * STEP


def metal(x):
    t = np.arange(len(x)) / RATE
    ringing = x * np.sin(2 * np.pi * 61 * t)
    pipe = x.copy()
    for ms, back in ((4.3, 0.5), (6.1, 0.4)):  # two short pipes
        n = int(ms / 1000 * RATE)
        for i in range(n, len(pipe), n):
            j = min(len(pipe), i + n)
            pipe[i:j] += back * pipe[i - n:i][:j - i]
    pipe /= np.abs(pipe).max()
    clear = sosfilt(butter(1, 1500, 'high', fs=RATE, output='sos'), x)  # what tells words apart is quiet and high
    y = 0.8 * x + 1.6 * clear + 0.2 * ringing + 0.22 * pipe
    return np.tanh(1.6 * y / np.abs(y).max())


def hall(seconds):
    rng, t = np.random.default_rng(7), np.arange(int(seconds * RATE)) / RATE
    tail = rng.normal(size=len(t)) * np.exp(-t * 4.2 / seconds)
    return sosfilt(butter(2, [180, 4200], 'band', fs=RATE, output='sos'), tail)


def make():
    dry = np.zeros(int(LENGTH * RATE))
    for text, at, start, end, long in WORDS:
        x, vowel = machine(text, start, end, long)
        x = metal(np.concatenate([x, np.zeros(2000)]))
        i = max(0, int((at - vowel) * RATE))
        x = x[:len(dry) - i] / np.abs(x).max()
        dry[i:i + len(x)] += x
    wet = fftconvolve(dry, hall(1.5))[:len(dry)]
    out = dry + 0.2 * wet / np.abs(wet).max()
    out *= np.minimum(1, (LENGTH - np.arange(len(out)) / RATE) / 0.3)
    return out / np.abs(out).max() * 0.9


if __name__ == '__main__':
    target = Path(__file__).with_name('studio.ogg')
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        soundfile.write(f.name, make(), RATE)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-c:a', 'libvorbis', '-q:a', '5', str(target)], check=True)
