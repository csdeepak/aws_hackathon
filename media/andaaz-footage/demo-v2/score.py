"""The waiting pen • original instrumental for the 145 s Andaaz Se demo.
Run python score.py with NumPy installed to rebuild score.wav next to this file.
Cue positions are seconds of picture. All notes and the stereo room are synthesized.
"""
from pathlib import Path
import wave
import numpy as np

RATE = 48000
rnd = np.random.default_rng(22191)
tape = np.zeros((145 * RATE, 2), dtype=np.float32)
pi = np.pi
tau = 2 * pi
samples = lambda sec: round(sec * RATE)
sec = lambda dur: np.arange(samples(dur), dtype=np.float32) / RATE
hz = lambda midi: 440 * 2 ** ((midi - 69) / 12)


def ease(x):
    return .5 - .5 * np.cos(pi * np.clip(x, 0, 1))


def colored(n, shape):
    # Independent room/hammer spectra without a library of samples.
    f = np.fft.rfftfreq(n, 1 / RATE)
    z = np.fft.irfft(np.fft.rfft(rnd.normal(size=n)) * shape(f), n)
    return (z / np.std(z)).astype(np.float32)


def instrument(note, kind):
    """Hammer/finger strikes. Harmonics decay separately, with soundboard resonance."""
    piano = kind == "keys"
    f0 = hz(note)
    t = sec(4.9 if piano else 3.2)
    y = np.zeros_like(t)
    # Sustain comes from a detuned second string with slower energy transfer.
    body = .36 * (220 / f0) ** .26
    k = .00008 + .00009 * (f0 / 420) ** 2 if piano else .000027
    strike = rnd.uniform(.116, .155) if piano else rnd.uniform(.19, .25)
    attack = .0065 if piano else .0045
    for i in range(1, 15):
        partial = f0 * i * (1 + k * (i*i-1)) ** .5
        if partial > 4850:
            break
        placement = np.sin(i * strike * pi) / np.sin(strike * pi)
        amp = placement / i ** (1.60 if piano else 1.33)
        amp *= (1 + (.15 if piano else .38)*np.cos(i*1.3))
        amp *= rnd.uniform(.88, 1.1) / (1 + (partial / (1800 if piano else 2010)) ** 2)
        amp *= 1 + .33*np.exp(-((partial-194)/37)**2) + .19*np.exp(-((partial-393)/68)**2)
        if i == 1 and note < 45:
            amp *= .68
        life = body * (2.81 if piano else 1.79) / (1+(i-1)*(.54 if piano else .27))
        phase = tau * partial * t + rnd.uniform(-.38, .38)
        phase += (0.09 if piano else .29) * i * (1 - np.exp(-t*16))
        y += amp * (np.exp(-t/life) + .64*np.exp(-t*(15+i))) * np.sin(phase)
        if i <= 5:
            beat = tau * (partial * (.0014 if piano else .001) + .11) * t
            y += amp * (.37 if piano else .23) * np.exp(-t/(life*1.3)) * np.sin(phase+beat)
    # A very soft felt/wood component, confined to the attack.
    n = samples(.10)
    a = colored(n, lambda x: (x/420)/(1+(x/1290)**3) + .6*np.exp(-((x-230)/116)**2))
    y[:n] += (.167 if piano else .11) * a * np.exp(-t[:n]*82)
    y *= ease(t/attack) * ease((t[-1]-t)/.25)
    # Preserve the natural attack variation while balancing the bass and treble.
    return y * (.38 / np.max(np.abs(y))) * np.clip((285/f0)**.18,.72,1.22)


bank = {}


def add(start, y, gain, pan):
    i = max(0, samples(start))
    n = min(len(cue)-i, len(y))
    if n <= 0:
        return
    a = (.5 + pan/2)*pi/2
    cue[i:i+n,0] += gain*np.cos(a)*y[:n]
    cue[i:i+n,1] += gain*np.sin(a)*y[:n]


def hit(at, key, dur, gain, kind="keys", pan=0):
    idx = (kind, key)
    if idx not in bank:
        bank[idx] = instrument(key, kind)
    src = bank[idx]
    y = src[:samples(dur+.35)].copy()
    tail = min(len(y), samples(.35))
    y[-tail:] *= ease(np.linspace(1,0,tail,dtype=np.float32))
    add(at, y, gain*rnd.uniform(.97,1.03), pan + np.clip((key-60)*.006,-.10,.10))


