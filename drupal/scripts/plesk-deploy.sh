#!/bin/bash
set -euo pipefail

# ==============================================================================
# Individual Construct — Drupal 11 Plesk Deployment Script
# Rulează la fiecare update de cod (manual prin SSH cu --pull sau din Plesk Git).
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DRUPAL_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
ROOT_DIR="$(cd "${DRUPAL_DIR}/.." && pwd)"

DO_PULL="false"
if [[ "${1:-}" == "--pull" ]]; then
  DO_PULL="true"
fi

echo "============================================================"
echo " Individual Construct — Deploy Drupal 11 (Plesk)"
echo "============================================================"

detect_php() {
  local candidates=(
    "${PHP_BIN:-}"
    "/opt/plesk/php/8.3/bin/php"
    "/opt/plesk/php/8.4/bin/php"
    "/opt/homebrew/opt/php@8.3/bin/php"
    "$(command -v php 2>/dev/null || true)"
  )
  for bin in "${candidates[@]}"; do
    if [[ -n "$bin" && -x "$bin" ]]; then
      if "$bin" -r 'exit(PHP_VERSION_ID >= 80300 ? 0 : 1);' 2>/dev/null; then
        echo "$bin"
        return 0
      fi
    fi
  done
  return 1
}

PHP_BIN="$(detect_php || true)"
if [[ -z "$PHP_BIN" ]]; then
  echo "[EROARE] Nu am găsit PHP 8.3+. Setează PHP_BIN=/opt/plesk/php/8.3/bin/php." >&2
  exit 1
fi
export PATH="$(dirname "$PHP_BIN"):${PATH}"

run_composer() {
  if [[ -f "/usr/lib/plesk-9.0/composer.phar" ]]; then
    "$PHP_BIN" /usr/lib/plesk-9.0/composer.phar "$@"
  elif [[ -f "/opt/plesk/composer.phar" ]]; then
    "$PHP_BIN" /opt/plesk/composer.phar "$@"
  elif command -v composer >/dev/null 2>&1; then
    "$PHP_BIN" "$(command -v composer)" "$@"
  elif [[ -x "/usr/local/bin/composer" ]]; then
    "$PHP_BIN" /usr/local/bin/composer "$@"
  else
    echo "[EROARE] Composer nu a fost găsit." >&2
    exit 1
  fi
}

if [[ "$DO_PULL" == "true" ]]; then
  echo "[..] Actualizez codul din Git..."
  cd "$ROOT_DIR"
  git pull --ff-only
fi

cd "$DRUPAL_DIR"

echo "[..] Instalez/actualizez pachetele Drupal via Composer..."
run_composer install --no-dev --optimize-autoloader --no-interaction

if [[ ! -f "web/sites/default/settings.php" || ! -f "web/sites/default/settings.local.php" ]]; then
  echo ""
  echo "[ATENȚIE] Baza de date nu este încă conectată (lipsește settings.local.php)!"
  echo "Rulează o singură dată din terminal:"
  echo "  /bin/bash ${SCRIPT_DIR}/plesk-setup-db.sh"
  exit 1
fi

mkdir -p "web/sites/default/files" "config/sync"
chmod 775 "web/sites/default/files" "config/sync"

echo "[..] Rulez actualizările de schemă și reconstruiesc cache-ul..."
"$PHP_BIN" vendor/bin/drush.php updb -y
"$PHP_BIN" vendor/bin/drush.php en language ic_site ic_crm -y
"$PHP_BIN" vendor/bin/drush.php theme:enable ic_admin -y
"$PHP_BIN" vendor/bin/drush.php config:set system.theme admin ic_admin -y
"$PHP_BIN" vendor/bin/drush.php config:set navigation.settings logo.provider hide -y 2>/dev/null || true
"$PHP_BIN" vendor/bin/drush.php cr
"$PHP_BIN" vendor/bin/drush.php status --fields=drupal-version,db-status,theme,bootstrap

echo "[OK] Deploy Drupal 11 finalizat cu succes!"
