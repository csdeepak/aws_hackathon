"""Andaaz Se · 2:25 · offline assembly. Requires Python 3.10+, Pillow, NumPy,
FFmpeg 8+ with libass, and Windows Georgia and Segoe UI. Run python -B build.py.
All outputs and intermediates stay inside this folder. No live services called.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import sys, subprocess, math, csv
import numpy as np
from PIL import Image, ImageFont, ImageDraw
import mix
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
BASE = "Andaaz-Se-MemReplit-demo-v2"
W,H,FPS = 1920,1080,24
UP="input/andaaz-input-v1"
# Start in film seconds. Source IN in native 24 fps frames. Duration follows next entry.
# The picture in each recording slot is editorial reference, never a simulated app.
SHOTS=[
 (0,"S01-r1",0),
 (4,"S02n",0),                 # v2: sealed smile (r2-S02a 50+ showed teeth)
 (5+20/24,"S03c",28),
 (8,"S05-r1-t1",0),
 (9,"r06/r06-tight",10),
 (13,"S07-r1",12),              # v2: Codex-approved silent smile
 (15,"r06/r06-wide",108),
 (18,"S08-r1-t2",78),
 (21.75,UP,12),
 (23+17/24,UP,180),
 (25,"S08-r1-t2",4,"A01","MemReplit","New recipe","Name the recipe Dadi’s Avakaya.\nChoose the cooking video."),
 (30,"I01-r1-t1",46,"A02","Save the video","Submit","Show the selected file and the\nreal upload confirmation."),
 (35,"I06-r1-t2",70,"A03","The recipe","After processing","Show the processing stages,\nthen open the saved recipe."),
 (39,"I02-r1-t1",96,"A04","Her steps","Open recipe","Show the ordered cards\nbeside the original video."),
 (43,"I01-r1-t1",8,"A05","One kilo","Mango card","Hold on the amount and the\nwords it came from."),
 (50,"S04n",4,"A06","Aavapindi","Mustard card","Choose the mustard card.\nPlay Dadi’s clip."),
 (54.25,UP,96,"A07","Mustard powder","Player replay","Keep the original player sound\nand both ingredient names."),
 (57.25,"r06/r06-wide",90,"A08","Her secret","Palm jaggery card","Open the clip just before\nthe chilli stops falling."),
 (60+22/24,UP,384,"A09","Taati bellam","Player replay","Keep the end of the chilli pour\nand the start of the jaggery."),
 (67,"M01b",0),                 # v2: she reaches and lifts the spoon
 (72,"I01-r1-t1",12,"A10","Back in Mumbai","Saved recipes","Reopen Dadi’s Avakaya\nfrom the recipe library."),
 (76.5,"demo-v2/M01b-hold",0,"A11","Ask Dadi","Ask by voice","Capture the microphone tap,\nquestion and stop action."),
 (83,"I03-r3b",12,"A12","Her answer","Wait for the reply","Keep the real wait and written\nanswer in this space."),
 (90.5,UP,216,"A13","Her words","Follow the citation","Show the cited passage. Go to\nDadi’s card, then press play."),
 (96.5,UP,228,"A14","The chilli rule","Player replay","Let Dadi’s words carry over\nto the decision in Mumbai."),
 (99.25,"M02a",60),             # v2: last grains, cup tips back, chilli left
 (102,"I06-r1-t2",60),
 (103,"M04-r2-t1",73),
 (105,"S08-r1-t2",74,"W01","Amazon S3","The original file","Open How AWS made this.\nShow the uploaded file and key."),
 (108.125,UP,168,"W02","Amazon\nTranscribe","Timed words","Match the completed job to\nthe chilli passage and times."),
 (112.375,"I02-r1-t1",12,"W03","Amazon\nBedrock","Recipe cards","Show the saved step beside\nits source in the transcript."),
 (116,UP,360,"W04","AWS Lambda","The clip range","Trace the source segment to\nthe saved card and clip range."),
 (121,UP,180,"W05","A question","Recipe and transcript","Show the real reply and its\nsupporting passage."),
 (126,UP,228,"W06","Back to Dadi","Source playback","Follow the link back to the\nchilli card and its play button."),
 (130,"M06-r1-t2",8),
 (132.75,"M05-r1",0),         # v2: ends before her lips part (~frame 40)
 (134.25,"r06/r06-tight",52),
 (137,"S07-r1",144),
 (139,"M05-r1",122),
 (141.5,"end",0),
]
# Subtitle times in seconds. Use literal newlines to control subtitle breaks.
CAPS=[
 (.48,3.9,"Dadi… no bottle I buy tastes like yours."),
 (5.16,7.9,"This time, teach me your recipe."),
 (8.22,9.73,"How much chilli?"),
 (9.93,11.32,"Depends on how hot it is."),
 (11.40,13.15,"By feel, dear."),
 (15.27,17.82,"How do you write down a feeling?"),
 (18,19.89,"What’s this, a film shoot?"),
 (19.93,21.72,"Just keep talking, Dadi."),
 (21.76,23.67,"That’s one kilo of mango."),
 (23.73,25.12,"What if mine’s hotter?"),
 (25.32,27.70,"So I recorded the whole conversation"),
 (27.70,29.70,"and saved it in MemReplit."),
 (30.09,34.25,"It turns a cooking video into a recipe\nI can come back to."),
 (35.29,37.97,"It picked out the ingredients, the steps,"),
 (37.97,41.0,"and the little things she explained along the way."),
 (43.15,44.95,"One kilo of mango."),
 (44.95,47.45,"That part was easy to write down."),
 (47.97,49.91,"But there was so much more."),
 (50.28,53.95,"I couldn’t even remember\nwhich one was aavapindi."),
 (54.5,57.24,"This is aavapindi. Mustard powder."),
 (58.04,59.20,"And her secret?"),
 (59.20,61.14,"It mattered when you added it."),
 (62.16,63.72,"Now, palm jaggery."),
 (63.72,66.69,"Grate it in immediately after the chilli."),
 (67.4,70.98,"A few months later, I was making it on my own."),
 (71.11,73.92,"And my chilli powder was much hotter."),
 (76.82,79.02,"My chilli powder is stronger."),
 (79.02,81.4,"What did Dadi say I should do?"),
 (90.57,92.00,"And there it was."),
 (92,93.85,"The part I’d forgotten."),
 (97,99.25,"Every brand is different."),
 (99.25,101.68,"If yours is hotter, use less."),
 (105.05,108.26,"Dadi’s video goes into Amazon S3."),
 (108.32,112.92,"Amazon Transcribe turns her words\ninto text, with timestamps."),
 (113.0,115.77,"Amazon Bedrock drafts the recipe cards."),
 (116.05,119.95,"A Lambda function ties each card\nto the moment it came from."),
 (121.0,126.03,"When she asks, Bedrock answers\nfrom that recipe and transcript."),
 (126.2,129.44,"And one tap plays\nwhat Dadi actually said."),
 (131.67,134.05,"I never did fill in that blank."),
 (134.59,136.9,"But now I know when to stop."),
]
def clock(s):
    t=round(s*1000)
    return f"00:{t//60000:02}:{t//1000%60:02},{t%1000:03}"

def write_srt():
    prev=0
    for a,b,txt in CAPS:
        assert prev<=a<b<=145
        prev=b
    (HERE/(BASE+".srt")).write_text("\n".join(
        f"{i}\n{clock(a)} --> {clock(b)}\n{txt}\n" for i,(a,b,txt) in enumerate(CAPS,1)),encoding="utf8",newline="\n")

def stamps(t):
    cs=round(t*FPS)*100//FPS
    return f"0:{cs//6000:02}:{cs//100%60:02}.{cs%100:02}"

def lettering(tmp):
    l=["""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes
