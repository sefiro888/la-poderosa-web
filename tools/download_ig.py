"""Download media listed in tools/ig_manifest.json into assets/ig/ (skips course content)."""
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "ig"
OUT.mkdir(parents=True, exist_ok=True)
SKIP = ("daatqkdobg", "dfl83awsn9u", "ddwl3htsw_a", "dapba7dsubs")

items = json.loads((ROOT / "tools" / "ig_manifest.json").read_text(encoding="utf-8"))
ok = fail = 0
for it in items:
    if it["file"].startswith(SKIP):
        continue
    dest = OUT / it["file"]
    if dest.exists() and dest.stat().st_size > 5000:
        ok += 1
        continue
    req = urllib.request.Request(it["url"], headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36",
        "Referer": "https://www.instagram.com/",
    })
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        dest.write_bytes(data)
        ok += 1
        print("OK  ", it["file"], len(data))
    except Exception as e:  # noqa: BLE001
        fail += 1
        print("FAIL", it["file"], e)
print("done", ok, "ok,", fail, "failed")
