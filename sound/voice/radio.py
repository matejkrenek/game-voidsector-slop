"""How pilots end a message on the radio, now and then: "roger", "copy that", "over"... game/sign-offs.js plays them.

Speech is made by flite, WORLD gives it the flat pitch of a machine, then it goes through a cheap transmitter.
Needs: apt install flite ffmpeg, pip install numpy scipy soundfile pyworld
Run: python3 sound/voice/radio.py
"""
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import pyworld
import soundfile
from scipy.signal import butter, resample_poly, sosfilt

RATE = 44100
# file: words, voice of flite, pitch at the start and end in Hz
WORDS = {
    'roger': ('roger', 'rms', 104, 92),
    'roger-that': ('roger that', 'awb', 118, 104),
    'roger-over': ('roger, over', 'slt', 176, 160),
    'copy': ('copy that', 'rms', 98, 90),
    'copy-over': ('copy, over', 'awb', 112, 98),
    'over': ('over', 'slt', 182, 158),
    'out': ('over and out', 'rms', 102, 84),
    'ten-four': ('ten four', 'awb', 120, 100),
}


def machine(text, voice, start, end):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        subprocess.run(['flite', '-voice', voice, '-t', text, '-o', f.name], check=True)
        x, rate = soundfile.read(f.name)
    loud = np.flatnonzero(np.abs(x) > np.abs(x).max() * 0.01)
    x = np.ascontiguousarray(x[loud[0]:loud[-1]])
    f0, times = pyworld.harvest(x, rate)
    flat = np.where(f0 > 0, np.linspace(start, end, len(f0)), 0)
    spectrum, noise = pyworld.cheaptrick(x, f0, times, rate), pyworld.d4c(x, f0, times, rate)
    y = pyworld.synthesize(flat, spectrum, noise, rate)
    return resample_poly(y, RATE, rate)


def transmitter(x, seed):
    x = np.concatenate([np.zeros(int(0.04 * RATE)), x, np.zeros(int(0.08 * RATE))]) / np.abs(x).max()
    band = butter(3, [420, 2500], 'band', fs=RATE, output='sos')
    y = np.tanh(3.2 * sosfilt(band, x))
    hiss = sosfilt(butter(1, [500, 2000], 'band', fs=RATE, output='sos'), np.random.default_rng(seed).normal(size=len(x)))
    held = y[(np.arange(len(y)) // 6) * 6]  # few samples, as the voices of sound/radio.js have
    y = sosfilt(butter(4, 2700, fs=RATE, output='sos'), 0.6 * y + 0.4 * held) + 0.035 * hiss
    edge = int(0.012 * RATE)
    y[:edge] *= np.linspace(0, 1, edge)
    y[-edge:] *= np.linspace(1, 0, edge)
    return y / np.sqrt((y ** 2).mean()) * 0.2


if __name__ == '__main__':
    folder = Path(__file__).with_name('radio')
    folder.mkdir(exist_ok=True)
    for i, (name, (text, voice, start, end)) in enumerate(WORDS.items()):
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            y = np.clip(transmitter(machine(text, voice, start, end), i), -0.95, 0.95)
            soundfile.write(f.name, y, RATE)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-c:a', 'libvorbis', '-q:a', '3', str(folder / f'{name}.ogg')], check=True)
        print(name, round(len(y) / RATE, 2), 's, peak', round(float(np.abs(y).max()), 2))
