#!/usr/bin/env bash
# Збирає у _site/ лише те, що має бути публічним (для деплою через GitHub Actions).
# Не потрапляють: tools/, tests/, docs/, _archive/, *.md (PROGRESS, README, DEPLOY), .github/, .git/.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site && mkdir _site
tar -cf - --exclude=./.git --exclude=./.github --exclude=./_site \
  --exclude=./tools --exclude=./tests --exclude=./docs --exclude=./_archive --exclude=./.gitignore --exclude='./*.md' . \
  | tar -xf - -C _site
echo "Зібрано _site/: $(find _site -type f | wc -l) файлів"
