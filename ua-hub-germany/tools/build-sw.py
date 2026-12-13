#!/usr/bin/env python3
"""Генерує у sw.js список файлів для офлайну (PRECACHE) і версію кешу (VERSION).

Версія = хеш вмісту цих файлів: змінили будь-яку сторінку/стиль/скрипт, версія змінюється,
браузер ставить новий service worker і оновлює кеш.
  python3 tools/build-sw.py           записати sw.js
  python3 tools/build-sw.py --check   лише перевірити, що список повний і всі файли існують
                                      (версію НЕ порівнює: її перераховує Deploy перед збіркою)
"""
import re, sys, hashlib, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SW = ROOT / "sw.js"
EXCLUDE_HTML = {"404.html"}  # 404 лише для GitHub Pages (має <base href>)


def files():
    out = [p.name for p in sorted(ROOT.glob("*.html")) if p.name not in EXCLUDE_HTML]
    out += [f"css/{p.name}" for p in sorted((ROOT / "css").glob("*.css"))]
    out += [f"js/{p.name}" for p in sorted((ROOT / "js").glob("*.js"))]
    out += ["favicon.svg", "manifest.webmanifest"]
    out += [f"icons/{p.name}" for p in sorted((ROOT / "icons").glob("*.png"))]
    return out


def version(names):
    h = hashlib.sha256()
    for n in names:
        h.update(n.encode()); h.update((ROOT / n).read_bytes())
    return h.hexdigest()[:10]


def block(names):
    items = ",\n".join(f'  "{n}"' for n in ["./"] + names)
    return f'// <build-sw:begin>\nconst VERSION = "{version(names)}";\nconst PRECACHE = [\n{items}\n];\n// <build-sw:end>'


def main():
    names = files()
    missing = [n for n in names if not (ROOT / n).is_file()]
    if missing:
        print("✗ немає файлів:", ", ".join(missing)); sys.exit(1)
    text = SW.read_text(encoding="utf-8")
    pat = re.compile(r"// <build-sw:begin>.*?// <build-sw:end>", re.S)
    if not pat.search(text):
        print("✗ у sw.js немає маркерів build-sw"); sys.exit(1)
    if "--check" in sys.argv:
        listed = re.findall(r'^\s+"([^"]+)"', pat.search(text).group(0), re.M)
        want = ["./"] + names
        if listed != want:
            print("✗ PRECACHE у sw.js застарів. Додано:", sorted(set(want) - set(listed)) or "—",
                  "Зайве:", sorted(set(listed) - set(want)) or "—", "→ python3 tools/build-sw.py"); sys.exit(1)
        print("✓ sw.js: список файлів для офлайну актуальний"); return
    SW.write_text(pat.sub(lambda _: block(names), text), encoding="utf-8")
    print(f"sw.js оновлено: {len(names) + 1} адрес, версія {version(names)}")


if __name__ == "__main__":
    main()
