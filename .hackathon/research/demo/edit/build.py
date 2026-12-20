"""Build the Andaaz Se app input (25 s) and the rough cut (165 s).

Follows the Veo pack §6 film source column and the Seedance pack §8
conform, voice and caption marks. Screen recordings (APP / AWS) and the
R06 page composite don't exist yet, so their slots are clearly labelled
placeholder slates. Nothing here imitates the app's UI.

Usage: python build.py <footage_dir>
  <footage_dir> holds the 18 clips and voices/ (from voices.py).
  Writes input/ and rough/ inside it.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FPS = 24
W, H = 1920, 1080
FONT = "C:/Windows/Fonts/arial.ttf"
FONT_B = "C:/Windows/Fonts/arialbd.ttf"
FONT_TITLE = "C:/Windows/Fonts/georgia.ttf"


def run(cmd):
    subprocess.run(cmd, check=True)


def ff(*args):
    run(["ffmpeg", "-v", "error", "-y", *args])


# ---------------------------------------------------------------- input --
# (clip file, source in, source out) at 24 fps; total must be 600 frames
INPUT_PICTURE = [
    ("I01-r1-t1.mp4", 12, 108),   # 0.0-4.0
    ("I02-r1-t1.mp4", 12, 84),    # 4.0-7.0
    ("I03-r3b.mp4", 0, 192),  # round 3: loaded spoon leaves by ~48, no fingers    # 7.0-15.0
    ("I45-r3a-c.mp4", 2, 170),  # Codex round 3: r3 take a, crop 1088x612 at (192,108)  # 15.0-22.0: [C-48,C) + [Fs,Fs+120), C = Fs = 60 (streams overlap ~3 frames)
    ("I06-r1-t2.mp4", 60, 132),   # 22.0-25.0: Codex round 3, spoon already moving down-left
]
# voice id -> start second inside the input
INPUT_VOICES = {"g08": 0.75, "d04": 4.25, "g09": 7.50, "d05": 10.00, "d06": 17.25, "d07": 22.25}


def build_input(root: Path) -> Path:
    out = root / "input"
    out.mkdir(exist_ok=True)
    parts = []
    for i, (clip, a, b) in enumerate(INPUT_PICTURE):
        p = out / f"part{i}.mp4"
        ff("-i", str(root / clip), "-vf", f"trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS",
           "-an", "-r", str(FPS), "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(p))
        parts.append(p)
    lst = out / "parts.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
    pic = out / "picture.mp4"
    ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(pic))
    # voices
    ins, filt = [], []
    for k, (vid, t) in enumerate(INPUT_VOICES.items()):
        ins += ["-i", str(root / "voices" / f"{vid}.wav")]
        ms = int(round(t * 1000))
        filt.append(f"[{k}:a]adelay={ms}:all=1[a{k}]")
    n = len(INPUT_VOICES)
    filt.append("".join(f"[a{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0,apad=whole_dur=25,atrim=0:25[aout]")
    audio = out / "audio.wav"
    ff(*ins, "-filter_complex", ";".join(filt), "-map", "[aout]", "-ar", "48000", "-ac", "1", str(audio))
    final = out / "andaaz-input-v1.mp4"
    ff("-i", str(pic), "-i", str(audio), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac",
       "-b:a", "192k", "-frames:v", "600", "-shortest", str(final))
    for p in parts + [lst, pic, audio]:
        p.unlink()
    return final


# ------------------------------------------------------------ rough cut --
def clip(f, a, b):
    return ("clip", f, a, b)


def slate(kind, text):
    return ("slate", kind, text)


# (film in, film out, segment)
TIMELINE = [
    (0, 96, clip("S01-r1.mp4", 0, 96)),           # Codex: lowered gaze first
    (96, 168, clip("S02n.mp4", 0, 72)),            # round 2: closed-smile still push (both regens showed teeth)
    (168, 288, clip("S03c.mp4", 12, 132)),          # round 3: S03a reframed (bottom-right anchored) so her chin never enters
    (288, 432, clip("S04n.mp4", 0, 144)),       # A = 132 (focus lands on the notebook)
    (432, 504, clip("S05-r1-t1.mp4", 12, 84)),
    (504, 696, clip("r06/r06-tight.mp4", 0, 192)),      # R06 push 120 + freeze on 623 for 72 (r06.py)
    (696, 744, clip("S07-r1.mp4", 12, 60)),
    (744, 936, clip("r06/r06-wide.mp4", 0, 192)),       # R06 widens to reveal the secret line, then holds
    (936, 960, ("title",)),
    (960, 1056, clip("S08-r1-t2.mp4", 74, 170)),     # Codex: whole tripod foot, phone back only
    (1056, 1656, ("input",)),
    (1656, 1752, slate("APP", "Real file selection, submit\nand acknowledgement · 4 s")),
    (1752, 1824, slate("APP", "Actual saved title and open · 3 s\nMark “After processing”")),
    (1824, 1920, slate("APP", "Ordered recipe cards and controls · 4 s")),
    (1920, 2016, slate("APP", "Actual mango card showing\nthe spoken 1 kg · 4 s")),
    (2016, 2064, slate("APP", "Open the mustard clip · 2 s")),
    (2064, 2136, slate("APP", "Replay in the real player:\nI02 · “Idi aavapindi. Mustard powder.”")),
    (2136, 2184, slate("APP", "Real secret card,\nright after chilli · 2 s")),
    (2184, 2328, slate("APP", "Replay in the real player:\nlast second of red, then all the gratings\n“Ippudu taati bellam…”")),
    (2328, 2400, clip("M01b.mp4", 40, 112)),          # Codex round 2: use
    (2400, 2472, slate("APP", "Reopen the same saved recipe · 3 s")),
    (2472, 2616, slate("APP", "Real voice control and\nG’s stronger-chilli question · 6 s")),
    (2616, 2832, slate("APP", "Genuine wait and complete assistant reply\n9 s allowance, measure before lock")),
    (2832, 2892, slate("APP", "Navigate to the chilli card · 2.5 s")),
    (2892, 3024, slate("APP", "Replay in the real player:\n“Okko kampenidi okkolaa untundi.\nGhaatu ekkuvaite takkuva veyyi.”")),
    (3024, 3072, clip("M02a.mp4", 85, 133)),          # Codex round 2: use     # S = 96 target
    (3072, 3120, clip("M03-r4b.mp4", 24, 72)),        # round 4 retry take b: finer grated stream, chilli stays visible; take a rejected (shavings read as pasta)
    (3120, 3144, clip("I06-r1-t2.mp4", 60, 84)),      # Codex round 3 match: I06 [60,84)
    (3144, 3192, clip("M04-r2-t1.mp4", 73, 121)),     # -> M04 [73,121), least reversal
    (3192, 3240, clip("M05-r1.mp4", 126, 174)),       # Codex: sealed lips, soft smile
    (3240, 3312, clip("M06-r1-t2.mp4", 12, 84)),
    (3312, 3408, slate("APP", "Actual saved title, steps\nand replay controls · 4 s")),
    (3408, 3528, slate("AWS", "Actual service, operation and input ID · 5 s")),
    (3528, 3696, slate("AWS", "Same job’s hotter-chilli passage\nand real word times · 7 s, last 3 s quiet")),
    (3696, 3768, slate("AWS", "Verified link between the job\nand the saved clip · 3 s")),
    (3768, 3840, slate("APP", "Same chilli card and play control · 3 s")),
    (3840, 3864, clip("I06-r1-t2.mp4", 60, 84)),
    (3864, 3912, clip("M04-r2-t1.mp4", 73, 121)),
    (3912, 3960, ("endcard",)),
]

STORY = "AI-generated story · AI voices"
COOK = "AI-generated cooking footage for demonstration · AI voices"
# (film in, film out, text, position)
LABELS = [
    (0, 1056, STORY, "disc"), (3192, 3312, STORY, "disc"),
    (1056, 1656, COOK, "disc"), (2328, 2400, COOK, "disc"), (3024, 3192, COOK, "disc"), (3840, 3912, COOK, "disc"),
    (3312, 3840, "AI voice", "disc"), (3912, 3960, "AI voice", "disc"),
    (0, 96, "Dramatized tasting", "disc2"), (168, 288, "Dramatized tasting", "disc2"), (3192, 3240, "Dramatized tasting", "disc2"),
    (0, 96, "Mumbai · Avakaya, Andhra mango pickle", "card"),
    (96, 168, "Dadi’s home", "card"),
    (1056, 1152, "Demo input", "card"),
    (1464, 1584, "తాటి బెల్లం", "card_te"),
    (2328, 2400, "A few months later · Mumbai", "card"),
    (3192, 3240, "Later", "card"),
]
# App replays: the player plays the uploaded input, so the replay sound is
# that file's own audio. (film frame in, input second in, input second out)
REPLAYS = [(2064, 4.0, 7.0), (2184, 16.0, 22.0), (2892, 9.5, 15.0)]
# replay subtitles from the pack's cue sheet (film frames)
REPLAY_CAPS = [
    (2070, 2130, "This is aavapindi. Mustard powder."),
    (2214, 2268, "Now, taati bellam: palm jaggery."),
    (2268, 2322, "Grated, right after the chilli."),
    (2904, 2952, "Every brand is different."),
    (2952, 3012, "If yours is hotter, use less."),
]
# lines voiced inside the input file, or spoken into the real app later
FROM_INPUT = set(INPUT_VOICES)


def font(path, size, index=0):
    return ImageFont.truetype(path, size, index=index)


def text_png(path, text, size, fnt=FONT, box=True, pad=14, color=(255, 255, 255, 255)):
    f = font(fnt, size)
    lines = text.split("\n")
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    widths = [d.textlength(l, font=f) for l in lines]
    lh = int(size * 1.25)
    w, h = int(max(widths)) + 2 * pad, lh * len(lines) + 2 * pad
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    if box:
        dr.rounded_rectangle([0, 0, w - 1, h - 1], radius=8, fill=(0, 0, 0, 150))
    for i, l in enumerate(lines):
        dr.text(((w - widths[i]) / 2, pad + i * lh), l, font=f, fill=color)
    im.save(path)
    return w, h


def te_png(path, text, size=64, pad=18):
    """Telugu needs complex shaping, which this Pillow build lacks (no raqm).
    Render the glyphs with Windows GDI+ (Nirmala UI), then box them in Pillow."""
    import base64
    raw = Path(str(path) + ".raw.png")
    cps = ",".join(f"0x{ord(c):04X}" for c in text)
    ps = f"""
