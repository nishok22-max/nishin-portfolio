"""
Cut the skier poses out of their chroma-green background and export web sizes.

Usage: python3 scripts/cutout-skier.py
Reads  design-refs/skier-raw/final-0N.webp
Writes public/skier/skier-0N-<name>-{640,320}.webp (transparent)
       design-refs/skier-check.png (all poses on the site's paper colour)
"""

from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "design-refs" / "skier-raw"
OUT = ROOT / "public" / "skier"
NAMES = ["pushoff", "glide", "carve", "jump", "stop"]
SIZES = [640, 320]
PAPER = (245, 247, 249)
PAD = 12  # px of transparent margin kept around the figure


def key_out(img: Image.Image) -> Image.Image:
    rgb = np.asarray(img.convert("RGB")).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    # How much greener than the strongest other channel.
    green = g - np.maximum(r, b)
    # Fully transparent above 90, fully opaque below 30, soft ramp between.
    alpha = np.clip((90 - green) / 60, 0, 1)
    # Despill: pull green down to the other channels on semi-transparent edges.
    spill = green > 0
    rgb[..., 1] = np.where(spill, np.minimum(g, np.maximum(r, b)), g)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def crop_to_figure(img: Image.Image) -> Image.Image:
    a = np.asarray(img)[..., 3]
    ys, xs = np.nonzero(a > 8)
    box = (
        max(xs.min() - PAD, 0),
        max(ys.min() - PAD, 0),
        min(xs.max() + PAD, img.width),
        min(ys.max() + PAD, img.height),
    )
    return img.crop(box)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    checks = []
    for i, name in enumerate(NAMES, start=1):
        src = RAW / f"final-0{i}.webp"
        fig = crop_to_figure(key_out(Image.open(src)))
        for size in SIZES:
            scale = size / max(fig.size)
            resized = fig.resize((round(fig.width * scale), round(fig.height * scale)), Image.LANCZOS)
            dest = OUT / f"skier-0{i}-{name}-{size}.webp"
            resized.save(dest, "WEBP", quality=82 if size <= 320 else 70, method=6)
            print(f"{dest.name}: {resized.size[0]}x{resized.size[1]}, {dest.stat().st_size // 1024} KB")
        tile = Image.new("RGBA", (420, 420), PAPER + (255,))
        thumb = fig.copy()
        thumb.thumbnail((400, 400), Image.LANCZOS)
        tile.alpha_composite(thumb, ((420 - thumb.width) // 2, (420 - thumb.height) // 2))
        checks.append(tile)

    sheet = Image.new("RGB", (420 * len(checks), 420), PAPER)
    for i, t in enumerate(checks):
        sheet.paste(t.convert("RGB"), (i * 420, 0))
    sheet.save(ROOT / "design-refs" / "skier-check.png")


if __name__ == "__main__":
    main()
