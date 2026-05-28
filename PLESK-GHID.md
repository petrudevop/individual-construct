# Deploy pe Plesk VPS (Fără Git)

Ghid simplu pentru configurarea și actualizarea manuală a site-ului direct pe VPS-ul tău prin panoul de control Plesk.

## 1. Pregătirea aplicației în Plesk

Mergi în panoul Plesk la **Domains** → selectează domeniul tău → activează/deschide **Node.js** și setează următoarele valori:

| Câmp | Valoare |
| :--- | :--- |
| **Node.js version** | `20.x` sau mai nou (ex: `25.9.0`) |
| **Package Manager** | `npm` |
| **Document Root** | `/httpdocs` |
| **Application Root** | `/httpdocs` |
| **Application Mode** | `production` |
| **Application Startup File** | `passenger.cjs` |

---

## 2. Configurare Bază de Date locală (MySQL / MariaDB)

Deoarece rulăm baza de date local pe serverul tău Plesk (fără Supabase Cloud), trebuie să creezi o bază de date MySQL/MariaDB în Plesk:

1. În panoul Plesk, mergi la **Databases** → **Add Database**.
2. Alege un nume pentru baza de date (ex: `individual_db`).
3. Creează un utilizator nou pentru această bază de date și o parolă sigură.
4. După ce baza de date a fost creată, mergi la **Import Dump** și încarcă fișierul SQL cu schema bazei de date aflat în:
   `supabase/migrations/plesk_local_schema.sql` (acest fișier creează tabelele necesare și utilizatorul admin implicit: `admin@individualconstruct.md` / `Password123!`).

---

## 3. Variabile de Mediu (Environment Variables)

În pagina de configurare Node.js din Plesk, sub secțiunea **Variables**, apasă pe **Specify** și adaugă următoarele variabile:

```env
NODE_ENV=production
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=utilizator_db
DB_PASSWORD=parola_db
DB_NAME=nume_db
JWT_SECRET=schimba-ma-cu-un-secret-aleator-si-lung-de-minim-32-caractere
```

*Înlocuiește `utilizator_db`, `parola_db` și `nume_db` cu datele create la pasul anterior. Dacă portul MySQL pe serverul tău este diferit de 3306, modifică portul.*

> [!IMPORTANT]
> După ce adaugi sau modifici variabilele de mediu, trebuie să apeși pe **Restart App** în Plesk pentru a le aplica.

---

## 4. Ghid de Deploy & Actualizare

Urmează acești pași de fiecare dată când vrei să încarci o versiune nouă a site-ului:

### Pasul A: Pregătirea și Urcarea Fișierelor
1. Creează o arhivă ZIP cu fișierele proiectului de pe calculatorul tău.
   > [!WARNING]
   > **NU** include folderele `node_modules` și `dist` în arhiva ZIP!
2. Intră în Plesk → **File Manager** → `/httpdocs`.
3. Încarcă arhiva ZIP (Upload) și dezarhiveaz-o (**Extract Files**). Poți șterge apoi arhiva ZIP pentru a păstra curățenia.

### Pasul B: Instalarea și Compilarea (Build)
Poți face acest pas direct din interfața Plesk sau prin SSH:

#### Varianta 1: Din interfața Plesk (Fără SSH)
1. Mergi în Plesk → **Node.js**.
2. Apasă pe butonul **NPM Install** pentru a instala dependențele.
3. Apasă pe **Run script** și rulează comanda:
   `run build:plesk`
4. Apasă pe **Restart App**.

#### Varianta 2: Prin SSH (Recomandat și rapid)
Dacă ai acces SSH la VPS, rulează următoarele comenzi în folderul site-ului:
```bash
cd /var/www/vhosts/mbinterior.org/httpdocs
npm install
npm run build:plesk
```
Apoi mergi în Plesk → Node.js și apasă pe **Restart App**.

---

## 5. Configurare SSL/HTTPS

Pentru securizarea site-ului cu certificat SSL gratuit:
1. În Plesk, mergi la **SSL/TLS Certificates** pentru domeniul tău.
2. Alege **Install a free basic certificate provided by Let's Encrypt**.
3. Selectează domeniul principal (ex: `mbinterior.org`) și varianta cu `www`.
4. Apasă pe **Get it free**.
5. Odată instalat, bifează opțiunea **Redirect from HTTP to HTTPS**.

---

## 6. Depanare Probleme Frecvente (Troubleshooting)

* **Eroare 502 Bad Gateway sau site-ul nu se încarcă:**
  * Asigură-te că fișierul de pornire în Plesk este setat la `passenger.cjs` (nu `dist/server/index.mjs`).
  * Verifică logurile în Plesk → Node.js → **Show log** pentru a vedea eventuale erori de cod.
* **Eroare "The file does not exist":**
  * Nu ai rulat comanda de build. Asigură-te că ai executat `npm run build:plesk` după ce s-a terminat instalarea pachetelor.
* **Modificările din setări/variabile nu se văd pe site:**
  * În Node.js control panel, apasă butonul **Restart App**.