Add-Type -AssemblyName System.Drawing
$txt = [string]::new([char[]]@({cps}))
$f = New-Object System.Drawing.Font('Nirmala UI', {size}, [System.Drawing.GraphicsUnit]::Pixel)
$m = [System.Drawing.Graphics]::FromImage((New-Object System.Drawing.Bitmap 1,1)).MeasureString($txt, $f)
$bmp = New-Object System.Drawing.Bitmap ([int]$m.Width + 4), ([int]$m.Height + 4)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.Clear([System.Drawing.Color]::FromArgb(0,0,0,0))
$g.DrawString($txt, $f, [System.Drawing.Brushes]::White, 2, 2)
$bmp.Save('{raw.as_posix()}', [System.Drawing.Imaging.ImageFormat]::Png)
"""
    enc = base64.b64encode(ps.encode("utf-16-le")).decode()
    run(["powershell", "-NoProfile", "-NonInteractive", "-EncodedCommand", enc])
    glyphs = Image.open(raw).convert("RGBA")
    bbox = glyphs.getbbox()
    glyphs = glyphs.crop(bbox)
    raw.unlink()
    w, h = glyphs.width + 2 * pad, glyphs.height + 2 * pad
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle([0, 0, w - 1, h - 1], radius=8, fill=(0, 0, 0, 150))
    im.alpha_composite(glyphs, (pad, pad))
    im.save(path)
    return w, h


def slate_png(path, kind, text, fin, fout):
    im = Image.new("RGB", (W, H), (24, 26, 30))
    dr = ImageDraw.Draw(im)
    tag = {"APP": "APP RECORDING · TO CAPTURE", "AWS": "AWS RECORDING · TO CAPTURE"}[kind]
    col = {"APP": (90, 170, 255), "AWS": (255, 170, 60)}[kind]
    dr.rectangle([0, 0, W, 12], fill=col)
    f1, f2, f3 = font(FONT_B, 54), font(FONT, 46), font(FONT, 30)
    dr.text((140, 300), tag, font=f1, fill=col)
    y = 400
    for l in text.split("\n"):
        dr.text((140, y), l, font=f2, fill=(235, 235, 235))
        y += 62
    t = f"Film {fin // 24 // 60}:{fin / 24 % 60:05.2f} – {fout // 24 // 60}:{fout / 24 % 60:05.2f} · frames {fin}–{fout}"
    dr.text((140, 760), t, font=f3, fill=(150, 150, 150))
    dr.text((140, 805), "Placeholder for the rough cut only. Replace with the real recording.", font=f3, fill=(150, 150, 150))
    im.save(path)


def title_png(path):
    im = Image.new("RGB", (W, H), (245, 238, 225))
    dr = ImageDraw.Draw(im)
    f1, f2 = font(FONT_TITLE, 150), font(FONT_TITLE, 60)
    for txt, f, y in (("ANDAAZ SE", f1, 400), ("by feel", f2, 590)):
        w = dr.textlength(txt, font=f)
        dr.text(((W - w) / 2, y), txt, font=f, fill=(90, 40, 30))
    im.save(path)


def endcard_png(path):
    """End card: the app's name, MemReplit, under the film's line Andaaz Se."""
    im = Image.new("RGB", (W, H), (26, 20, 16))
    dr = ImageDraw.Draw(im)
    gold, soft = (232, 192, 120), (176, 150, 118)
    f1, f1i, f2 = font(FONT_TITLE, 140), font("C:/Windows/Fonts/georgiai.ttf", 140), font(FONT_TITLE, 46)
    a, b = "Mem", "Replit"
    wa, wb = dr.textlength(a, font=f1), dr.textlength(b, font=f1i)
    x = (W - wa - wb) / 2
    dr.text((x, 395), a, font=f1, fill=(240, 228, 210))
    dr.text((x + wa, 395), b, font=f1i, fill=(205, 92, 70))
    y = 590
    dr.line([(W / 2 - 170, y), (W / 2 - 22, y)], fill=soft, width=2)
    dr.line([(W / 2 + 22, y), (W / 2 + 170, y)], fill=soft, width=2)
    dr.ellipse([W / 2 - 7, y - 7, W / 2 + 7, y + 7], fill=(173, 52, 34))
    tag = "Andaaz Se · by feel"
    w = dr.textlength(tag, font=f2)
    dr.text(((W - w) / 2, 620), tag, font=f2, fill=gold)
    im.save(path)


def build_rough(root: Path, input_file: Path) -> Path:
    out = root / "rough"
    tmp = out / "tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    scale = f"scale={W}:{H}:flags=lanczos,setsar=1,fps={FPS},format=yuv420p"
    enc = ["-an", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", str(FPS)]
    segs = []
    assert TIMELINE[0][0] == 0 and TIMELINE[-1][1] == 3960
    for i, (fin, fout, seg) in enumerate(TIMELINE):
        n = fout - fin
        if i:
            assert TIMELINE[i - 1][1] == fin, f"gap at {fin}"
        p = tmp / f"seg{i:02d}.mp4"
        kind = seg[0]
        if kind == "clip":
            _, f, a, b = seg
            assert b - a == n, f"{f}: {b - a} frames for a {n}-frame slot"
            ff("-i", str(root / f), "-vf", f"trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS,{scale}",
               "-frames:v", str(n), *enc, str(p))
        elif kind == "input":
            ff("-i", str(input_file), "-vf", scale, "-frames:v", str(n), *enc, str(p))
        else:
            img = tmp / f"seg{i:02d}.png"
            if kind == "slate":
                slate_png(img, seg[1], seg[2], fin, fout)
            elif kind == "title":
                title_png(img)
            else:
                endcard_png(img)
            ff("-loop", "1", "-i", str(img), "-vf", scale, "-frames:v", str(n), *enc, str(p))
        segs.append(p)
    lst = tmp / "segs.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in segs), encoding="utf-8")
    picture = tmp / "picture.mp4"
    ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(picture))

    # overlays: labels, cards, captions
    lines = json.loads((root / "voices" / "lines.json").read_text(encoding="utf-8"))
    ovl = []  # (png, x, y, fin, fout)
    for k, (fin, fout, text, pos) in enumerate(LABELS):
        png = tmp / f"lab{k:02d}.png"
        if pos == "disc":
            w, h = text_png(png, text, 26, pad=10)
            ovl.append((png, 40, 36, fin, fout))
        elif pos == "disc2":
            w, h = text_png(png, text, 26, pad=10)
            ovl.append((png, 40, 96, fin, fout))
        elif pos == "card_te":
            w, h = te_png(png, text, 64, pad=18)
            ovl.append((png, 120, 420, fin, fout))
        else:
            w, h = text_png(png, text, 40, pad=16)
            ovl.append((png, 80, H - h - 190, fin, fout))
    srt = []
    for k, r in enumerate(lines):
        cap = r["caption"].replace("|", "\n")
        png = tmp / f"cap{k:02d}.png"
        w, h = text_png(png, cap, 44, pad=14)
        ovl.append((png, (W - w) // 2, H - h - 60, r["cue_in"], r["cue_out"]))
        srt.append((r["cue_in"], r["cue_out"], cap))
    for k, (a, b, cap) in enumerate(REPLAY_CAPS):
        png = tmp / f"rcap{k:02d}.png"
        w, h = text_png(png, cap, 44, pad=14)
        ovl.append((png, (W - w) // 2, H - h - 60, a, b))
        srt.append((a, b, cap))
    srt.sort()
    # Merge every overlay into one transparent track: one full-frame RGBA
    # image per interval where the set of visible overlays doesn't change.
    cuts = sorted({0, 3960, *[o[3] for o in ovl], *[o[4] for o in ovl]})
    ovsegs = []
    for j, (a, b) in enumerate(zip(cuts, cuts[1:])):
        frame = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        for png, x, y, fin, fout in ovl:
            if fin <= a < fout:
                im = Image.open(png)
                frame.alpha_composite(im, (x, y))
        fp = tmp / f"ov{j:03d}.png"
        frame.save(fp)
        sp = tmp / f"ov{j:03d}.mov"
        ff("-loop", "1", "-i", str(fp), "-frames:v", str(b - a), "-r", str(FPS), "-c:v", "qtrle",
           "-pix_fmt", "argb", str(sp))
        ovsegs.append(sp)
    olst = tmp / "ov.txt"
    olst.write_text("".join(f"file '{p.as_posix()}'\n" for p in ovsegs), encoding="utf-8")
    overlay = tmp / "overlay.mov"
    ff("-f", "concat", "-safe", "0", "-i", str(olst), "-c", "copy", str(overlay))
    captioned = tmp / "captioned.mp4"
    ff("-i", str(picture), "-i", str(overlay), "-filter_complex", "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]",
       "-map", "[v]", "-frames:v", "3960", *enc, str(captioned))

    # audio: the input's own track at 1056, story voices at their cues
    ains = ["-i", str(input_file)]
    af = [f"[0:a]adelay={int(1056 / FPS * 1000)}:all=1[a0]"]
    k = 1
    for r in lines:
        if r["id"] in FROM_INPUT:
            continue
        ains += ["-i", str(root / "voices" / f"{r['id']}.wav")]
        af.append(f"[{k}:a]adelay={int(round(r['cue_in'] / FPS * 1000))}:all=1[a{k}]")
        k += 1
    for fin, a, b in REPLAYS:
        ains += ["-i", str(input_file)]
        af.append(f"[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,adelay={int(round(fin / FPS * 1000))}:all=1[a{k}]")
        k += 1
    for name in ("music", "room", "spoon"):
        wav = root / "sound" / f"{name}.wav"
        if wav.exists():
            ains += ["-i", str(wav)]
            af.append(f"[{k}:a]anull[a{k}]")
            k += 1
    af.append("".join(f"[a{j}]" for j in range(k)) + f"amix=inputs={k}:normalize=0,apad=whole_dur=165,atrim=0:165[aout]")
    audio = tmp / "audio.wav"
    ff(*ains, "-filter_complex", ";".join(af), "-map", "[aout]", "-ar", "48000", "-ac", "2", str(audio))

    final = out / "andaaz-rough-v0.mp4"
    ff("-i", str(captioned), "-i", str(audio), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
       "-c:a", "aac", "-b:a", "192k", "-shortest", str(final))

    def ts(fr):
        s = fr / FPS
        return f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)):03d}"
    (out / "andaaz-rough-v0.srt").write_text(
        "\n".join(f"{i + 1}\n{ts(a)} --> {ts(b)}\n{c}\n" for i, (a, b, c) in enumerate(srt)), encoding="utf-8")
    return final


# story-only cut: Dadi and G, no screen-recording slots
STORY_CUT = [(0, 1656), (2328, 2400), (3024, 3312), (3840, 3960)]


def build_story(rough: Path) -> Path:
    out = rough.with_name("andaaz-story-v0.mp4")
    fv, n = [], len(STORY_CUT)
    for k, (a, b) in enumerate(STORY_CUT):
        fv.append(f"[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{k}]")
        fv.append(f"[0:a]atrim={a / FPS}:{b / FPS},asetpts=PTS-STARTPTS[a{k}]")
    fv.append("".join(f"[v{k}][a{k}]" for k in range(n)) + f"concat=n={n}:v=1:a=1[v][a]")
    ff("-i", str(rough), "-filter_complex", ";".join(fv), "-map", "[v]", "-map", "[a]", "-c:v", "libx264",
       "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", str(out))
    return out


if __name__ == "__main__":
    root = Path(sys.argv[1])
    existing = root / "input" / "andaaz-input-v1.mp4"
    inp = existing if "--rough-only" in sys.argv and existing.exists() else build_input(root)
    print("input:", inp)
    rough = build_rough(root, inp)
    print("rough:", rough)
    print("story:", build_story(rough))
