"""Assemble existing and replacement speech, room, plate and score, at 48 kHz."""
import subprocess
import wave
from pathlib import Path
import numpy as np

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
RATE=48000
N=145*RATE
# identifier, film start in seconds, speed, gaps to remove, target RMS
# The three replays are from the actual input. No synthetic assistant voice.
SPEECH=[
    ("opening",.48,1,[], -19.5), ("teach",5.16,1,[], -19.5),
    ("how",8.22,1,[], -19), ("d01",9.93,1,[], -19.5),
    ("d02",11.40,1,[], -19), ("feeling",15.27,.96,[], -20),
    ("d03",18.00,1,[], -19.5), ("talk",19.93,1.08,[], -19.3),
    ("kilo",21.76,1,[], -19.8), ("hot",23.73,1,[], -19.5),
    ("save_b",25.32,1,[], -19.3), ("recipe",30.09,1,[], -19.3),
    ("steps",35.29,1,[], -19.4), ("easy",43.15,1,[(1.76,2.36)], -19.3),
    ("more",47.97,1,[], -19.6), ("mustard",50.28,1,[], -19.1),
    ("term",54.25,1,[], -19.5),
    ("secret",58.04,1.09,[(1.16,1.77)], -19.2),
    ("palm",60.90,1,[], -19.5), ("later",67.40,1,[], -19.5),
    ("hotter",71.11,1,[], -19.3),
    ("question",76.82,1,[(2.12,2.77)], -19.3),
    ("found",90.57,.99,[(1.28,1.91)], -20),
    ("advice",96.50,1,[], -19.2),
    # v2: six short narrator lines at natural speed, one per AWS slot
    ("w01",105.05,1,[], -19.6), ("w02",108.32,1,[], -19.6),
    ("w03",113.00,1,[], -19.6), ("w04",116.05,1,[], -19.6),
    ("w05",121.00,1,[], -19.6), ("w06",126.20,1,[], -19.6),
    ("blank",131.67,.97,[], -19.8), ("stop",134.59,.95,[], -19.7),
]
INPUT={"kilo":(.69,2.58),"hot":(7.46,8.70),"term":(4,7),"palm":(16,22),"advice":(9.5,15)}

def read(p,fx="anull"):
    result=subprocess.check_output(["ffmpeg","-v","error","-i",str(p),"-vn","-af",fx,"-ac","1","-ar","48000","-f","f32le","-"])
    return np.frombuffer(result,dtype="<f4").copy()

def amp(db):
    return 10**(db/20)

def envelope(a,attack,release):
    n=min(len(a)//2,round(attack*RATE))
    m=min(len(a)//2,round(release*RATE))
    if n:a[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2
    if m:a[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2
    return a

def voice(key,speed,gaps,level):
    if key in INPUT:
        start,end=INPUT[key]
        p=ROOT/"input/andaaz-input-v1.mp4"
        fx=f"atrim={start}:{end},asetpts=PTS-STARTPTS,"
    else:
        p=(ROOT/"voices" if key in ("d01","d02","d03") else HERE/"voice")/(key+".wav")
        fx=""
    a=read(p,fx+"highpass=f=75,equalizer=f=5400:t=q:w=1.1:g=-1.6,lowpass=f=12800")
    for lo,hi in reversed(gaps):
        a=np.concatenate((envelope(a[:round(RATE*lo)],0,.006),
                          envelope(a[round(RATE*hi):],.006,0)))
    if speed!=1:
        b=subprocess.check_output(["ffmpeg","-v","error","-f","f32le","-ar","48000","-ac","1","-i","-",
            "-af",f"atempo={speed},aresample=48000","-f","f32le","-"],input=a.tobytes())
        a=np.frombuffer(b,dtype="<f4").copy()
    bins=a[:len(a)//960*960].reshape(-1,960)
    power=np.mean(bins**2,axis=1)
    rms=np.sqrt(np.mean(power[power>amp(-43)**2]))
    a*=amp(level)/rms
    return envelope(a,.003,.009)

def mix(out):
    with wave.open(str(HERE/"score.wav")) as f:
        assert f.getframerate()==RATE and f.getnframes()==N and f.getnchannels()==2
        music=np.frombuffer(f.readframes(N),dtype="<i2").reshape(-1,2).astype(np.float32)/32768
    gain=np.interp(np.arange(N)/RATE,[0,3.68,4,4.7,5.12,8,15,18,25,49.6,67,74,101,104.9,105.3,129.9,130.4,136.4,137.2,145],
        [-6,-6,-3,-3,-7,-7,-6,-6,-7,-7,-7,-7,-4,-4,-4.8,-4.8,-7,-7,-3,-3])
    music*=amp(gain[:,None])
    del gain
    # Low, continuous room sound. Use real cuts in the original ambience to vary locations.
    room=read(ROOT/"sound/room.wav")
    bed=np.zeros(N,dtype=np.float32)
    for j in range(15):
        off=RATE*j*10
        take=room[round(126.4*RATE):round(137.4*RATE)].copy()
        if j%2:take=take[::-1].copy()
        take=envelope(take,1,1)
        bed[off:off+len(take)]+=take[:N-off]
    bed*=amp(np.interp(np.arange(N)/RATE,[0,3,4,24,25,66,67,73,74,82,85,93,98,99,105,106,129,130,140,142,145],
        [1,1,-3,-3,-8,-8,0,0,-5,-5,-2,-4,-5,0,0,-8,-8,0,-3,-10,-80]))
    bed[:4*RATE]+=room[:4*RATE]*.55
    # Two quiet, short resonances from a plate. No long, synthetic scraping sound.
    for sec in (.18,130.18):
        t=np.arange(round(.48*RATE))/RATE
        ring=sum(np.sin(2*np.pi*f*t)*np.exp(-t*k)*v for f,k,v in
                 [(870,17,.7),(1322,19,.38),(2178,24,.3),(3568,38,.16)])
        start=round(sec*RATE)
        bed[start:start+len(t)]+=envelope(ring,.003,.03)*.018
    speech=np.zeros(N,dtype=np.float32)
    end=0
    for key,at,speed,gaps,gain in SPEECH:
        a=voice(key,speed,gaps,gain)
        assert at>=end-.001,(key,at,end)
        pos=round(at*RATE)
        end=at+len(a)/RATE
        print(key,f"{at:.2f} - {end:.2f}",flush=True)
        speech[pos:pos+len(a)]+=a
    audio=music+(bed+speech)[:,None]
    # Leave peak headroom for AAC encoding.
    audio=np.tanh(audio/.92)*.92
    with wave.open(str(out),"wb") as w:
        w.setparams((2,2,RATE,N,"NONE","not compressed"))
        w.writeframes(np.round(audio*32767).astype("<i2").tobytes())

if __name__=="__main__":
    mix(HERE/"mix.wav")
