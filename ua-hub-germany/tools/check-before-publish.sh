#!/usr/bin/env bash
# Запустіть перед кожною публікацією. Код виходу 1, якщо знайдено проблеми.
cd "$(dirname "$0")/.."
fail=0
chk(){ # опис, шаблон
  local files
  files=$(grep -rl --include=*.html --include=*.xml --include=*.txt --include=*.js -e "$2" . --exclude-dir=_archive --exclude-dir=tests --exclude-dir=tools)
  if [ -n "$files" ]; then echo "✗ $1 — файли:"; echo "$files" | sed 's/^/    /'; fail=1; else echo "✓ $1"; fi
}
chk "плейсхолдер домену" "your-domain.example"
chk "незаповнені дані оператора" "{{OPERATOR_"
chk "блок ЧЕРНЕТКА на юридичних сторінках" "data-draft"
chk "зовнішні шрифти Google" "fonts.googleapis\|fonts.gstatic"
python3 tools/check-structure.py || fail=1
node tools/validate-data.js --strict > /tmp/validate-data.out 2>&1 && echo "✓ база ресурсів (node tools/validate-data.js; попередження: див. вивід команди)" || { echo "✗ база ресурсів — запустіть: node tools/validate-data.js --strict"; fail=1; }
exit $fail
