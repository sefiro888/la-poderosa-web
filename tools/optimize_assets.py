"""Optimize brand assets: transparent/cropped logo variants + web-sized JPGs."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
SRC_LOGO = ROOT / "logo para la web.png"


def make_logo():
    src = Image.open(SRC_LOGO).convert("RGBA")
    flat = Image.new("RGBA", src.size, (255, 255, 255, 255))
    flat.alpha_composite(src)
    im = flat.convert("L")
    # ink mask: dark pixels become opaque
    mask = im.point(lambda p: 255 if p < 200 else (0 if p > 245 else int((245 - p) * 255 / 45)))
    bbox = mask.getbbox()
    mask = mask.crop(bbox)
    w, h = mask.size
    pad = int(h * 0.04)
    for name, color in (("logo-ink.png", (26, 25, 24)), ("logo-white.png", (250, 248, 245))):
        out = Image.new("RGBA", (w + pad * 2, h + pad * 2), color + (0,))
        solid = Image.new("RGBA", (w, h), color + (255,))
        solid.putalpha(mask)
        out.paste(solid, (pad, pad), solid)
        out.thumbnail((900, 900), Image.LANCZOS)
        out.save(IMG / name, optimize=True)
        print(name, out.size)
    # icon-only (sewing machine) variants: top ~40% of the cropped mark
    icon_mask = mask.crop((0, 0, w, int(h * 0.42)))
    icon_mask = icon_mask.crop(icon_mask.getbbox())
    iw, ih = icon_mask.size
    for name, color in (("icon-ink.png", (26, 25, 24)), ("icon-white.png", (250, 248, 245))):
        side = max(iw, ih) + 40
        out = Image.new("RGBA", (side, side), color + (0,))
        solid = Image.new("RGBA", (iw, ih), color + (255,))
        solid.putalpha(icon_mask)
        out.paste(solid, ((side - iw) // 2, (side - ih) // 2), solid)
        out.thumbnail((256, 256), Image.LANCZOS)
        out.save(IMG / name, optimize=True)
        print(name, out.size)


def web_jpgs(max_side=1800, quality=82):
    for p in IMG.glob("*.jpg"):
        im = Image.open(p)
        im = ImageOps.exif_transpose(im).convert("RGB")
        if max(im.size) > max_side or p.stat().st_size > 900_000:
            im.thumbnail((max_side, max_side), Image.LANCZOS)
            im.save(p, "JPEG", quality=quality, optimize=True, progressive=True)
            print("optimized", p.name, im.size, p.stat().st_size)


if __name__ == "__main__":
    make_logo()
    web_jpgs()
