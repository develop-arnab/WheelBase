#!/usr/bin/env python3
"""
Responsive images for the site.

Source pictures live in assets/images/ (any of .jpg .jpeg .png .webp .avif .heic
that Pillow can open). For each one this writes, under public/img/:

    <name>-<width>.avif and <name>-<width>.webp   at 480, 800, 1200, 1600 and 2400 px wide
                                                  (never wider than the source)

and records it in src/data/images.json with its size and a tiny blurred
preview that shows while the real file loads. <name> is the path under
assets/images/ without the extension, e.g. "fleet/red-sky-card" or
"photos/nantucket-dock".

Run it after adding or changing pictures:

    python3 tools/images.py            # only new or changed sources
    python3 tools/images.py --all      # everything again

Needs Python 3.9+ and Pillow 11.2+ (for AVIF): pip install --upgrade pillow
Phone photos are turned upright using their EXIF orientation and stripped of
their metadata (including GPS) on the way out.
"""
import base64
import hashlib
import io
import json
import sys
from pathlib import Path

from PIL import Image, ImageOps, features

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "images"
OUT = ROOT / "public" / "img"
MANIFEST = ROOT / "src" / "data" / "images.json"
WIDTHS = [480, 800, 1200, 1600, 2400]
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".heic"}
AVIF_QUALITY = 52
WEBP_QUALITY = 80


def preview(im: Image.Image) -> str:
    """A 24 px wide copy, blurred by an SVG filter so it scales up smoothly."""
    w, h = im.size
    tiny = im.resize((24, max(1, round(24 * h / w))), Image.LANCZOS)
    buf = io.BytesIO()
    tiny.save(buf, "WEBP", quality=45)
    data = base64.b64encode(buf.getvalue()).decode()
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'
        f'<filter id="b" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="{max(w, h) / 40:.0f}"/>'
        f'<feComponentTransfer><feFuncA type="discrete" tableValues="1 1"/></feComponentTransfer></filter>'
        f'<image filter="url(#b)" width="100%" height="100%" preserveAspectRatio="none" href="data:image/webp;base64,{data}"/></svg>'
    )
    if im.mode == "RGBA":
        # keep transparency for cutouts: drop the filter step that makes the blur opaque
        svg = svg.replace('<feComponentTransfer><feFuncA type="discrete" tableValues="1 1"/></feComponentTransfer>', "")
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode()


def digest(src: Path) -> str:
    return hashlib.sha1(src.read_bytes()).hexdigest()[:12]


def process(src: Path, name: str) -> dict:
    im = Image.open(src)
    im = ImageOps.exif_transpose(im)
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    im = im.convert("RGBA" if has_alpha else "RGB")
    w, h = im.size
    widths = [x for x in WIDTHS if x < w] + [min(w, WIDTHS[-1])]
    widths = sorted(set(widths))
    for x in widths:
        y = round(h * x / w)
        frame = im if x == w else im.resize((x, y), Image.LANCZOS)
        dest = OUT / f"{name}-{x}"
        dest.parent.mkdir(parents=True, exist_ok=True)
        frame.save(dest.with_suffix(".webp"), "WEBP", quality=WEBP_QUALITY, method=6)
        frame.save(dest.with_suffix(".avif"), "AVIF", quality=AVIF_QUALITY, speed=7)
    return {"w": w, "h": h, "widths": widths, "alpha": has_alpha, "preview": preview(im), "hash": digest(src)}


def main() -> None:
    if not features.check("avif"):
        sys.exit("This Pillow can't write AVIF. Run: pip install --upgrade pillow")
    redo = "--all" in sys.argv
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() and not redo else {}
    seen = set()
    for src in sorted(SRC.rglob("*")):
        if src.suffix.lower() not in EXTS:
            continue
        name = src.relative_to(SRC).with_suffix("").as_posix()
        seen.add(name)
        if name in manifest and manifest[name].get("hash") == digest(src):
            continue
        manifest[name] = process(src, name)
        print(f"{name}: {manifest[name]['w']}x{manifest[name]['h']} -> {manifest[name]['widths']}")
    for gone in set(manifest) - seen:
        del manifest[gone]
        print(f"{gone}: source removed (delete its files under public/img/ by hand)")
    MANIFEST.write_text(json.dumps(dict(sorted(manifest.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()