def air(at, key, dur, gain, bend=0):
    """Breathy flute phrase with a small pitch approach and delayed vibrato."""
    t = sec(dur)
    drift = np.interp(t,np.linspace(0,dur,9),rnd.normal(0,.0014,9))
    articulation = (2**(bend/12)-1) * (1-ease(t/.15)) - .002*np.exp(-t/.09)
    vibrato = .0034 * np.sin(tau*4.98*t+.38*np.sin(8*t)) * ease((t-.19)/.34)
    phase = np.cumsum(tau*hz(key)/RATE*(1+drift+articulation+vibrato))
    y = np.sin(phase)+.20*np.sin(2*phase+.3)+.084*np.sin(3*phase-.1)+.02*np.sin(4*phase)
    breath = colored(len(t), lambda f: np.exp(-((f-1580)/890)**2))
    y += (.019+.057*np.exp(-t*8))*breath
    y *= ease(t/.14) * ease((dur-t)/min(.34,dur*.49)) * (.92+.06*np.sin(tau*4.95*t))
    add(at, y, gain*.20, .12)


def bloom(at, notes, dur, gain):
    """Low, widely spaced bowed strings as a cushion under the foreground."""
    t = sec(dur)
    e = ease(t/min(.84,.35*dur))*ease((dur-t)/min(1.36,.48*dur))
    for j, key in enumerate(notes):
        for side in (-1,1):
            y = np.zeros_like(t)
            for k in range(4):
                wobble = np.interp(t,np.linspace(0,dur,round(dur*5)+1),rnd.normal(0,.0015,round(dur*5)+1))
                variation = 1 + (k-1.5)*.0022 + wobble + .0027*np.sin(tau*rnd.uniform(4.4,5.9)*t+rnd.uniform(0,tau))
                phase = np.cumsum(tau*hz(key)/RATE*variation) + rnd.uniform(0,tau)
                y += np.sin(phase)+.24*np.sin(2*phase)+.125*np.sin(3*phase+.2)+.049*np.sin(4*phase)
            add(at, y*e, .034*gain/(1+j*.13), side*.53)


# D major. The four-note question, A B F# E, is left open until the pour.
D = [38,45,54,62,64,69]
G = [43,50,59,62,66,69]
B = [35,47,54,62,66,69]
A = [45,52,57,62,64,71]
F = [42,49,57,62,64,69]


def chord(at, notes, dur, gain, kind="keys"):
    for i,key in enumerate(notes):
        hit(at+.033*i,key,dur-.035*i,gain*(1-.07*i),kind,-.15 if kind=="nylon" else .06)


def broken(at, notes, beat, gain, pattern=0):
    figures = [
        [(0,0,.91),(.54,2,.51),(1.01,3,.65),(1.54,4,.46),(2.12,1,.69),(2.74,3,.48),(3.04,2,.39)],
        [(0,0,.88),(.46,1,.59),(.97,4,.69),(1.59,3,.38),(2.53,2,.53),(3.03,3,.39),(3.50,1,.34)],
        [(0,0,.79),(.96,2,.53),(1.54,4,.55),(2.0,1,.57),(2.99,3,.47)],
        [(0,0,.84),(.56,1,.55),(1.0,3,.53),(2.44,4,.47),(3.0,3,.46)],
    ]
    for k,i,v in figures[pattern]:
        hit(at + beat*k+rnd.uniform(-.009,.012),notes[i],beat*(2.6 if i<2 else 1.6),gain*v,"nylon",-.22)


def melody(phrase, vol=1):
    for at, key, dur, dyn in phrase:
        hit(at,key,dur,dyn*vol,"keys",.08)


def start(length):
    global cue
    cue = np.zeros((samples(length),2),dtype=np.float32)


def finish(offset, rms, release):
    """Stereo early reflections and diffuse tail with quicker treble decay."""
    n = len(cue)
    bus = cue.copy()
    send = cue.mean(axis=1)
    for ch in (0,1):
        for j, delay in enumerate((.018,.033,.043,.059,.068,.087)):
            lag = samples(delay+rnd.uniform(-.005,.005))
            bus[lag:,ch] += (.12-.013*j)*send[:-lag]
        t = sec(2.3)
        ir = colored(len(t),lambda f: (1-np.exp(-(f/160)**2))/(1+(f/1580)**2))
        ir *= ease((t-.028)/.08)*np.exp(-t*3.54)
        ir *= .49/np.sqrt(np.sum(ir**2))
        fftn = 1 << (len(ir)+n-2).bit_length()
        bus[:,ch] += np.fft.irfft(np.fft.rfft(send,fftn)*np.fft.rfft(ir,fftn),fftn)[:n]
    t = sec(n/RATE)
    bus *= (ease(t/.052)*ease((t[-1]-t)/release))[:,None]
    bus *= 10**(rms/20) / np.sqrt(np.mean(bus**2))
    tape[samples(offset):samples(offset)+n] = bus
    print(f"{offset:>3}s   RMS {rms:5.1f}   peak {20*np.log10(np.max(abs(bus))):.1f} dBFS")


