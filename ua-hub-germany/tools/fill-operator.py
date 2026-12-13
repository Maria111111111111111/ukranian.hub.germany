#!/usr/bin/env python3
"""Підставляє дані оператора й адресу сайту одним кроком, потім запускає перевірки.

Приклад:
  python3 tools/fill-operator.py --name "Імʼя Прізвище" \
      --address "Straße 1, 40213 Düsseldorf" --email "me@example.com" \
      --url https://USERNAME.github.io [--remove-draft]

--remove-draft прибирає блоки «ЧЕРНЕТКА» з impressum.html і datenschutz.html.
Робіть це ЛИШЕ після того, як перевірили юридичні тексти.
Без --remove-draft перевірка перед публікацією покаже ✗ за блоки ЧЕРНЕТКА: це навмисно.
"""
import argparse, html, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("--name", required=True)
ap.add_argument("--address", required=True)
ap.add_argument("--email", required=True)
ap.add_argument("--url", required=True, help="https://USERNAME.github.io або .../repo-name, без / в кінці")
ap.add_argument("--remove-draft", action="store_true")
a = ap.parse_args()

if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", a.email):
    sys.exit("✗ Схоже, e-mail некоректний")
if not re.match(r"https://[^/\s]+(/[^\s]*)?$", a.url):
    sys.exit("✗ --url має починатися з https://")
url = a.url.rstrip("/")

def sub(text, js):
    vals = {"{{OPERATOR_NAME}}": a.name, "{{OPERATOR_ADDRESS}}": a.address, "{{OPERATOR_EMAIL}}": a.email}
    for k, v in vals.items():
        if js:   # токен усередині рядка JS
            v = v.replace("\\", "\\\\").replace('"', '\\"').replace("'", "\\'")
        else:
            v = html.escape(v, quote=True) if k != "{{OPERATOR_EMAIL}}" else v
        text = text.replace(k, v)
    return text

skip = {"_archive", "tests", "tools", "docs", ".git", ".github"}
changed = 0
for p in ROOT.rglob("*"):
    if not p.is_file() or p.suffix not in {".html", ".js", ".xml", ".txt"}: continue
    if skip & set(p.relative_to(ROOT).parts): continue
    s = p.read_text(encoding="utf-8"); n = sub(s, p.suffix == ".js")
    n = n.replace("https://your-domain.example", url)
    if p.name in ("impressum.html", "datenschutz.html") and a.remove_draft:
        n = re.sub(r'\s*<div class="draft-note" data-draft>.*?</div>', "", n, flags=re.S)
    if n != s: p.write_text(n, encoding="utf-8"); changed += 1

base = re.sub(r"^https?://[^/]+", "", url) + "/"
f = ROOT / "404.html"
f.write_text(re.sub(r'<base href="[^"]*">', f'<base href="{base}">', f.read_text(encoding="utf-8")), encoding="utf-8")
print(f"Оновлено файлів: {changed}. Адреса: {url}, base у 404.html: {base}")

subprocess.run([sys.executable, "tools/build-sw.py"], cwd=ROOT, check=True)
r = subprocess.run(["bash", "tools/check-before-publish.sh"], cwd=ROOT)
sys.exit(r.returncode)
