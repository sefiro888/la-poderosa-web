"""Convert fine-art black-on-white engraving plates into transparent ink & cream PNG watermarks."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
BRAIN = Path(r"C:\Users\sefir\.gemini\antigravity\brain\aed33689-1cb1-4065-97d9-3782a164ad78")

PLATES = {
    "wm-mannequin": BRAIN / "couture_mannequin_engraving_1797376831036.jpg",
    "wm-emblem": BRAIN / "mediterranean_botanical_tailoring_emblem_1797376832110.jpg",
    "wm-pattern": BRAIN / "bespoke_tailoring_pattern_plate_1797376840346.jpg",
}


def save_dual_png(mask: Image.Image, base_name: str, max_side: int = 900):
    bbox = mask.getbbox()
    if bbox:
        mask = mask.crop(bbox)
    mask.thumbnail((max_side, max_side), Image.LANCZOS)
    w, h = mask.size
    for suffix, rgb in (("ink", (26, 25, 24)), ("cream", (250, 248, 245))):
        out = Image.new("RGBA", (w, h), rgb + (255,))
        out.putalpha(mask)
        dest = IMG / f"{base_name}-{suffix}.png"
        out.save(dest, optimize=True)
        print("saved", dest.name, out.size)


for name, src in PLATES.items():
    gray = Image.open(src).convert("L")
    # Dark ink lines on white -> smooth alpha mask
    mask = gray.point(lambda p: 255 if p < 140 else (0 if p > 238 else int((238 - p) * 255 / 98)))
    save_dual_png(mask, name)

# Extract fine architectural contour etching from real-toile-vest.jpg
toile = Image.open(IMG / "real-toile-vest.jpg").convert("L").filter(ImageFilter.SMOOTH_MORE)
edges = toile.filter(ImageFilter.FIND_EDGES)
edges = ImageOps.autocontrast(edges, cutoff=2)
mask_toile = edges.point(lambda p: 0 if p < 48 else min(255, int((p - 48) * 1.6)))
save_dual_png(mask_toile, "wm-toile", max_side=820)
