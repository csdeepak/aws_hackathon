"""Animate the R06 notebook still for S06 (film frames 504-696 and 744-936).

One handwriting composite on the page (post lock: added once, never
animated, the gap never filled), then:
  tight  [504,624)  slow push inside the tight crop x27-87%, y5-65%
  freeze [624,696)  hold the last tight frame (623)
  wide   [744,864)  ease out to the full page, revealing the secret line,
                    arrow and brown edge
  hold   [864,936)  full page, tiny drift, before the title match

Usage: python r06.py <R06 image> <out_dir>
Writes r06-tight.mp4 (192 frames) and r06-wide.mp4 (192 frames), 1920x1080, 24 fps.
"""
import math
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1920, 1080, 24
HAND = "C:/Windows/Fonts/Inkfree.ttf"
INK = (38, 44, 66)
TIP = (0.547, 0.51)            # pen tip in the approved R06, measured on the still


def hand_layer(size, secret=True):
    """Transparent layer with the handwriting, drawn at the still's size."""
    w, h = size
    lay = Image.new("RGBA", size, (0, 0, 0, 0))

    def write(text, x, y, px, angle=-2.0):
        f = ImageFont.truetype(HAND, int(px * h))
        d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
        tw, th = int(d.textlength(text, font=f)) + 20, int(px * h * 1.5)
        t = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        ImageDraw.Draw(t).text((10, 0), text, font=f, fill=INK + (225,))
        t = t.rotate(angle, resample=Image.BICUBIC, expand=True)
        lay.alpha_composite(t, (int(x * w), int(y * h)))
        return t.size

    tx, ty = TIP
    d = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    pen_w = max(2, h // 300)
    dr = ImageDraw.Draw(lay)
    # "Chilli ___ g": the gap starts right at the pen tip and stays blank;
    # "Chilli" must sit on the right page, clear of the fold at x 0.50
    px = 0.042
    f = ImageFont.truetype(HAND, int(px * h))
    cw = d.textlength("Chilli", font=f) / w
    gap0, gap1 = tx + 0.002, tx + 0.058
    cx0 = max(0.508, gap0 - 0.006 - cw)
    write("Chilli", cx0, ty - 0.062, px, angle=-1.0)
    uy = int((ty - 0.012) * h)
    dr.line([(int(gap0 * w), uy), (int(gap1 * w), uy - 2)], fill=INK + (215,), width=pen_w)
    write("g", gap1 + 0.006, ty - 0.066, px, angle=-1.0)
    # "Aavapindi?" above
    write("Aavapindi?", 0.515, ty - 0.19, 0.052, angle=-2.5)
    if not secret:
        return lay.filter(ImageFilter.GaussianBlur(0.6))
    # the secret line: right of the pen, below the tight crop (y > 0.65),
    # small arrow toward the brown edge
    sp = 0.032
    sf = ImageFont.truetype(HAND, int(sp * h))
    sw = d.textlength("Dadi's secret \u2014 when?", font=sf) / w
    sx = 0.626
    write("Dadi's secret \u2014 when?", sx, 0.668, sp, angle=-1.5)
    ax0, ay0 = sx + sw + 0.012, 0.695
    ax1, ay1 = 0.888, 0.668
    pts = [(int(ax0 * w), int(ay0 * h)), (int(ax1 * w), int(ay1 * h))]
    dr.line(pts, fill=INK + (215,), width=pen_w)
    ang = math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0])
    L = 0.014 * w
    for s_ in (-0.5, 0.5):
        dr.line([pts[1], (int(pts[1][0] - L * math.cos(ang + s_)), int(pts[1][1] - L * math.sin(ang + s_)))],
                fill=INK + (215,), width=pen_w)
    # ink sits in the paper: soften slightly
    return lay.filter(ImageFilter.GaussianBlur(0.6))


def ease(t):
    return 0.5 - 0.5 * math.cos(math.pi * max(0.0, min(1.0, t)))


def rect_lerp(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(4))


def render(img, rects, out):
    p = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
         "-i", "-", "-an", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(out)],
        stdin=subprocess.PIPE)
    iw, ih = img.size
    for x0, y0, x1, y1 in rects:
        box = (x0 * iw, y0 * ih, x1 * iw, y1 * ih)
        p.stdin.write(img.resize((W, H), Image.LANCZOS, box=box).tobytes())
    p.stdin.close()
    assert p.wait() == 0


def main(src, out_dir):
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    base = Image.open(src).convert("RGBA")
    page = base.copy()
    page.alpha_composite(hand_layer(base.size))
    page = page.convert("RGB")
    page.save(out_dir / "r06-composite.png")

    # Codex round 3: the still's sparkle (bottom right, ~0.905, 0.84) must stay
    # in frame. Every rect is anchored to the bottom-right corner. The first
    # phase hides the secret line and the jaggery instead of cropping them:
    # no secret line drawn, jaggery covered with wood from the left edge.
    early = base.copy()
    iw, ih = early.size
    jx0, jy0, jy1 = int(0.878 * iw), int(0.48 * ih), int(0.815 * ih)
    jx0 -= int(0.02 * iw)
    hh = jy1 - jy0
    wood = early.crop((jx0, jy0 - hh, iw, jy0)).transpose(Image.FLIP_TOP_BOTTOM)  # same light, just above
    m = Image.new("L", wood.size, 0)
    f = int(0.03 * iw)
    ImageDraw.Draw(m).rectangle((f, f // 2, wood.size[0] + f, wood.size[1] - f // 2), fill=255)
    early.paste(wood, (jx0, jy0), m.filter(ImageFilter.GaussianBlur(f / 2)))
    early.alpha_composite(hand_layer(base.size, secret=False))
    early = early.convert("RGB")
    early.save(out_dir / "r06-early.png")

    full = (0.0, 0.0, 1.0, 1.0)
    near = (0.16, 0.16, 1.0, 1.0)          # 1.19x push, bottom-right anchored
    full_in = (0.01, 0.01, 1.0, 1.0)

    tight = [rect_lerp(full, near, ease(i / 119)) for i in range(120)] + [near] * 72
    wide = [rect_lerp(near, full, ease(i / 119)) for i in range(120)] + \
           [rect_lerp(full, full_in, i / 71) for i in range(72)]
    render(early, tight, out_dir / "r06-tight.mp4")
    render(page, wide, out_dir / "r06-wide.mp4")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
