#!/bin/bash
set -euo pipefail

# ==============================================================================
# Individual Construct — Drupal 11 One-Time Database & Site Setup on Plesk
# Rulează O SINGURĂ DATĂ din terminal SSH (/bin/bash) pentru conectarea MySQL/MariaDB,
# generarea settings.local.php, instalarea Drupal 11 și activarea RO + RU + GTM + CRM.
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DRUPAL_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
ROOT_DIR="$(cd "${DRUPAL_DIR}/.." && pwd)"

echo "============================================================"
echo " Individual Construct — Setup Bază de Date Drupal 11 (Plesk)"
echo "============================================================"

# 1. Detect PHP 8.3+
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
  echo "[EROARE] Nu am găsit PHP 8.3+. Setează PHP_BIN=/opt/plesk/php/8.3/bin/php și reîncearcă." >&2
  exit 1
fi
PHP_DIR="$(dirname "$PHP_BIN")"
export PATH="${PHP_DIR}:${PATH}"
echo "[OK] PHP detectat: $("$PHP_BIN" -r 'echo PHP_VERSION;') ($PHP_BIN)"

# 2. Detect Composer
run_composer() {
  if [[ -x "/usr/lib/plesk-9.0/composer.phar" || -f "/usr/lib/plesk-9.0/composer.phar" ]]; then
    "$PHP_BIN" /usr/lib/plesk-9.0/composer.phar "$@"
  elif [[ -x "/opt/plesk/composer.phar" || -f "/opt/plesk/composer.phar" ]]; then
    "$PHP_BIN" /opt/plesk/composer.phar "$@"
  elif command -v composer >/dev/null 2>&1; then
    "$PHP_BIN" "$(command -v composer)" "$@"
  elif [[ -x "/usr/local/bin/composer" ]]; then
    "$PHP_BIN" /usr/local/bin/composer "$@"
  elif [[ -x "/usr/bin/composer" ]]; then
    "$PHP_BIN" /usr/bin/composer "$@"
  else
    echo "[EROARE] Composer nu a fost găsit pe server." >&2
    exit 1
  fi
}