WrapStyle: 2
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding"""]
    def style(name,font,sz,rgb,pad=0,alpha="36",ital=0,space=0):
        color=rgb[4:]+rgb[2:4]+rgb[:2]
        l.append(f"Style: {name},{font},{sz},&H00{color},&H00FFFFFF,&H{alpha}0F1017,&H00000000,0,{ital},0,0,100,100,{space},0,{3 if pad else 1},{pad},0,5,0,0,0,1")
    sans="Segoe UI Semibold"
    style("Sub",sans,57,"FFFCF4",11,"2F")
    style("Matte",sans,56,"FFF7EA")
    style("Spot","Georgia",49,"FFEBC6",10,"30",-1)
    style("Credit",sans,32,"FFFAEE",9)
    style("Ink","Georgia",97,"712D20",ital=-1)
    style("Meaning",sans,33,"713F2A",space=5)
    style("Dot","Arial",36,"F5B35F")
    l+=["","[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    def put(a,b,k,x,y,text,an=5,fx=""):
        cmd=rf"{{\an{an}\pos({x},{y}){fx}}}"
        l.append(f"Dialogue: 1,{stamps(a)},{stamps(b)},{k},,0,0,0,,{cmd}{text}")
    for a,b in [(0,21.75),(67,72),(130,141.5)]:
        put(a,b,"Credit",59,44,"AI-generated story  ·  AI voices",7)
    for a,b in [(21.75,25),(99.25,105)]:
        put(a,b,"Credit",59,44,"AI-generated cooking footage  ·  AI voices",7)
    for a,b in [(0,4),(5+20/24,8),(132.75,134.25),(139,141.5)]:
        put(a,b,"Credit",1861,44,"Dramatized tasting",9)
    for a,b,txt in [(0,4,"Mumbai"),(4,5+20/24,"Dadi’s home"),
                    (5+20/24,8,"Avakaya   ·   Andhra mango pickle"),
                    (67,71.7,"Mumbai   ·   Winter break, months later"),(130,132.4,"Later")]:
        put(a,b,"Spot",59,111,txt,7)
    put(15,18,"Ink",640,467,"Andaaz Se",fx=r"\fad(220,120)")
    put(15,18,"Meaning",640,563,"BY FEEL",fx=r"\fad(360,120)")
    for a,b,txt in CAPS:
        matte=any(t<=a<e for t,e in [(25,67),(72,99.25),(105,130)])
        lines=txt.splitlines()
        for j,line in enumerate(lines):
            put(a,b,"Matte" if matte else "Sub",960,(952 if matte else 969)-(len(lines)-1)*35+j*70,line)
    for j,shot in enumerate(SHOTS):
        if len(shot)==3:continue
        a,b=shot[0],SHOTS[j+1][0]
        # Playhead traverses the frame only on editorial inserts.
        l.append(f"Dialogue: 0,{stamps(a)},{stamps(b)},Dot,,0,0,0,,"
                 +r"{\an5\move(860,796,1820,796)\p1}m -6 0 l 0 -6 6 0 0 6{\p0}")
    (tmp/"titles.ass").write_text("\n".join(l)+"\n",encoding="utf8",newline="\n")

# Matte artwork, all hand-built at full resolution. No app controls or mock evidence.
def font(name,size):
    return ImageFont.truetype("C:/Windows/Fonts/"+name+".ttf",size)
cream="#fff1d7"
gold="#eabc80"
muted="#d4bba6"
serif="georgia"
sans="segoeui"
bold="seguisb"
def spaced(d,x,y,txt,sz,fill,space=3,center=False):
    f=font(bold,sz)
    if center:x-=(sum(d.textlength(c,font=f) for c in txt)+space*(len(txt)-1))/2
    for c in txt:
        d.text((x,y),c,font=f,anchor="lm",fill=fill)
        x+=d.textlength(c,font=f)+space

def ground(aws=False):
    rng=np.random.default_rng(12)
    y,x=np.mgrid[0:H,0:W].astype(np.float32)
    field=np.exp(-(((x-380)/1270)**2+((y-250)/820)**2))
    t=(field+(.06*np.sin(x/124+y/261)))[:,:,None]
    base=[22,22,22] if aws else [29,17,15]
    tint=[17,25,28] if aws else [51,23,15]
    pic=np.array(base)+t*tint+rng.normal(0,1.45,(H,W,1))
    im=Image.fromarray(np.uint8(np.clip(pic,0,255)))
    # Fine leaf sprigs in the two opposite corners.
    layer=Image.new("RGBA",(W*2,H*2))
    draw=ImageDraw.Draw(layer)
    def curve(points,alpha=46,width=1):
        draw.line([(int(2*i),int(2*j)) for i,j in points],fill=(240,188,117,alpha),width=width*2)
    def leaf(u,v,angle,length,radius):
        axis=np.array([math.cos(angle),math.sin(angle)])
        normal=np.array([-axis[1],axis[0]])
        def edge(s,t):
            return np.array([u,v])+s*length*axis+normal*(radius*(.24*math.sin(s*math.pi)+t*math.sin(s*math.pi)**.88))
        for t in [-1,0,1]:curve([edge(i/90,t) for i in range(91)],37)
        for k in range(1,12):
            s=k/14
            for side in [1,-1]:
                curve([edge(s+.12*m/18,side*(m/18)**1.28) for m in range(19)],23)
    for args in [(40,1125,-1.25,385,51),(52,1120,-.83,412,62),(65,1123,-.37,441,64),
                 (1937,-13,2.94,482,59),(1930,-6,2.65,373,48),(1933,0,2.16,375,48)]:
        leaf(*args)
    im.paste(layer.resize((W,H),Image.Resampling.LANCZOS),mask=layer.getchannel('A').resize((W,H),Image.Resampling.LANCZOS))
    return im

def panel(im,info):
    tag,head,kind,copy=info
    aws=tag.startswith("W")
    d=ImageDraw.Draw(im)
    line="#916f56" if not aws else "#79796d"
    spaced(d,100,90,"ANDAAZ SE",28,cream,5)
    d.text((324,90),"by feel",font=font("georgiai",28),fill=muted,anchor="lm")
    d.line((100,149,1820,149),fill=line,width=1)
    d.text((1820,90),"AI-generated footage and voices",font=font(sans,27),fill=muted,anchor="rm")
    color="#ffb263" if aws else "#ffbd8a"
    spaced(d,100,267,("AWS" if aws else "APP")+" RECORDING PENDING",27,color,3)
    d.line((100,308,163,308),fill=color,width=3)
    lines=head.splitlines()
    size=97
    while max(d.textlength(t,font=font(serif,size)) for t in lines)>692:size-=2
    for j,t in enumerate(lines):
        d.text((97,405+j*104),t,font=font("georgiai" if j else serif,size),anchor="lm",fill=cream)
    offset=110 if len(lines)>1 else 30
    d.text((100,490+offset),kind,font=font(bold,39),fill=gold,anchor="lm")
    for j,t in enumerate(copy.splitlines()):
        f=font(sans,36)
        assert d.textlength(t,font=f)<726,(tag,t)
        d.text((100,556+offset+j*48),t,font=f,fill="#f1decb",anchor="lm")
    # Guide frame shows the full, unobscured 16:9 picture, including the creator marks.
    d.rectangle((853,210,1826,763),outline=line,width=2)
    d.line((860,796,1820,796),fill=line,width=2)
    words="SOURCE EXCERPT" if tag in ("A07","A09","A14") else "VISUAL REFERENCE"
    spaced(d,860,831,words,21,muted,3)
    d.text((1820,832),("AWS  " if aws else "APP  ")+tag[1:],
           font=font(bold,23),fill=gold,anchor="rm")
    return im

def endcard(im):
    d=ImageDraw.Draw(im)
    a,b=font(serif,156),font("georgiai",156)
    w1,w2=d.textlength("Mem",font=a),d.textlength("Replit",font=b)
    x=(W-w1-w2)/2
    d.text((x,478),"Mem",font=a,anchor="ls",fill=cream)
    d.text((x+w1,478),"Replit",font=b,anchor="ls",fill="#ff9871")
    spaced(d,960,254,"ANDAAZ SE    /    BY FEEL",31,gold,6,True)
    for x in [717,990]:d.line((x,561,x+213,561),fill="#bb885a",width=2)
    d.polygon([(960,551),(970,561),(960,571),(950,561)],fill=gold)
    d.text((960,656),"Generations apart. One taste of home.",font=font("georgiai",54),fill=cream,anchor="mm")
    d.text((960,954),"Draft   ·   AI-generated footage and voices   ·   App and AWS recordings pending",
           font=font(sans,29),fill=muted,anchor="mm")
    return im

def render(tmp):
    bg={k:ground(k) for k in [False,True]}
    args=["ffmpeg","-nostdin","-loglevel","error","-stats_period","10","-stats","-filter_complex_threads","4"]
    graph=[]
    slots=[]
    next_index=0
    def add(p):
        nonlocal next_index
        args.extend(["-threads","2","-i",str(p)])
        next_index+=1
        return next_index-1
    for j,(a,name,start,*info) in enumerate(SHOTS):
        b=SHOTS[j+1][0] if j+1<len(SHOTS) else 145
        n=round(b*24)-round(a*24)
        assert n>0
        if name=="end":
            card=tmp/"end.png"
            endcard(bg[False].copy()).save(card)
            i=add(card)
            src=f"[{i}:v]loop=loop={n-1}:size=1:start=0,trim=end_frame={n},format=yuv420p"
        else:
            srcfile=ROOT/(name+".mp4")
            i=add(srcfile)
            dims="960:540" if info else "1920:1080"
            src=(f"[{i}:v]trim=start_frame={start}:end_frame={start+n},settb=1/24,setpts=N,"
                 f"scale={dims}:flags=lanczos,setsar=1,format=yuv420p")
            if info:
                pid=info[0]
                img=tmp/(pid+".png")
                panel(bg[pid.startswith('W')].copy(),info).save(img,compress_level=1)
                # Use the still as a single-frame backplate repeated below the moving video.
                plate=add(img)
                graph.append(src+f"[ref{j}]")
                graph.append(f"[{plate}:v]loop=loop={n-1}:size=1:start=0,trim=end_frame={n},"
                             f"settb=1/24,setpts=N,format=yuv420p[mat{j}]")
                src=f"[mat{j}][ref{j}]overlay=860:216:shortest=1:format=yuv420"
                slots.append([pid,clock(a),clock(b),*[' '.join(x.splitlines()) for x in info[1:]]])
        graph.append(src+f",setsar=1,format=yuv420p,settb=1/24,setpts=N[v{j}]")
    graph.append("".join(f"[v{j}]" for j in range(len(SHOTS)))+
                 f"concat=n={len(SHOTS)}:v=1:a=0,settb=1/24,setpts=N,fps=24,ass=titles.ass,"
                 "fade=t=out:st=144.625:d=0.375[film]")
    audio=add(HERE/"mix.wav")
    (tmp/"filters.txt").write_text(";\n".join(graph),encoding="ascii",newline="\n")
    args+=["-/filter_complex","filters.txt","-map","[film]","-map",f"{audio}:a:0",
           "-c:v","libx264","-threads:v","6","-preset","veryfast","-crf","16","-r","24",
           "-pix_fmt","yuv420p","-c:a","aac","-af","volume=2.4dB","-b:a","224k","-ar","48000","-movflags","+faststart",
           "-metadata","title=Andaaz Se | MemReplit | Demo draft v2","film.mp4"]
    subprocess.run(args,cwd=tmp,check=True)
    check=subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries",
                                  "stream=nb_frames","-of","csv=p=0",str(tmp/"film.mp4")])
    assert int(check)==3480,check
    (tmp/"film.mp4").replace(HERE/(BASE+".mp4"))
    with (HERE/"recording-slots.csv").open("w",encoding="utf8",newline="") as log:
        csv.writer(log,lineterminator="\n").writerows([["Slot","In","Out","Subject","Action","Recording needed"],*slots])

if __name__=="__main__":
    with TemporaryDirectory(dir=HERE) as folder:
        tmp=Path(folder)
        if "--reuse-mix" not in sys.argv:
            mix.mix(HERE/"mix.wav")
        lettering(tmp)
        write_srt()
        render(tmp)
    print(HERE/(BASE+".mp4"))
