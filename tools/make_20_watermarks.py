"""Generate 20 high-craft transparent ink & cream tailoring watermarks
from the fine-art engravings, official logos, and real atelier photographs."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
IG = ROOT / "assets" / "ig"
BRAIN = Path(r"C:\Users\sefir\.gemini\antigravity\brain\aed33689-1cb1-4065-97d9-3782a164ad78")

MANNEQUIN_SRC = BRAIN / "couture_mannequin_engraving_1797376831036.jpg"
EMBLEM_SRC = BRAIN / "mediterranean_botanical_tailoring_emblem_1797376832110.jpg"
PATTERN_SRC = BRAIN / "bespoke_tailoring_pattern_plate_1797376840346.jpg"


def save_dual(mask: Image.Image, out_name: str, max_side: int = 760):
    bbox = mask.getbbox()
    if bbox:
        mask = mask.crop(bbox)
    mask.thumbnail((max_side, max_side), Image.LANCZOS)
    w, h = mask.size
    for suffix, rgb in (("ink", (26, 25, 24)), ("cream", (250, 248, 245))):
        out = Image.new("RGBA", (w, h), rgb + (255,))
        out.putalpha(mask)
        out.save(IMG / f"{out_name}-{suffix}.png", optimize=True)


def from_bw_plate(src: Path, crop_box=None) -> Image.Image:
    g = Image.open(src).convert("L")
    if crop_box:
        w, h = g.size
        g = g.crop((int(w * crop_box[0]), int(h * crop_box[1]), int(w * crop_box[2]), int(h * crop_box[3])))
    return g.point(lambda p: 255 if p < 145 else (0 if p > 236 else int((236 - p) * 255 / 91)))


def vignette_mask(w: int, h: int) -> Image.Image:
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    pad_x, pad_y = int(w * 0.08), int(h * 0.08)
    d.ellipse((pad_x, pad_y, w - pad_x, h - pad_y), fill=255)
    return m.filter(ImageFilter.GaussianBlur(radius=max(16, int(min(w, h) * 0.09))))


def etching_from_photo(src: Path, crop_box=None, cutoff: int = 56) -> Image.Image:
    im = Image.open(src).convert("L")
    if crop_box:
        w, h = im.size
        im = im.crop((int(w * crop_box[0]), int(h * crop_box[1]), int(w * crop_box[2]), int(h * crop_box[3])))
    im = im.filter(ImageFilter.SMOOTH_MORE)
    edges = im.filter(ImageFilter.FIND_EDGES)
    edges = ImageOps.autocontrast(edges, cutoff=2)
    mask = edges.point(lambda p: 0 if p < cutoff else min(255, int((p - cutoff) * 1.9)))
    vig = vignette_mask(*mask.size)
    # Multiply with soft oval vignette so no rectangular border ever shows
    mpx = mask.load()
    vpx = vig.load()
    for y in range(mask.height):
        for x in range(mask.width):
            mpx[x, y] = (mpx[x, y] * vpx[x, y]) // 255
    return mask


# 1..6: Fine-art engraving plates & focused high-detail crops
save_dual(from_bw_plate(PATTERN_SRC), "wm-01")
save_dual(from_bw_plate(PATTERN_SRC, (0.0, 0.0, 0.56, 1.0)), "wm-05")       # Delantero solapa & pinzas
save_dual(from_bw_plate(PATTERN_SRC, (0.45, 0.0, 1.0, 1.0)), "wm-06")       # Curva francesa & manga sastre
save_dual(from_bw_plate(MANNEQUIN_SRC), "wm-04")
save_dual(from_bw_plate(MANNEQUIN_SRC, (0.05, 0.0, 0.95, 0.52)), "wm-07")   # Cuello, solapa & cinta métrica
save_dual(from_bw_plate(EMBLEM_SRC), "wm-15")
save_dual(from_bw_plate(EMBLEM_SRC, (0.2, 0.2, 0.8, 0.8)), "wm-09")         # Aguja & rosa de los vientos

# 7..17: Fine copperplate contour etchings extracted from real atelier photos
save_dual(etching_from_photo(IMG / "machine-poderosa.jpg", (0.28, 0.32, 1.0, 0.96), 54), "wm-02")
save_dual(etching_from_photo(IMG / "editorial-pattern-table.jpg", (0.12, 0.15, 0.88, 0.88), 58), "wm-03")
save_dual(etching_from_photo(IMG / "hands-basting.jpg", (0.05, 0.1, 0.95, 0.9), 58), "wm-08")
save_dual(etching_from_photo(IMG / "fabric-swatches.jpg", (0.1, 0.1, 0.9, 0.9), 58), "wm-10")
save_dual(etching_from_photo(IMG / "swatch-linen.jpg", (0.1, 0.1, 0.9, 0.9), 64), "wm-11")
save_dual(etching_from_photo(IMG / "swatch-wool.jpg", (0.1, 0.1, 0.9, 0.9), 64), "wm-12")
save_dual(etching_from_photo(IMG / "carmela-mannequin.jpg", (0.1, 0.05, 0.9, 0.95), 56), "wm-13")
save_dual(etching_from_photo(IMG / "real-barcelona-archive.jpg", (0.08, 0.02, 0.72, 0.88), 58), "wm-14")
save_dual(etching_from_photo(IG / "dgpivkvgmev-2-atelier-escaparate-sombreros.jpg", (0.1, 0.05, 0.9, 0.95), 56), "wm-16")
save_dual(etching_from_photo(IMG / "kimono-okinawa.jpg", (0.12, 0.08, 0.88, 0.92), 54), "wm-17")
save_dual(etching_from_photo(IMG / "capsule-travel-bag.jpg", (0.1, 0.1, 0.9, 0.9), 56), "wm-18")
save_dual(etching_from_photo(IMG / "real-toile-vest.jpg", (0.06, 0.04, 0.94, 0.94), 56), "wm-19")
save_dual(etching_from_photo(IMG / "real-cutting-table.jpg", (0.05, 0.05, 0.95, 0.95), 58), "wm-20")

print("Generated 20 dual (ink/cream) transparent watermarks.")
