"""Synthesize the film's post sound: music motif, city room tone, spoon.

Everything is made here from simple DSP (plucked-string synthesis, filtered
noise), so no generated-model audio enters the film. Placement follows the
v6 sound rules: no music under the input, the question, the answer or the
replays; music returns at 2:06 and ends by 2:45.

Usage: python sound.py <out_dir>
Writes music.wav, room.wav, spoon.wav, each 165 s, 48 kHz mono, already
placed on the film timeline.
"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
FPS = 24
DUR = 165.0
N = int(SR * DUR)
rng = np.random.default_rng(7)


def t2i(sec):
    return int(round(sec * SR))


def f2s(frame):
    return frame / FPS


def save(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def fft_band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def pluck(freq, dur, bright=0.5, decay=0.996):
    """Karplus-Strong plucked string."""
    n = int(SR * dur)
    p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p)
    buf = onepole_lp(buf, 1500 + 5000 * bright)
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = decay * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    env = np.minimum(1, np.arange(n) / (0.004 * SR))
    return out * env


def drone(dur, sa):
    """Soft tanpura-like Sa-Pa drone: detuned sines with slow shimmer."""
    t = np.arange(int(SR * dur)) / SR
    x = np.zeros_like(t)
    for f, a in ((sa / 2, 0.5), (sa * 0.75, 0.35), (sa, 0.4), (sa * 1.5, 0.15), (sa * 2, 0.12)):
        for d in (-0.6, 0.6):
            x += a * np.sin(2 * np.pi * (f + d) * t + rng.uniform(0, 6.28))
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t) ** 2
    return x / np.max(np.abs(x))


def fade(x, fin, fout):
    n = len(x)
    e = np.ones(n)
    a, b = t2i(fin), t2i(fout)
    if a:
        e[:a] = np.linspace(0, 1, a) ** 2
    if b:
        e[n - b:] = np.linspace(1, 0, b) ** 2
    return x * e


def phrase(start, length, notes, sa, gain=1.0):
    """notes: list of (beat, degree) on a slow pulse; Mohanam-like scale."""
    scale = {0: 1, 1: 9 / 8, 2: 5 / 4, 4: 3 / 2, 5: 5 / 3, 7: 2, 8: 9 / 4, 9: 5 / 2}
    beat = 0.75
    y = np.zeros(t2i(length))
    for b, deg in notes:
        s = t2i(b * beat)
        if s >= len(y):
            continue
        p = pluck(sa * scale[deg], 3.0, bright=0.35, decay=0.9975)
        e = min(len(y), s + len(p))
        y[s:e] += p[: e - s]
    return y * gain


def music():
    sa = 220.0 * 2 ** (2 / 12)            # B-flat-ish Sa, warm and low
    x = np.zeros(N)

    def place(seg, at):
        a = t2i(at)
        e = min(N, a + len(seg))
        x[a:e] += seg[: e - a]

    motif = [(0, 0), (1, 2), (2, 4), (3.5, 5), (5, 4), (6, 2), (8, 1), (9, 0)]
    answer = [(0, 4), (1, 5), (2, 7), (3.5, 5), (5, 4), (6.5, 2), (8, 0)]
    # 0:00-0:20 open, gone before "How much chilli?" (0:21.5)
    a = phrase(0, 20.0, motif + [(b + 11, d) for b, d in answer], sa) + 0.18 * drone(20.0, sa)
    place(fade(a, 1.5, 4.0), 0.0)
    # 0:31-0:40 under the narrator into the title, out before the phone at 0:40
    b = phrase(0, 9.5, motif, sa, 0.9) + 0.15 * drone(9.5, sa)
    place(fade(b, 1.0, 1.5), f2s(744))
    # 2:06-2:18.5 music returns as she stops pouring, out under the plate line
    c = phrase(0, 12.5, answer + [(b + 9.5, d) for b, d in motif[:5]], sa) + 0.18 * drone(12.5, sa)
    place(fade(c, 0.4, 2.5), f2s(3024))
    # 2:40-2:45 reprise, music ends by 2:45
    d = phrase(0, 5.0, motif[:6], sa, 0.9) + 0.15 * drone(5.0, sa)
    place(fade(d, 0.3, 1.8), f2s(3840))
    return x / np.max(np.abs(x)) * 10 ** (-14 / 20)   # peaks near -14 dBFS


def room():
    """Distant city room tone: brown noise, gentle low band, slow swell."""
    x = np.zeros(N)
    w = rng.standard_normal(N)
    brown = np.cumsum(w)
    brown -= onepole_lp(brown, 0.5)
    tone = fft_band(brown, 60, 1800)
    tone /= np.max(np.abs(tone))
    tone *= 0.8 + 0.2 * np.sin(2 * np.pi * np.arange(N) / SR / 9.0)
    for a, b in ((0, 96), (2328, 2400), (3024, 3312)):     # S01, M01, M02-M06
        s, e = t2i(f2s(a)), t2i(f2s(b))
        seg = tone[s:e].copy()
        x[s:e] += fade(seg, 0.5, 0.6)
    return x * 10 ** (-30 / 20)


def spoon_turn(dur):
    """Steel spoon dragging round a steel basin: band noise with metallic
    resonances, a slow scrape envelope, a light knock at the end."""
    n = t2i(dur)
    t = np.arange(n) / SR
    noise = fft_band(rng.standard_normal(n), 900, 7000)
    env = (0.5 + 0.5 * np.sin(np.pi * t / dur)) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t) ** 2)
    scrape = noise * env
    ring = np.zeros(n)
    for f, a in ((2310, 1.0), (3980, 0.6), (5620, 0.4)):
        ring += a * np.sin(2 * np.pi * f * t) * np.exp(-t * 2.5)
    knock_at = int(n * 0.86)
    k = np.zeros(n)
    kt = np.arange(n - knock_at) / SR
    k[knock_at:] = np.sin(2 * np.pi * 2650 * kt) * np.exp(-kt * 18) + 0.5 * np.sin(2 * np.pi * 4100 * kt) * np.exp(-kt * 25)
    y = 0.6 * scrape / np.max(np.abs(scrape)) + 0.08 * ring * env + 0.5 * k
    return fade(y, 0.08, 0.25)


def spoon():
    x = np.zeros(N)
    for a, b in ((3120, 3192), (3840, 3912)):     # I06 -> M04, and the reprise
        seg = spoon_turn(f2s(b - a))
        s = t2i(f2s(a))
        x[s:s + len(seg)] += seg
    return x / np.max(np.abs(x)) * 10 ** (-20 / 20)


if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    save(out / "music.wav", music())
    save(out / "room.wav", room())
    save(out / "spoon.wav", spoon())
    print("ok")
