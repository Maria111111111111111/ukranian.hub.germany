#!/usr/bin/env bash
# Перевірки, що не залежать від мережі й не вимагають заповнених даних оператора.
# Те саме запускає GitHub Actions (.github/workflows/ci.yml). Локально: ./tools/ci.sh
# Це НЕ перевірка перед публікацією: для неї є tools/check-before-publish.sh.
cd "$(dirname "$0")/.."
fail=0
echo "— структура сайту (шапка/футер, посилання, CSP, sitemap)"
python3 tools/check-structure.py || fail=1
echo "— офлайн-кеш (sw.js)"
python3 tools/build-sw.py --check || fail=1
echo "— база ресурсів (--strict)"
node tools/validate-data.js --strict || fail=1
echo "— тести"
for t in tests/*.test.js; do
  if node "$t" > /tmp/ci-test.out 2>&1; then echo "✓ $t ($(grep -c '^PASS' /tmp/ci-test.out) перевірок)"
  else echo "✗ $t"; grep -v '^PASS' /tmp/ci-test.out | sed 's/^/    /'; fail=1; fi
done
[ $fail -eq 0 ] && echo "✓ Усе гаразд" || echo "✗ Є проблеми"
exit $fail
