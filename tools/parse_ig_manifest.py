"""Parse the Instagram media list reported by the collector subagent (from this
conversation's transcript) into a manifest: tools/ig_manifest.json"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOGS = Path(r"C:\Users\sefir\.gemini\antigravity\brain\aed33689-1cb1-4065-97d9-3782a164ad78\.system_generated\logs")

pattern = re.compile(
    r"\[(video|poster|image), `([^`]+)`, `([^`]+)`, `([^`]*)`, `(https://[^`]+)`\]"
)

items = {}
for name in ("transcript_full.jsonl", "transcript.jsonl"):
    p = LOGS / name
    if not p.exists():
        continue
    raw = p.read_text(encoding="utf-8", errors="ignore")
    # entries may be JSON-escaped inside the log lines
    candidates = [raw, raw.replace('\\"', '"').replace("\\\\", "\\")]
    try:
        for line in raw.splitlines():
            obj = json.loads(line)
            candidates.append(json.dumps(obj, ensure_ascii=False))
    except Exception:
        pass
    for text in candidates:
        text = text.replace("\\u0026", "&")
        for m in pattern.finditer(text):
            kind, fname, link, cap, url = m.groups()
            url = url.replace("\\u0026", "&")
            items.setdefault(fname.lower(), {
                "type": kind, "file": fname.lower(), "permalink": link,
                "caption": cap, "url": url,
            })

out = ROOT / "tools" / "ig_manifest.json"
out.write_text(json.dumps(list(items.values()), indent=1, ensure_ascii=False), encoding="utf-8")
print(len(items), "items")
for it in items.values():
    print(it["type"], it["file"], "|", it["caption"][:70])
