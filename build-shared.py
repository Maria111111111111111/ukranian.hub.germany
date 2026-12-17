#!/usr/bin/env python3
"""Підставляє спільні <head>-блок (PWA), шапку та футер у всі *.html (щоб навігація працювала без JS).

Єдине джерело правди — цей файл. Змінили меню чи футер: відредагуйте шаблони нижче
і запустіть  python3 tools/build-shared.py  Скрипт ідемпотентний (маркери <!-- shared:... -->).
Перевірка без запису: python3 tools/build-shared.py --check
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BRAND = "UA Hub Germany"
COMPASS = ('<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
           '<circle cx="12" cy="12" r="9.2"/><path d="M14.8 9.2l-1.6 4.5-4.5 1.6 1.6-4.5z" fill="#EFA23A" stroke="#EFA23A"/></svg>')
PIN = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
       '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>')
MENU = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">'
        '<path d="M3 6h18M3 12h18M3 18h18"/></svg>')

NAV = [("guides.html", "Гайди"), ("plan.html", "Мій план"), ("index.html#categories", "Категорії"), ("about.html", "Про проєкт")]
CATEGORIES = [("deutsch.html", "Німецька мова"), ("arbeit.html", "Робота"), ("volunteering.html", "Волонтерство"),
              ("communities.html", "Спільноти"), ("free-courses.html", "Курси та можливості")]
ABOUT = [("about.html", "Про проєкт"), ("contact.html", "Контакти"), ("feedback.html", "Повідомити про помилку"), ("impressum.html", "Impressum"),
         ("datenschutz.html", "Конфіденційність (Datenschutz)")]
GUIDES = [("guides.html", "Усі гайди"), ("plan.html", "Мій план (чекліст)"), ("woerterbuch.html", "Словник і фрази"), ("scam.html", "Захист від шахраїв"), ("guide-anmeldung.html", "Anmeldung (реєстрація адреси)"),
          ("guide-jobcenter.html", "Jobcenter і виплати"), ("guide-integrationskurs.html", "Інтеграційний курс"),
          ("guide-anerkennung.html", "Визнання диплома"), ("guide-jobsuche.html", "Пошук роботи"),
          ("guide-bank.html", "Банківський рахунок"), ("guide-status.html", "Статус §24"),
          ("guide-insurance.html", "Страхування й лікар"), ("guide-housing.html", "Житло"), ("guide-kita-school.html", "Kita і школа")]
DISCLAIMER = "UA Hub Germany — незалежний інформаційний ресурс. Не є державною установою."


def links(items):
    return "".join(f'<a href="{h}">{t}</a>' for h, t in items)


def li(items):
    return "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in items)


HEADER = f"""<header class="site-header">
  <div class="header-inner">
    <a class="brand" href="index.html" aria-label="{BRAND} — на головну"><span class="brand-mark" aria-hidden="true">{COMPASS}</span> {BRAND}</a>
    <nav class="main-nav" aria-label="Головна навігація">{links(NAV)}<a class="btn btn-amber" href="index.html#categories">Знайти ресурс</a></nav>
    <div class="header-actions">
      <button class="menu-btn" id="mobile-menu-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Відкрити меню">{MENU}</button>
    </div>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Мобільна навігація"><div><div class="mobile-nav-inner">{links(NAV)}<a class="btn btn-amber btn-block" href="index.html#categories">Знайти ресурс</a></div></div></nav>
</header>"""

FOOTER = f"""<footer class="site-footer">
  <div class="container footer-top">
    <div>
      <div class="footer-brand"><span class="brand-mark" aria-hidden="true">{COMPASS}</span> {BRAND}</div>
      <span class="footer-pilot"><span style="color:#EFA23A;display:inline-flex;">{PIN}</span> NRW</span>
    </div>
    <div><h4>Категорії</h4><ul class="footer-links">{li(CATEGORIES)}</ul></div>
    <div><h4>Гайди</h4><ul class="footer-links">{li(GUIDES)}</ul></div>
    <div><h4>Про нас</h4><ul class="footer-links">{li(ABOUT)}</ul></div>
  </div>
  <div class="container footer-bottom">
    <p>{DISCLAIMER}</p>
    <p>© <span id="footer-year"></span> {BRAND}</p>
  </div>
</footer>"""

# Спільний блок <head> (PWA): маніфест, колір теми, іконка для iOS, js/site.js (service worker, друк).
HEAD_BLOCK = """<!-- shared:head -->
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#12213F">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<script src="js/site.js" defer></script>
<!-- /shared:head -->"""
HEAD_MARKER = re.compile(r'<!-- shared:head -->.*?<!-- /shared:head -->', re.S)

BLOCKS = {"header": ("app-header", HEADER), "footer": ("app-footer", FOOTER)}


def build(text):
    if HEAD_MARKER.search(text):
        text = HEAD_MARKER.sub(lambda _: HEAD_BLOCK, text)
    elif "</head>" in text:
        text = text.replace("</head>", HEAD_BLOCK + "\n</head>", 1)
    for name, (div_id, html) in BLOCKS.items():
        block = f'<!-- shared:{name} -->\n{html}\n<!-- /shared:{name} -->'
        marker = re.compile(rf'<!-- shared:{name} -->.*?<!-- /shared:{name} -->', re.S)
        empty = f'<div id="{div_id}"></div>'
        if marker.search(text):
            text = marker.sub(lambda _: block, text)
        elif empty in text:
            text = text.replace(empty, block)
    return text


def main():
    check = "--check" in sys.argv
    stale = []
    for f in sorted(ROOT.glob("*.html")):
        old = f.read_text(encoding="utf-8")
        new = build(old)
        if new != old:
            stale.append(f.name)
            if not check:
                f.write_text(new, encoding="utf-8")
    if check:
        if stale:
            print("✗ шапка/футер застаріли у:", ", ".join(stale)); sys.exit(1)
        print("✓ шапка і футер актуальні")
    else:
        print("Оновлено:", ", ".join(stale) if stale else "змін немає")


if __name__ == "__main__":
    main()
