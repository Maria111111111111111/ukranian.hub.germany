# Публікація на GitHub Pages

Порядок важливий. Не пропускайте крок 1.

## 1. Підготовка файлів (локально)

1. Заповніть дані оператора. У VS Code: Ctrl+Shift+H (пошук і заміна в усіх файлах), замініть:
   - `{{OPERATOR_NAME}}` на ваше ім'я та прізвище;
   - `{{OPERATOR_ADDRESS}}` на адресу для кореспонденції (вулиця, індекс, місто);
   - `{{OPERATOR_EMAIL}}` на e-mail для зв'язку.
   Токен `{{OPERATOR_EMAIL}}` є також у `js/main.js` (посилання «Повідомити про помилку» на картках) і в `feedback.html` (форма, атрибут `data-email`): глобальна заміна охоплює всі місця.
   Підставте тільки ті дані, які ви готові зробити публічними. Адреса буде видна всім.
2. Перевірте тексти `impressum.html` і `datenschutz.html` (за офіційними вимогами або у фахівця), потім видаліть із них блок `<div class="draft-note" data-draft>…</div>`.
3. Створіть репозиторій на GitHub (див. крок 2) і дізнайтеся адресу сайту. Після цього замініть домен:
   ```bash
   ./tools/set-base-url.sh https://USERNAME.github.io            # репозиторій з назвою USERNAME.github.io
   ./tools/set-base-url.sh https://USERNAME.github.io/repo-name  # будь-який інший репозиторій
   ```
   Без терміналу: заміна в усіх файлах `https://your-domain.example` на адресу сайту, а в `404.html` рядок `<base href="/">` на `<base href="/repo-name/">` (для репозиторію `USERNAME.github.io` залишити `/`).
4. Запустіть `./tools/check-before-publish.sh`. Усі пункти мають бути зі знаком ✓.

## 2. Репозиторій

- **Рекомендовано:** назвіть репозиторій точно `USERNAME.github.io` (де USERNAME ваш логін). Тоді сайт відкривається в корені: `https://USERNAME.github.io/`. Тільки так `robots.txt` і `sitemap.xml` працюють як слід.
- Для безкоштовного акаунта репозиторій має бути **публічним**. Усе, що в ньому лежить (включно з `PROGRESS.md`, `_archive/`), буде видно всім.
- Завантажте весь вміст папки проєкту в гілку `main`.

## 3. Увімкнення Pages

**Варіант А (рекомендовано, з сесії 11): GitHub Actions.**

1. Repository → Settings → Pages → Source: **GitHub Actions**.
2. Завантажте проєкт у `main` (папка `.github/workflows/` має бути в репозиторії). Запуститься workflow **Deploy**: спершу `tools/ci.sh` і `tools/check-before-publish.sh`, потім збірка `_site/` (`tools/build-site.sh`) і публікація.
3. Поки є плейсхолдери домену/оператора або блок ЧЕРНЕТКА, Deploy зупиняється на перевірці: це навмисно. Виправте за кроком 1 і зробіть новий commit.
4. На сайт потрапляють лише сторінки, `css/`, `js/` і картинки. **`PROGRESS.md`, `README.md`, `tools/`, `tests/`, `docs/`, `_archive/` не публікуються** (але в публічному репозиторії вони все одно видимі: див. крок 2).
5. Увімкніть **Enforce HTTPS**.

**Варіант Б (без Actions): Deploy from branch.** Source: *Deploy from a branch*, гілка `main`, `/ (root)`. Тоді публікується весь вміст репозиторію, включно з `PROGRESS.md` і `_archive/`, і жодних перевірок перед публікацією немає. Не поєднуйте з Варіантом А.

Через 1–5 хвилин сайт з'явиться за адресою зі сторінки Pages.

## 4. Перевірка після публікації

- Відкрийте всі сторінки і введіть неіснуючу адресу (на кшталт `/test/abc`). Має з'явитися сторінка 404 зі стилями.
- Відкрийте `/robots.txt` і `/sitemap.xml`.
- DevTools → Network: немає запитів до сторонніх доменів.

## 5. Google Search Console

1. search.google.com/search-console → Додати ресурс → **Префікс URL-адреси**, вставте адресу сайту.
2. Підтвердіть право власності (HTML-файл у корені або meta-тег у `<head>` головної; код покаже сама Search Console).
3. Розділ «Файли Sitemap» → додайте `sitemap.xml`.

## 6a. Офлайн-режим (PWA)

- Працює лише через **HTTPS** (GitHub Pages із «Enforce HTTPS»). Після кроку 1 перерахуйте версію кешу: `python3 tools/build-sw.py` (Deploy робить це сам перед збіркою, але локальний `ci.sh` перевіряє список файлів).
- Перевірка після публікації: Chrome → DevTools → Application → Manifest (без помилок) і Service Workers (activated); поставте галочку Offline й оновіть сторінку: сайт має відкритися.
- Додали або перейменували файл сайту: `python3 tools/build-sw.py`, інакше він не потрапить в офлайн-кеш (CI покаже ✗).
- Якщо сайт стоїть у підпапці (`USERNAME.github.io/repo-name`), шляхи відносні, тож це працює, але область дії service worker буде лише ця підпапка.

## 6. Автоматичні перевірки (GitHub Actions)

| Workflow | Коли | Що робить |
|---|---|---|
| **CI** | кожен push і pull request | `tools/ci.sh`: структура, валідація даних `--strict`, усі `tests/*.test.js`. Не вимагає заповнених даних оператора |
| **Links** | щопонеділка + вручну (Actions → Links → Run workflow) | `node tools/check-links.js`: зовнішні адреси. Червоний = 404/410 або домен зник. 403/429 і редиректи лише в «Summary» запуску |
| **Deploy** | push у `main` + вручну | CI + `check-before-publish.sh` + публікація `_site/` |

Links не підтверджує, що текст на сторінці досі актуальний, і не змінює `lastVerified`. Дату ставить лише людина.
Локально: `./tools/ci.sh`, `node tools/check-links.js --list` (що буде перевірено, без мережі), `node tools/check-links.js` (з мережею).
