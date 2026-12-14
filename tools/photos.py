"""
Resize the client's photos for the site (run again if the selection changes).

  python3 tools/photos.py "<folder with 'Photos for Website'>"

Writes web-sized WebP files to public/photos/<vehicle-id>/NN.webp and
public/photos/site/*.webp. The picks (cover first) are listed below; the
site and the content manager point at the resulting paths (src/content/site.json).
Needs Pillow. Photos stay under 1280px wide: about 100-200 KB each.
"""
import os, sys
from PIL import Image, ImageOps

SRC = sys.argv[1] if len(sys.argv) > 1 else "Photos for Website"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "photos")

W26 = "2026 Jeep Wrangler Rubicon/2026 Jeep Wrangler Rubicon-%d.jpg"
W25 = "2025 Jeep Wrangler Rubicon/2025 Jeep Wrangler Rubicon-%d.jpg"
GR = "2026 Ineos Grenadier Fieldmaster/2026 INEOS Grenadier Fieldmaster-%d.jpg"
DF = "Land Rover Defender/IMG_%d.JPG"
GP = "General Promotional Photos/IMG_%04d.JPG"

SETS = {
    "jeep-wrangler-rubicon-2026": [W26 % n for n in (1, 2, 3, 6, 5, 7, 8, 9, 4, 11, 12, 13, 14, 20)],
    "jeep-wrangler-rubicon-2025": [W25 % n for n in (1, 3, 4, 2, 5, 6, 8, 9, 10, 11, 12)],
    "ineos-grenadier-fieldmaster": [GR % n for n in (1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12)],
    "land-rover-defender-130": [DF % n for n in (3710, 3708, 3709, 3726, 3711, 3727, 3728, 3729, 3714, 3715, 3719, 3721, 3717)],
}
SITE = {
    "banner": GP % 830,    # pale beach, over the hood of the Jeep
    "addons": GP % 878,    # blue Wrangler in front of a beach umbrella
    "closing": GP % 896,   # blue Wrangler by Nantucket harbour
}

def save(src, dst, width=1280):
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, src))).convert("RGB")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, "WEBP", quality=70, method=6)
    print(os.path.relpath(dst, OUT), im.size, os.path.getsize(dst) // 1024, "KB")

for vid, files in SETS.items():
    for i, f in enumerate(files, 1):
        save(f, os.path.join(OUT, vid, "%02d.webp" % i))
for name, f in SITE.items():
    save(f, os.path.join(OUT, "site", name + ".webp"))
