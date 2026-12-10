# Deploy Drupal 11 pe Plesk (`/bin/bash`)

Acest ghid explică configurarea și actualizarea aplicației **Drupal 11** din folderul `drupal/` pe serverul Plesk (păstrând fișierele vechi din rădăcină nemodificate).

---

## 1. Configurare domeniu în Plesk

1. **PHP Settings**: alege **PHP 8.3** (FPM application served by nginx sau Apache).
2. **Hosting Settings → Document root**: setează la `httpdocs/drupal/web` (sau `<calea-repo>/drupal/web`).
3. **Bază de date**: în **Databases → Add Database**, creează o bază de date MySQL/MariaDB nouă (ex. `individual_drupal`) cu utilizator și parolă.
4. **Nginx clean URLs** (dacă folosești Nginx FPM în Plesk → *Apache & nginx Settings → Additional nginx directives*):
   ```nginx
   if (!-e $request_filename) {
       rewrite ^ /index.php last;
   }
   ```
   *(Dacă Apache procesează `.htaccess` prin proxy, regulile din `drupal/web/.htaccess` funcționează automat).*

---

## 2. Conectare Bază de Date (Rulează O SINGURĂ DATĂ)

Conectează-te prin SSH / Terminal în Plesk și rulează scriptul dedicat de conectare DB și instalare inițială:

```bash
cd /var/www/vhosts/DOMENIUL-TAU/httpdocs
/bin/bash drupal/scripts/plesk-setup-db.sh
```

Scriptul îți va cere interactiv (sau le poți pasa prin variabile de mediu `DB_NAME`, `DB_USER`, `DB_PASS`, `SITE_DOMAIN`):
- Host (`127.0.0.1`), Port (`3306`), Nume DB, User, Parolă;
- Domeniul site-ului;
- Parola administratorului Drupal.

Apoi va testa conexiunea MySQL/MariaDB, va genera `drupal/web/sites/default/settings.local.php`, va instala Drupal 11 și va activa automat:
- Limbile **RO** (`/`) și **RU** (`/ru`);
- Google Tag Manager **`GTM-5NT8BVCZ`**;
- Modulul **`ic_site`** și tema **`individual_construct`** (orientată 100% pe apeluri telefonice);
- Modulul **`ic_crm`** (`/admin/crm`).

---

## 3. Deploy la actualizări viitoare (Plesk Git sau SSH)

### Opțiunea A: Automat din Plesk Git (*Repository Settings → Additional deployment actions*)
Bifează **Enable additional deployment actions** și pune comanda:
```bash
/bin/bash drupal/scripts/plesk-deploy.sh
```

### Opțiunea B: Manual din SSH
```bash
cd /var/www/vhosts/DOMENIUL-TAU/httpdocs
/bin/bash drupal/scripts/plesk-deploy.sh --pull
```

---

## 4. Acces Admin & CRM după instalare
- Autentificare Drupal: `/user/login`
- Lista ID-uri vizitatori, sursă UTM/Referrer și click-uri pe butoane: **`/admin/crm`**
- Log live acțiuni: **`/admin/crm/events`**
- Setări Telefon & GTM (`GTM-5NT8BVCZ`): **`/admin/config/individual-construct`**
