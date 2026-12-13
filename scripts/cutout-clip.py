"""
Turns the green-screen drop-in clip into one transparent WebP sprite sheet.

  python3 scripts/cutout-clip.py <clip.mp4>            # desktop sprite
  python3 scripts/cutout-clip.py <clip.mp4> 0.4 -sm    # smaller sprite for phones

Writes public/skier/dropin-sprite<suffix>.webp and prints the numbers that go into
DROPIN (or DROPIN_SM) in lib/slope/assets.ts. Needs ffmpeg, numpy and Pillow.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FIRST, LAST = 0, 35  # frames that hold the push-off → tuck motion (0-based)
STEP = 2             # keep every 2nd frame (12 fps of motion is enough for a scroll scrub)
SCALE = 0.7          # skier ends up ~355px tall in the sprite
COLS = 6
PAD = 8


def read_frames(path: str):
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", path],
        capture_output=True, check=True, text=True,
    )
    s = json.loads(probe.stdout)["streams"][0]
    w, h = s["width"], s["height"]
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True, check=True,
    ).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    return frames[FIRST : LAST + 1 : STEP].astype(np.float32)


def key(rgb: np.ndarray) -> np.ndarray:
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    green = g - np.maximum(r, b)
    alpha = np.clip((90 - green) / 60, 0, 1)
    # despill: no pixel may be greener than its strongest other channel
    g = np.minimum(g, np.maximum(r, b))
    # the clip runs slightly lavender; nudge cool tones back to the stills' ice blue
    cool = (b >= r) & ((r + g + b) / 3 > 140)
    r = np.where(cool, r * 0.94, r)
    g = np.where(cool, np.minimum(g * 1.015, 255), g)
    out = np.dstack([r, g, b, alpha * 255])
    return np.clip(out, 0, 255).astype(np.uint8)


def bbox(alpha: np.ndarray, thresh=24):
    ys, xs = np.where(alpha > thresh)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    global SCALE
    if len(sys.argv) > 2:
        SCALE = float(sys.argv[2])
    suffix = sys.argv[3] if len(sys.argv) > 3 else ""
    keyed = [key(f) for f in read_frames(sys.argv[1])]

    boxes = [bbox(k[..., 3]) for k in keyed]
    x0 = max(min(b[0] for b in boxes) - PAD, 0)
    y0 = max(min(b[1] for b in boxes) - PAD, 0)
    x1 = max(b[2] for b in boxes) + PAD
    y1 = max(b[3] for b in boxes) + PAD
    cw, ch = round((x1 - x0) * SCALE), round((y1 - y0) * SCALE)

    rows = -(-len(keyed) // COLS)
    sheet = Image.new("RGBA", (cw * COLS, ch * rows), (0, 0, 0, 0))
    for i, k in enumerate(keyed):
        cell = Image.fromarray(k[y0:y1, x0:x1], "RGBA").resize((cw, ch), Image.LANCZOS)
        sheet.paste(cell, ((i % COLS) * cw, (i // COLS) * ch))

    out = ROOT / "public" / "skier" / f"dropin-sprite{suffix}.webp"
    sheet.save(out, "WEBP", quality=72, method=6)

    # First frame's skier box, in cell pixels: this is what lines up with the push-off still.
    fx0, fy0, fx1, fy1 = boxes[0]
    meta = {
        "frames": len(keyed),
        "cols": COLS,
        "cellW": cw,
        "cellH": ch,
        "anchorX": round(((fx0 + fx1) / 2 - x0) * SCALE, 1),
        "anchorY": round((fy1 - y0) * SCALE, 1),
        "skierH": round((fy1 - fy0) * SCALE, 1),
    }
    print(json.dumps(meta))
    print(f"{out.relative_to(ROOT)}: {out.stat().st_size // 1024} KB, sheet {sheet.size}")

    # Review strip on paper: every 5th frame
    picks = list(range(0, len(keyed), 3))
    strip = Image.new("RGBA", (cw * len(picks), ch), (245, 247, 249, 255))
    for j, i in enumerate(picks):
        cell = sheet.crop(((i % COLS) * cw, (i // COLS) * ch, (i % COLS + 1) * cw, (i // COLS + 1) * ch))
        strip.alpha_composite(cell, (j * cw, 0))
    strip.convert("RGB").save(ROOT / "design-refs" / f"dropin-check{suffix}.png")


if __name__ == "__main__":
    main()
