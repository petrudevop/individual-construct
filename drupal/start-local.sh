#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PHP_BIN="/opt/homebrew/opt/php@8.3/bin/php"
if [[ ! -x "$PHP_BIN" ]]; then
  PHP_BIN="$(command -v php)"
fi

PORT="${PORT:-8088}"
echo "Starting Drupal 11 (Individual Construct) on http://127.0.0.1:${PORT} using ${PHP_BIN}"
cd "${SCRIPT_DIR}/web"
exec "${PHP_BIN}" -S "127.0.0.1:${PORT}" .ht.router.php
