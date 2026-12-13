#!/usr/bin/env python3
"""Структурні перевірки (без мережі). Код виходу 1 при помилках.
Перевіряє: шапка/футер актуальні, внутрішні посилання не биті, canonical у формі .html,
немає інлайн-скриптів (CSP), кожна сторінка має CSP-мета, кожна сторінка має по одному блоку shared:head/header/footer."""
import re, sys, pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parent.parent
_b = re.search(r'<base href="([^"]*)"', (ROOT / "404.html").read_text(encoding="utf-8"))
_prefix = (_b.group(1).strip("/") + "/") if _b and _b.group(1).strip("/") else ""
pages = sorted(ROOT.glob("*.html"))
names = {p.name for p in pages}
errors = []

r = subprocess.run([sys.executable, str(ROOT / "tools/build-shared.py"), "--check"], capture_output=True, text=True)
if r.returncode: errors.append(r.stdout.strip())

for p in pages:
    t = p.read_text(encoding="utf-8")
    for href in re.findall(r'href="([^"#?]+\.html)(?:#[^"]*)?"', t):
        if not href.startswith("http") and href not in names:
            errors.append(f"{p.name}: биті внутрішнє посилання {href}")
    for blk in ("head", "header", "footer"):
        if t.count(f"<!-- shared:{blk} -->") != 1 or t.count(f"<!-- /shared:{blk} -->") != 1:
            errors.append(f"{p.name}: немає (або зламано) блок shared:{blk}: запустіть tools/build-shared.py")
    for src in re.findall(r'(?:src|href)="((?:js|css)/[^"]+)"', t):
        if not (ROOT / src).exists(): errors.append(f"{p.name}: немає файлу {src}")
    m = re.search(r'rel="canonical" href="https?://[^/"]+(/[^"]*)"', t)
    if m and not (m.group(1) in ("/", "/" + _prefix) or m.group(1).endswith(".html")):
        errors.append(f"{p.name}: canonical без .html ({m.group(1)})")
    if re.search(r'<script(?![^>]*(?:src=|ld\+json))[^>]*>', t): errors.append(f"{p.name}: інлайн-скрипт (порушує CSP)")
    if "Content-Security-Policy" not in t: errors.append(f"{p.name}: немає CSP")

sm = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
for loc in re.findall(r"<loc>https?://[^/<]+/([^<]*)</loc>", sm):
    if _prefix and loc.startswith(_prefix): loc = loc[len(_prefix):]
    if loc and loc not in names: errors.append(f"sitemap: немає сторінки {loc}")

print("\n".join("✗ " + e for e in errors) if errors else "✓ структура сайту")
sys.exit(1 if errors else 0)