# Glance at the bottle. An open E at the end of the phrase.
start(6)
chord(.03,[50,57,64],3.6,.47,"nylon")
bloom(.20,[50,57],5.8,.67)
melody([(.15,69,1.17,.92),(1.03,71,.60,.76),(1.57,66,1.54,.86),(3.1,64,2.49,.90)])
hit(2.84,43,2.01,.42,"nylon",-.22)
hit(3.65,59,1.45,.36,"nylon",-.22)
finish(2,-24.8,1.14)

# A brief, lighter answer over the notebook.
start(3)
chord(.04,[50,57,66],2.1,.56)
air(.07,69,.89,.64,-2)
air(.77,71,.51,.51)
air(1.05,66,1.72,.60,2)
finish(15,-25.1,.55)

# A conversation between nylon guitar and felted keys.
start(24.6)
beat = 60/72
for j,shape in enumerate((D,G,B,A,G,F,D)):
    broken(.06+4*beat*j,shape,beat,.81 if j<6 else .68,j%4)
    if j in (0,2,4,6):
        bloom(beat*4*j,[50,57],5.1 if j!=6 else 4.55,.55)
melody([(.32,69,1.2,.79),(1.17,71,.65,.71),(1.62,66,1.5,.78),(2.69,64,1.36,.68),
        (4.25,62,2.4,.69),(6.81,66,1.2,.66),(8.04,69,1.94,.71),(9.75,71,.66,.55),
        (10.27,69,1.16,.72),(11.49,64,1.47,.65),
        (16.36,62,1.56,.57),(17.65,64,1.42,.59),(18.95,66,1.55,.61),
        (20.17,69,1.5,.77),(21.28,66,1.85,.60),(22.4,64,1.9,.42)])
air(12.88,69,1.35,.39,-2)
air(13.93,71,.83,.35)
air(14.46,66,1.84,.36,1)
finish(25,-24.6,1.41)

# Mumbai. The same question with a hesitant cadence.
start(6.8)
bloom(0,[47,54,62],6.72,.7)
chord(.10,[47,54,62],3.1,.53,"nylon")
melody([(.57,69,1.46,.81),(1.63,71,.8,.6),(2.31,66,1.28,.65),(4.11,64,2.23,.80)])
hit(3.43,45,2.65,.54,"nylon")
hit(4.44,57,1.4,.32,"nylon")
finish(67,-25.4,1.47)

# The cup tips back. Resolution, quiet strings under the evidence, then home.
start(44)
chord(.04,[38,45,54,62],3.2,.66)
bloom(0,[50,57,66],5.05,.86)
air(.05,62,2.13,.77,-2)
melody([(.16,74,2.13,.82),(2.20,69,1.07,.55),(3.02,66,1.25,.55)])
for j,shape in enumerate((D,G,F,B,G,D,A)):
    broken(4.1+3.5*j,shape,.875,.60,2+j%2)
    bloom(4+3.5*j,shape[1:3],4.42,.48)
melody([(5.52,64,1.7,.38),(7.63,66,2,.45),(10.88,69,1.69,.4),(11.87,66,1.36,.4),
        (13.56,64,1.71,.33),(15.55,62,1.74,.38),(18.46,59,1.8,.39),(20.54,62,1.58,.40),
        (22.48,66,1.95,.48),(24.24,64,2.14,.43),(26.36,62,1.35,.42),(27.48,64,1.47,.39)])
for j,shape in enumerate((G,D,B,A)):
    broken(29+j*2.62,shape,.655,.68,j%4)
bloom(28.62,[50,59,66],4.84,.85)
bloom(32.51,[50,57,64],4.25,.79)
bloom(35.84,[45,52,62],4.44,.94)
melody([(29.16,69,1.56,.83),(30.10,71,.74,.76),(30.63,66,1.59,.86),(32.21,64,2.03,.78),
        (33.87,62,1.37,.67),(34.90,66,1.63,.74),(35.91,69,1.33,.74)])
air(35.86,69,1.12,.58,-2)
air(36.74,71,.67,.60)
air(37.18,66,1.00,.67,2)
air(37.96,64,1.44,.63)
air(39.10,62,2.21,.56)
chord(39.1,[38,45,54,62,69],4.23,.56)
bloom(38.67,[50,57,66],5.1,.68)
hit(39.42,74,4.3,.81)
finish(101,-24.1,1.88)

path = Path(__file__).with_name("score.wav")
assert np.max(abs(tape)) < .98
with wave.open(str(path), "wb") as w:
    w.setparams((2,2,RATE,0,"NONE","not compressed"))
    w.writeframes((tape*32767).round().astype("<i2").tobytes())
print(path)
