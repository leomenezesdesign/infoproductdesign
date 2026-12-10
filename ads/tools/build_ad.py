#!/usr/bin/env python3
"""Build a text-card ad from b-roll clips with ffmpeg.
Usage: build_ad.py <spec.json> <out.mp4> [WxH]
"""
import json, os, subprocess, sys, tempfile, shutil

FONT_X = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
FONT_M = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
FONT_SYM = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
WHITE = "0xFFFFFF"; GREEN = "0x82FF1F"; RED = "0xFF5A5A"; DARK = "0x0A0A0A"
FPS = 30; XF = 0.3

def esc(t):
    return t.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’").replace("%", "\\%")

def drawtext_lines(lines, W, H, tmpdir, idx, y_center):
    """lines: list of dicts {text,color,size,font,gap}. Returns filter string stacking them centered."""
    heights = []
    for ln in lines:
        heights.append(int(ln.get("size", 72) * 1.22) + ln.get("gap", 0))
    total = sum(heights)
    y = int(y_center - total / 2)
    parts = []
    for i, ln in enumerate(lines):
        fpath = {"x": FONT_X, "m": FONT_M, "sym": FONT_SYM}[ln.get("font", "x")]
        tf = os.path.join(tmpdir, f"t{idx}_{i}.txt")
        with open(tf, "w") as f: f.write(ln["text"])
        size = ln.get("size", 72)
        color = ln.get("color", WHITE)
        box = ln.get("box", True)
        boxp = f":box=1:boxcolor=black@0.42:boxborderw={int(size*0.28)}" if box else ""
        parts.append(f"drawtext=fontfile={fpath}:textfile={tf}:fontsize={size}:fontcolor={color}:x=(w-text_w)/2:y={y}{boxp}")
        y += heights[i]
    return ",".join(parts)

def build_segment(card, W, H, tmpdir, idx):
    out = os.path.join(tmpdir, f"seg{idx}.mp4")
    dur = card["dur"]
    y_center = card.get("y", 0.60) * H
    text = drawtext_lines(card["lines"], W, H, tmpdir, idx, y_center)
    if card.get("end"):
        src = ["-f", "lavfi", "-i", f"color=c={DARK}:s={W}x{H}:r={FPS}:d={dur}"]
        vf = f"format=yuv420p,{text}"
        # fake button
        if card.get("button"):
            bw, bh = int(W*0.72), int(H*0.058)
            bx, by = (W-bw)//2, int(card.get("by", 0.70)*H)
            tf = os.path.join(tmpdir, f"btn{idx}.txt")
            open(tf, "w").write(card["button"])
            vf += f",drawbox=x={bx}:y={by}:w={bw}:h={bh}:color={GREEN}:t=fill,drawtext=fontfile={FONT_X}:textfile={tf}:fontsize={int(bh*0.42)}:fontcolor={DARK}:x=(w-text_w)/2:y={by}+({bh}-text_h)/2"
        cmd = ["ffmpeg", "-y", "-v", "error"] + src + ["-t", str(dur), "-vf", vf, "-r", str(FPS), "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", out]
    else:
        clip = card["clip"]; ss = card.get("ss", 0)
        # scale 9:16 source to full width, crop to H centered, slight darken, text
        vf = (f"scale={W}:-2,crop={W}:{H}:0:(ih-{H})/2,eq=brightness=-0.06:contrast=1.05,"
              f"fps={FPS},format=yuv420p,{text}")
        cmd = ["ffmpeg", "-y", "-v", "error", "-ss", str(ss), "-i", clip, "-t", str(dur), "-an", "-vf", vf, "-r", str(FPS), "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", out]
    subprocess.run(cmd, check=True)
    return out, dur

def main():
    spec = json.load(open(sys.argv[1])); outp = sys.argv[2]
    W, H = (int(v) for v in (sys.argv[3] if len(sys.argv) > 3 else "1080x1920").split("x"))
    base = os.path.dirname(os.path.abspath(sys.argv[1]))
    tmpdir = tempfile.mkdtemp(prefix="ad_")
    segs = []
    for i, card in enumerate(spec["cards"]):
        if "clip" in card: card["clip"] = os.path.join(base, card["clip"])
        segs.append(build_segment(card, W, H, tmpdir, i))
    # xfade chain
    inputs = []; 
    for p, _ in segs: inputs += ["-i", p]
    fc = []; prev = "[0:v]"; offset = 0.0
    for i in range(1, len(segs)):
        offset += segs[i-1][1] - XF
        lab = f"[v{i}]" if i < len(segs)-1 else "[vout]"
        fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={XF}:offset={offset:.3f}{lab}")
        prev = lab
    if len(segs) == 1: fc = ["[0:v]copy[vout]"]
    cmd = ["ffmpeg", "-y", "-v", "error"] + inputs + ["-filter_complex", ";".join(fc), "-map", "[vout]", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", outp]
    subprocess.run(cmd, check=True)
    shutil.rmtree(tmpdir)
    print("wrote", outp)

main()
