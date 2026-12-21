"""Optimize assets/ig images and build labelled contact sheets for review."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IG = ROOT / "assets" / "ig"
SHEETS = Path(r"C:\Users\sefir\.gemini\antigravity\brain\aed33689-1cb1-4065-97d9-3782a164ad78\scratch")
SHEETS.mkdir(parents=True, exist_ok=True)

files = sorted(IG.glob("*.jpg"))
for p in files:
    im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
    if max(im.size) > 1600 or p.stat().st_size > 700_000:
        im.thumbnail((1600, 1600), Image.LANCZOS)
        im.save(p, "JPEG", quality=80, optimize=True, progressive=True)

cell = 300
cols = 5
per_sheet = 20
for s in range(0, len(files), per_sheet):
    chunk = files[s:s + per_sheet]
    rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows * (cell + 28)), "white")
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(chunk):
        im = Image.open(p).convert("RGB")
        w, h = im.size
        im.thumbnail((cell, cell))
        x, y = (i % cols) * cell, (i // cols) * (cell + 28)
        sheet.paste(im, (x + (cell - im.width) // 2, y))
        d.text((x + 4, y + cell + 4), f"{p.stem[:34]} {w}x{h}", fill="black")
    out = SHEETS / f"ig_sheet_{s // per_sheet + 1}.jpg"
    sheet.save(out, quality=80)
    print(out)
