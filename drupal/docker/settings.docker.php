<?php

/**
 * @file
 * Docker local overrides for MariaDB 11.4 + Drupal 11.
 */

if (getenv('DRUPAL_DOCKER') === '1') {
  $databases['default']['default'] = [
    'database' => getenv('DRUPAL_DB_NAME') ?: 'individual_drupal',
    'username' => getenv('DRUPAL_DB_USER') ?: 'drupal',
    'password' => getenv('DRUPAL_DB_PASSWORD') ?: 'drupal_pass',
    'prefix' => '',
    'host' => getenv('DRUPAL_DB_HOST') ?: 'db',
    'port' => getenv('DRUPAL_DB_PORT') ?: '3306',
    'isolation_level' => 'READ COMMITTED',
    'driver' => 'mysql',
    'namespace' => 'Drupal\\mysql\\Driver\\Database\\mysql',
    'autoload' => 'core/modules/mysql/src/Driver/Database/mysql/',
  ];

  $settings['hash_salt'] = getenv('DRUPAL_HASH_SALT') ?: 'ic-docker-local-hash-salt-2026-individual-construct-9f8e7d6c';
  $settings['config_sync_directory'] = '../config/sync';
  $settings['trusted_host_patterns'] = [
    '^localhost$',
    '^127\.0\.0\.1$',
    '^individual-drupal-web$',
  ];
}
