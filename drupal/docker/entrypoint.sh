#!/bin/bash
set -euo pipefail

cd /var/www/html

DB_HOST="${DRUPAL_DB_HOST:-db}"
DB_PORT="${DRUPAL_DB_PORT:-3306}"
DB_NAME="${DRUPAL_DB_NAME:-individual_drupal}"
DB_USER="${DRUPAL_DB_USER:-drupal}"
DB_PASS="${DRUPAL_DB_PASSWORD:-drupal_pass}"

echo "[ic-docker] Waiting for MariaDB at ${DB_HOST}:${DB_PORT}..."
READY=0
for i in $(seq 1 45); do
  if php -r '
    $dsn = sprintf("mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4", getenv("DRUPAL_DB_HOST") ?: "db", (int) (getenv("DRUPAL_DB_PORT") ?: 3306), getenv("DRUPAL_DB_NAME") ?: "individual_drupal");
    try {
      new PDO($dsn, getenv("DRUPAL_DB_USER") ?: "drupal", getenv("DRUPAL_DB_PASSWORD") ?: "drupal_pass");
      exit(0);
    } catch (Throwable $e) {
      exit(1);
    }
  ' 2>/dev/null; then
    READY=1
    break
  fi
  sleep 1
done

if [[ "$READY" != "1" ]]; then
  echo "[ic-docker] ERROR: MariaDB did not become ready in time." >&2
  exit 1
fi
echo "[ic-docker] MariaDB is ready."

mkdir -p web/sites/default/files config/sync
chown -R www-data:www-data web/sites/default/files config/sync

if [[ ! -f "web/sites/default/settings.php" ]]; then
  cp web/sites/default/default.settings.php web/sites/default/settings.php
fi

if ! grep -qE "^[[:space:]]*include[[:space:]].*ic-drupal/settings\.docker\.php" "web/sites/default/settings.php"; then
  chmod u+w web/sites/default web/sites/default/settings.php || true
  cat >> web/sites/default/settings.php <<'PHP_EOF'

if (getenv('DRUPAL_DOCKER') === '1' && file_exists('/etc/ic-drupal/settings.docker.php')) {
  include '/etc/ic-drupal/settings.docker.php';
}
PHP_EOF
fi

if [[ ! -x "vendor/bin/drush" || ! -d "web/core" ]]; then
  echo "[ic-docker] Installing Composer dependencies..."
  composer install --no-interaction --optimize-autoloader
fi

HAS_USERS="$(php -r '
  $dsn = sprintf("mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4", getenv("DRUPAL_DB_HOST") ?: "db", (int) (getenv("DRUPAL_DB_PORT") ?: 3306), getenv("DRUPAL_DB_NAME") ?: "individual_drupal");
  $pdo = new PDO($dsn, getenv("DRUPAL_DB_USER") ?: "drupal", getenv("DRUPAL_DB_PASSWORD") ?: "drupal_pass");
  $stmt = $pdo->query("SHOW TABLES LIKE '\''users'\''");
  echo ($stmt && $stmt->fetchColumn()) ? "1" : "0";
')"

if [[ "$HAS_USERS" == "0" ]]; then
  echo "[ic-docker] Installing Drupal 11 in MariaDB..."
  vendor/bin/drush site:install standard \
    --site-name="Individual Construct" \
    --site-mail="office@individualconstruct.md" \
    --account-name="admin" \
    --account-pass="admin123" \
    --account-mail="office@individualconstruct.md" \
    -y

  echo "[ic-docker] Enabling RO/RU languages, ic_site, ic_crm, and themes..."
  vendor/bin/drush.php en language ic_site ic_crm -y
  vendor/bin/drush.php theme:enable individual_construct ic_admin -y
  vendor/bin/drush.php config:set system.theme default individual_construct -y
  vendor/bin/drush.php config:set system.theme admin ic_admin -y
  vendor/bin/drush.php config:set navigation.settings logo.provider hide -y 2>/dev/null || true
  vendor/bin/drush config:set system.site page.front /acasa -y
  vendor/bin/drush config:set ic_site.settings gtm_id GTM-5NT8BVCZ -y

  vendor/bin/drush php:eval '
    foreach (["ro", "ru"] as $code) {
      if (!\Drupal\language\Entity\ConfigurableLanguage::load($code)) {
        \Drupal\language\Entity\ConfigurableLanguage::createFromLangcode($code)->save();
      }
    }
    $cf = \Drupal::configFactory();
    $cf->getEditable("system.site")->set("default_langcode", "ro")->save();
    $cf->getEditable("language.negotiation")
      ->set("url.source", "path_prefix")
      ->set("url.prefixes", ["ro" => "", "ru" => "ru", "en" => "en"])
      ->save();
    $cf->getEditable("language.types")
      ->set("negotiation.language_interface.enabled", ["language-url" => 0, "language-selected" => 12])
      ->save();
  '
  vendor/bin/drush cr
else
  echo "[ic-docker] Existing MariaDB install found. Running updb + cache rebuild..."
  vendor/bin/drush updb -y || true
  vendor/bin/drush cr || true
fi

chown -R www-data:www-data web/sites/default/files config/sync
echo "[ic-docker] Starting Apache..."
exec "$@"
