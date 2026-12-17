#!/usr/bin/env bash
# Заміна плейсхолдера на реальну адресу сайту (без / в кінці) + налаштування <base> у 404.html.
# Приклади:
#   ./tools/set-base-url.sh https://USERNAME.github.io          (репозиторій USERNAME.github.io)
#   ./tools/set-base-url.sh https://USERNAME.github.io/repo-name (звичайний репозиторій)
set -euo pipefail
[ $# -eq 1 ] || { echo "Usage: $0 https://адреса-без-слеша-в-кінці"; exit 1; }
NEW="${1%/}"
BASE="$(echo "$NEW" | sed -E 's|^https?://[^/]+||')/"
grep -rl "https://your-domain.example" . --include=*.html --include=*.xml --include=*.txt \
  | xargs -r sed -i "s|https://your-domain.example|$NEW|g"
sed -i "s|<base href=\"[^\"]*\">|<base href=\"$BASE\">|" 404.html
echo "Готово. Адреса: $NEW, base у 404.html: $BASE"
echo "Залишилось плейсхолдерів домену: $(grep -r 'your-domain.example' . --include=*.html --include=*.xml --include=*.txt | wc -l)"