# 3. Load optional defaults from root .env without printing secrets
if [[ -f "${ROOT_DIR}/.env" ]]; then
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line#"${line%%[![:space:]]*}"}"
    [[ -z "$line" || "$line" == \#* || "$line" != *"="* ]] && continue
    key="${line%%=*}"
    val="${line#*=}"
    val="${val%\"}" ; val="${val#\"}"
    val="${val%\'}" ; val="${val#\'}"
    case "$key" in
      DB_HOST|DB_PORT|DB_NAME|DB_USER)
        if [[ -z "${!key:-}" ]]; then
          export "${key}=${val}"
        fi
        ;;
    esac
  done < "${ROOT_DIR}/.env"
fi

# 4. Collect DB & Site Configuration (env vars or interactive prompt)
if [[ -z "${DB_HOST:-}" ]]; then
  read -r -p "DB Host [127.0.0.1]: " input_host
  DB_HOST="${input_host:-127.0.0.1}"
fi
if [[ -z "${DB_PORT:-}" ]]; then
  read -r -p "DB Port [3306]: " input_port
  DB_PORT="${input_port:-3306}"
fi
while [[ -z "${DB_NAME:-}" ]]; do
  read -r -p "Nume Bază de Date (DB_NAME): " DB_NAME
done
while [[ -z "${DB_USER:-}" ]]; do
  read -r -p "Utilizator Bază de Date (DB_USER): " DB_USER
done
if [[ -z "${DB_PASS:-}" ]]; then
  read -r -s -p "Parolă Bază de Date (DB_PASS): " DB_PASS
  echo ""
fi

if [[ -z "${SITE_DOMAIN:-}" ]]; then
  read -r -p "Domeniu principal site (ex: individual-construct.md) [localhost]: " input_dom
  SITE_DOMAIN="${input_dom:-localhost}"
fi
ADMIN_USER="${ADMIN_USER:-admin}"
ADMIN_EMAIL="${ADMIN_EMAIL:-office@individualconstruct.md}"
GTM_ID="${GTM_ID:-GTM-5NT8BVCZ}"

GENERATED_ADMIN_PASS="no"
if [[ -z "${ADMIN_PASS:-}" ]]; then
  read -r -s -p "Parolă admin Drupal (/user/login) [Enter = generare automată]: " ADMIN_PASS
  echo ""
  if [[ -z "$ADMIN_PASS" ]]; then
    ADMIN_PASS="$("$PHP_BIN" -r 'echo bin2hex(random_bytes(8));')"
    GENERATED_ADMIN_PASS="yes"
  fi
fi

# 5. Test MySQL/MariaDB PDO Connection before touching files
echo "[..] Testez conexiunea MySQL/MariaDB la ${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}..."
export IC_DB_HOST="$DB_HOST" IC_DB_PORT="$DB_PORT" IC_DB_NAME="$DB_NAME" IC_DB_USER="$DB_USER" IC_DB_PASS="$DB_PASS"
if ! "$PHP_BIN" -r '
  $dsn = sprintf("mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4", getenv("IC_DB_HOST"), (int) getenv("IC_DB_PORT"), getenv("IC_DB_NAME"));
  try {
    new PDO($dsn, getenv("IC_DB_USER"), getenv("IC_DB_PASS"), [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    exit(0);
  } catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . PHP_EOL);
    exit(1);
  }
'; then
  echo "[EROARE] Conexiunea la baza de date a eșuat. Verifică DB_HOST, DB_PORT, DB_NAME, DB_USER și DB_PASS." >&2
  exit 1
fi
echo "[OK] Conexiune MySQL/MariaDB reușită!"

# 6. Install Composer packages if Drush is missing
cd "$DRUPAL_DIR"
if [[ ! -f "vendor/bin/drush.php" || ! -d "web/core" ]]; then
  echo "[..] Instalez dependențele Drupal 11 (composer install --no-dev)..."
  run_composer install --no-dev --optimize-autoloader --no-interaction
fi

# 7. Prepare directories & settings.php
mkdir -p "web/sites/default/files" "config/sync"
chmod 775 "web/sites/default/files" "config/sync"

if [[ ! -f "web/sites/default/settings.php" ]]; then
  cp "web/sites/default/default.settings.php" "web/sites/default/settings.php"
fi

chmod u+w "web/sites/default" "web/sites/default/settings.php"

if ! grep -qE "^[[:space:]]*include[[:space:]].*settings\.local\.php" "web/sites/default/settings.php"; then
  cat >> "web/sites/default/settings.php" <<'PHP_EOF'

if (file_exists($app_root . '/' . $site_path . '/settings.local.php')) {
  include $app_root . '/' . $site_path . '/settings.local.php';
}
PHP_EOF
fi

# 8. Safely generate web/sites/default/settings.local.php using PHP var_export
export IC_SITE_DOMAIN="$SITE_DOMAIN"
"$PHP_BIN" -r '
  $host = getenv("IC_DB_HOST");
  $port = getenv("IC_DB_PORT");
  $db = getenv("IC_DB_NAME");
  $user = getenv("IC_DB_USER");
  $pass = getenv("IC_DB_PASS");
  $domain = preg_replace("#^https?://#i", "", trim((string) getenv("IC_SITE_DOMAIN")));
  $domain = rtrim($domain, "/");
  $salt = bin2hex(random_bytes(32));

  $patterns = ["^localhost$", "^127\\.0\\.0\\.1$"];
  if ($domain !== "" && $domain !== "localhost") {
    $escaped = preg_quote($domain, "/");
    $patterns[] = "^" . $escaped . "$";
    if (!str_starts_with($domain, "www.")) {
      $patterns[] = "^www\\." . $escaped . "$";
    }
  }

  $content = "<?php\n\n"
    . "// Generat automat de plesk-setup-db.sh\n"
    . "\$databases[\x27default\x27][\x27default\x27] = [\n"
    . "  \x27database\x27 => " . var_export($db, true) . ",\n"
    . "  \x27username\x27 => " . var_export($user, true) . ",\n"
    . "  \x27password\x27 => " . var_export($pass, true) . ",\n"
    . "  \x27prefix\x27 => \x27\x27,\n"
    . "  \x27host\x27 => " . var_export($host, true) . ",\n"
    . "  \x27port\x27 => " . var_export($port, true) . ",\n"
    . "  \x27isolation_level\x27 => \x27READ COMMITTED\x27,\n"
    . "  \x27driver\x27 => \x27mysql\x27,\n"
    . "  \x27namespace\x27 => \x27Drupal\\\\mysql\\\\Driver\\\\Database\\\\mysql\x27,\n"
    . "  \x27autoload\x27 => \x27core/modules/mysql/src/Driver/Database/mysql/\x27,\n"
    . "];\n\n"
    . "\$settings[\x27hash_salt\x27] = " . var_export($salt, true) . ";\n"
    . "\$settings[\x27config_sync_directory\x27] = \x27../config/sync\x27;\n"
    . "\$settings[\x27trusted_host_patterns\x27] = " . var_export($patterns, true) . ";\n";

  file_put_contents("web/sites/default/settings.local.php", $content);
'
chmod 640 "web/sites/default/settings.local.php"
chmod 444 "web/sites/default/settings.php"

# 9. Install Drupal 11 if DB is empty, otherwise update DB
HAS_USERS="$("$PHP_BIN" -r '
  $dsn = sprintf("mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4", getenv("IC_DB_HOST"), (int) getenv("IC_DB_PORT"), getenv("IC_DB_NAME"));
  $pdo = new PDO($dsn, getenv("IC_DB_USER"), getenv("IC_DB_PASS"));
  $stmt = $pdo->query("SHOW TABLES LIKE \x27users\x27");
  echo ($stmt && $stmt->fetchColumn()) ? "1" : "0";
')"

if [[ "$HAS_USERS" == "0" ]]; then
  echo "[..] Baza de date este goală. Instalez Drupal 11 (profil standard)..."
  "$PHP_BIN" vendor/bin/drush.php site:install standard \
    --site-name="Individual Construct" \
    --site-mail="$ADMIN_EMAIL" \
    --account-name="$ADMIN_USER" \
    --account-pass="$ADMIN_PASS" \
    --account-mail="$ADMIN_EMAIL" \
    -y
else
  echo "[OK] Drupal este deja instalat în această bază de date. Rulez updb..."
  "$PHP_BIN" vendor/bin/drush.php updb -y
fi

# 10. Enable bilingual RO/RU, GTM, custom modules & themes
echo "[..] Activez limbile RO + RU, modulele ic_site & ic_crm și temele individual_construct / ic_admin..."
"$PHP_BIN" vendor/bin/drush.php en language ic_site ic_crm -y
"$PHP_BIN" vendor/bin/drush.php theme:enable individual_construct ic_admin -y
"$PHP_BIN" vendor/bin/drush.php config:set system.theme default individual_construct -y
"$PHP_BIN" vendor/bin/drush.php config:set system.theme admin ic_admin -y
"$PHP_BIN" vendor/bin/drush.php config:set navigation.settings logo.provider hide -y 2>/dev/null || true
"$PHP_BIN" vendor/bin/drush.php config:set system.site page.front /acasa -y
"$PHP_BIN" vendor/bin/drush.php config:set ic_site.settings gtm_id "$GTM_ID" -y

"$PHP_BIN" vendor/bin/drush.php php:eval '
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

"$PHP_BIN" vendor/bin/drush.php cr

echo ""
echo "============================================================"
echo " INSTALARE REUȘITĂ! Drupal 11 + MySQL/MariaDB conectat."
echo "============================================================"
echo " Site RO      : https://${SITE_DOMAIN}/"
echo " Site RU      : https://${SITE_DOMAIN}/ru"
echo " Login Admin  : https://${SITE_DOMAIN}/user/login"
echo " CRM Vizitatori: https://${SITE_DOMAIN}/admin/crm"
echo " Setări GTM   : https://${SITE_DOMAIN}/admin/config/individual-construct"
echo " User Admin   : ${ADMIN_USER}"
if [[ "$GENERATED_ADMIN_PASS" == "yes" ]]; then
  echo " Parolă Admin : ${ADMIN_PASS}  (salveaz-o într-un loc sigur!)"
fi
echo "============================================================"
