-- =========================================================================
-- MySQL / MariaDB Local Schema (Pentru Plesk VPS, v10.11.14)
-- =========================================================================

-- Dezactivează verificările cheilor externe temporar pentru import curat
SET FOREIGN_KEY_CHECKS = 0;

-- Drop la tabele dacă există pentru a reinițializa
DROP TABLE IF EXISTS webhook_logs;
DROP TABLE IF EXISTS webhook_settings;
DROP TABLE IF EXISTS leads;
DROP TABLE IF EXISTS contact_settings;
DROP TABLE IF EXISTS gallery;
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS process_steps;
DROP TABLE IF EXISTS homepage_content;
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS seo_pages;

-- 1. USERS & ROLES
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE user_roles (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_role (user_id, role),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. SETTINGS
CREATE TABLE settings (
  id INT PRIMARY KEY DEFAULT 1,
  company_name VARCHAR(255) NOT NULL DEFAULT 'Individual Construct',
  company_slogan VARCHAR(555) NOT NULL DEFAULT 'Lucrări de terasament, fundații și amenajări exterioare',
  logo TEXT,
  favicon TEXT,
  primary_color VARCHAR(50) DEFAULT '#e85d3a',
  secondary_color VARCHAR(50) DEFAULT '#1a1a1a',
  short_description TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT check_settings_id CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. HOMEPAGE CONTENT
CREATE TABLE homepage_content (
  id INT PRIMARY KEY DEFAULT 1,
  hero_title TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  hero_primary_button_text VARCHAR(255) NOT NULL DEFAULT 'Solicită ofertă',
  hero_primary_button_link VARCHAR(255) NOT NULL DEFAULT '#contact',
  hero_secondary_button_text VARCHAR(255) NOT NULL DEFAULT 'Vezi serviciile',
  hero_secondary_button_link VARCHAR(255) NOT NULL DEFAULT '#servicii',
  hero_image TEXT,
  intro_title TEXT NOT NULL,
  intro_text TEXT NOT NULL,
  intro_image TEXT,
  process_title TEXT NOT NULL,
  process_subtitle TEXT NOT NULL,
  final_cta_title TEXT NOT NULL,
  final_cta_text TEXT NOT NULL,
  final_cta_button_text VARCHAR(255) NOT NULL DEFAULT 'Solicită o estimare',
  final_cta_button_link VARCHAR(255) NOT NULL DEFAULT '#contact',
  about_title TEXT NOT NULL,
  about_text TEXT NOT NULL,
  about_image TEXT,
  about_stat1_label VARCHAR(255) NOT NULL DEFAULT 'Ani experiență',
  about_stat1_value VARCHAR(255) NOT NULL DEFAULT '10+',
  about_stat2_label VARCHAR(255) NOT NULL DEFAULT 'Proiecte finalizate',
  about_stat2_value VARCHAR(255) NOT NULL DEFAULT '500+',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT check_homepage_id CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. PROCESS STEPS
CREATE TABLE process_steps (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. SERVICES
CREATE TABLE services (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  short_description TEXT,
  long_description TEXT,
  icon TEXT,
  featured_image TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  seo_title VARCHAR(255),
  seo_description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. LOCATIONS
CREATE TABLE locations (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  seo_title VARCHAR(255),
  seo_description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. GALLERY
CREATE TABLE gallery (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  title VARCHAR(255),
  description TEXT,
  image_path VARCHAR(2000) NOT NULL,
  category VARCHAR(255),
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. CONTACT SETTINGS
CREATE TABLE contact_settings (
  id INT PRIMARY KEY DEFAULT 1,
  phone_primary VARCHAR(255) DEFAULT '+373 68 000 000',
  phone_secondary VARCHAR(255),
  email VARCHAR(255) DEFAULT 'contact@individualconstruct.md',
  address VARCHAR(255) DEFAULT 'Chișinău, Republica Moldova',
  working_hours VARCHAR(255) DEFAULT 'Luni - Sâmbătă: 08:00 - 19:00',
  whatsapp_number VARCHAR(255) DEFAULT '+37368000000',
  facebook_url VARCHAR(500),
  instagram_url VARCHAR(500),
  tiktok_url VARCHAR(500),
  google_maps_url TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT check_contact_id CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. LEADS
CREATE TABLE leads (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  service_type VARCHAR(255),
  message TEXT,
  file_path VARCHAR(2000),
  page_url VARCHAR(2000),
  source VARCHAR(100) DEFAULT 'website',
  utm_source VARCHAR(255),
  utm_medium VARCHAR(255),
  utm_campaign VARCHAR(255),
  utm_content VARCHAR(255),
  utm_term VARCHAR(255),
  gclid VARCHAR(255),
  fbclid VARCHAR(255),
  status VARCHAR(50) NOT NULL DEFAULT 'Nou',
  webhook_status VARCHAR(50) NOT NULL DEFAULT 'webhook_disabled',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_leads_created_at (created_at DESC),
  KEY idx_leads_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. WEBHOOK SETTINGS
CREATE TABLE webhook_settings (
  id INT PRIMARY KEY DEFAULT 1,
  webhook_active BOOLEAN NOT NULL DEFAULT false,
  webhook_url VARCHAR(2000),
  webhook_method VARCHAR(10) NOT NULL DEFAULT 'GET',
  webhook_secret VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT check_webhook_id CHECK (id = 1),
  CONSTRAINT check_webhook_method CHECK (webhook_method IN ('GET','POST'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. WEBHOOK LOGS
CREATE TABLE webhook_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lead_id BIGINT,
  webhook_url VARCHAR(2000),
  webhook_method VARCHAR(10),
  request_payload JSON,
  response_status INT,
  response_body TEXT,
  error_message TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_webhook_logs_created_at (created_at DESC),
  CONSTRAINT fk_webhook_logs_lead FOREIGN KEY (lead_id) REFERENCES leads (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. SEO PAGES
CREATE TABLE seo_pages (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  page_key VARCHAR(255) NOT NULL UNIQUE,
  seo_title VARCHAR(255),
  seo_description TEXT,
  og_title VARCHAR(255),
  og_description TEXT,
  og_image VARCHAR(2000),
  canonical_url VARCHAR(2000),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. LEAD RATE LIMIT (anti-spam pentru formularul de contact)
DROP TABLE IF EXISTS lead_rate_limit;
CREATE TABLE lead_rate_limit (
  ip_hash VARCHAR(64) PRIMARY KEY,
  count INT NOT NULL DEFAULT 0,
  window_start TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- =========================================================================
-- SEED DEFAULTS
-- =========================================================================
INSERT INTO settings (id, short_description) VALUES (1, 'Individual Construct execută lucrări de terasament, săpături fundații, demolări, pavaje, asfaltare, canalizare și apeduct în Chișinău și localitățile din apropiere.');

INSERT INTO homepage_content (
  id, hero_title, hero_subtitle, intro_title, intro_text, process_title, process_subtitle, final_cta_title, final_cta_text, about_title, about_text
) VALUES (
  1,
  'Lucrări de terasament, fundații și amenajări exterioare în Chișinău',
  'De la săpături pentru fundații și pregătirea cotlovanelor, până la demolări, pavaje, asfaltare, canalizare și apeduct — Individual Construct execută lucrările grele de teren pentru case, curți și proiecte mai mari.',
  'Pregătim terenul pentru construcție și finalizăm lucrările exterioare',
  'Individual Construct execută lucrări esențiale înainte și după construcție: săpături pentru fundații, cotlovane, terasamente, demolări, canalizare, apeduct, pavaje și asfaltare.',
  'Cum lucrăm',
  'Luăm proiectul de la teren brut și îl aducem la etapa în care se poate construi, turna betonul sau finaliza amenajarea.',
  'Ai nevoie de săpături, demolări sau amenajări exterioare?',
  'Spune-ne ce lucrare ai de executat, unde se află terenul și în ce etapă este proiectul. Revenim cu o estimare și îți explicăm ce soluție se potrivește.',
  'Despre noi',
  'Suntem o echipă dedicată din Chișinău...'
);

INSERT INTO contact_settings (id) VALUES (1);
INSERT INTO webhook_settings (id) VALUES (1);

-- Default Admin User: admin@individualconstruct.md / Password123!
INSERT INTO users (id, email, password_hash) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'admin@individualconstruct.md', '$2b$10$vVbp9gyj46LefiGajDKl2e.YH2bHhG0Pjh.l6gb5mQCPDsfH/KXUe');

INSERT INTO user_roles (user_id, role) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'admin');

INSERT INTO process_steps (title, description, sort_order) VALUES
  ('Analizăm lucrarea', 'Discutăm proiectul, evaluăm terenul și stabilim soluția potrivită.', 1),
  ('Pregătim terenul', 'Aducem utilajele, organizăm șantierul și începem lucrările de pregătire.', 2),
  ('Executăm lucrarea principală', 'Săpături, demolări, terasamente, canalizare, pavaje sau asfaltare — în funcție de proiect.', 3),
  ('Finalizăm zona', 'Curățăm, nivelăm și predăm zona gata pentru următoarea etapă.', 4);

INSERT INTO services (title, slug, short_description, sort_order, seo_title, seo_description, featured_image) VALUES
  ('Lucrări de terasament', 'lucrari-de-terasament', 'Nivelăm, pregătim și modelăm terenul pentru construcții, drumuri de acces, curți sau platforme.', 1, 'Lucrări de terasament Chișinău | Individual Construct', 'Executăm lucrări de terasament în Chișinău și suburbii: nivelare, modelare teren, pregătire pentru construcții.', '/media/lucrari/lucrare-02.jpg'),
  ('Săpături fundații și cotlovane', 'sapaturi-fundatii-cotlovane', 'Executăm săpături pentru fundații, cotlovane și pregătirea terenului pentru turnarea betonului.', 2, 'Săpături fundații Chișinău | Individual Construct', 'Săpături pentru fundații și cotlovane în Chișinău. Echipă cu experiență și utilaje proprii.', '/media/lucrari/lucrare-03.jpg'),
  ('Demolări', 'demolari', 'Demolăm construcții vechi, anexe, garduri, platforme sau elemente existente care trebuie eliminate înainte de o lucrare nouă.', 3, 'Demolări Chișinău | Individual Construct', 'Servicii de demolare în Chișinău: case vechi, anexe, garduri, platforme. Evacuare deșeuri inclusă.', '/media/lucrari/lucrare-06.jpg'),
  ('Canalizare și apeduct', 'canalizare-apeduct', 'Executăm lucrări pentru rețele de canalizare și apeduct, inclusiv săpături, pregătire trasee și lucrări de conectare.', 4, 'Canalizare și apeduct Chișinău | Individual Construct', 'Lucrări de canalizare și apeduct în Chișinău: săpături trasee, conectări la rețea.', '/media/lucrari/lucrare-10.jpg'),
  ('Pavaje și amenajări exterioare', 'pavaje-amenajari-exterioare', 'Amenajăm curți, alei, trotuare, parcări și zone exterioare prin lucrări de pavaj și pregătire corectă a stratului suport.', 5, 'Pavaje Chișinău | Individual Construct', 'Pavaje și amenajări exterioare în Chișinău: curți, alei, trotuare, parcări.', '/media/lucrari/lucrare-08.jpg'),
  ('Asfaltare', 'asfaltare', 'Executăm lucrări de asfaltare pentru drumuri de acces, curți, platforme și spații exterioare.', 6, 'Asfaltare Chișinău | Individual Construct', 'Servicii de asfaltare în Chișinău: drumuri de acces, curți, platforme.', '/media/lucrari/lucrare-07.jpg');

INSERT INTO gallery (title, description, category, image_path, sort_order) VALUES
  ('Săpătură cotlovan și nivelare teren', 'Pregătire teren pentru construcție cu excavator șenilat în Chișinău.', 'Săpături & Terasament', '/media/lucrari/lucrare-02.jpg', 1),
  ('Decopertare și profilare teren', 'Lucrări de terasament și evacuare pământ vegetal.', 'Terasament', '/media/lucrari/lucrare-03.jpg', 2),
  ('Săpături fundație casă individuală', 'Săpătură mecanică pentru fundație continuă și cuzineți.', 'Fundații', '/media/lucrari/lucrare-04.jpg', 3),
  ('Excavare de adâncime', 'Pregătire subsol și rețele edilitare cu utilaj de mare capacitate.', 'Excavări', '/media/lucrari/lucrare-05.jpg', 4),
  ('Demolare construcție veche și evacuare', 'Demolare controlată cu picon și încărcare directă în basculantă.', 'Demolări', '/media/lucrari/lucrare-06.jpg', 5),
  ('Modelare și compactare platformă', 'Stabilizare strat suport și pregătire zonă parcare.', 'Terasament', '/media/lucrari/lucrare-07.jpg', 6),
  ('Amenajare exterioară și pavaj', 'Montare borduri și așternere strat criblură pentru pavaj.', 'Pavaje & Amenajări', '/media/lucrari/lucrare-08.jpg', 7),
  ('Platformă curte și drum de acces', 'Amenajare curte rezidențială și compactare mecanică.', 'Amenajări', '/media/lucrari/lucrare-09.jpg', 8),
  ('Canalizare și tranșee utilități', 'Săpături pentru conducte de apă și canalizare cu miniexcavator.', 'Canalizare', '/media/lucrari/lucrare-10.jpg', 9),
  ('Finalizare șantier și evacuare moloz', 'Curățare completă a terenului și predare la cotă.', 'Finalizare', '/media/lucrari/lucrare-11.jpg', 10);

INSERT INTO locations (name, slug, sort_order) VALUES
  ('Chișinău', 'chisinau', 1),
  ('Durlești', 'durlesti', 2),
  ('Stăuceni', 'stauceni', 3),
  ('Ialoveni', 'ialoveni', 4),
  ('Cricova', 'cricova', 5),
  ('Mileștii Mici', 'milestii-mici', 6),
  ('Vatra', 'vatra', 7),
  ('Sîngera', 'singera', 8),
  ('Cojușna', 'cojusna', 9),
  ('Ciorescu', 'ciorescu', 10);

INSERT INTO seo_pages (page_key, seo_title, seo_description) VALUES
  ('homepage', 'Lucrări de terasament, fundații și demolări în Chișinău | Individual Construct', 'Individual Construct execută lucrări de terasament, săpături fundații, demolări, pavaje, asfaltare, canalizare și apeduct în Chișinău și suburbii.'),
  ('services', 'Servicii | Individual Construct', 'Lista completă de servicii: terasament, săpături, demolări, pavaje, asfaltare, canalizare, apeduct.'),
  ('locations', 'Zone deservite | Individual Construct', 'Lucrăm în Chișinău și localitățile din apropiere.'),
  ('contact', 'Contact | Individual Construct', 'Sună-ne sau trimite o solicitare pentru ofertă personalizată.'),
  ('gallery', 'Galerie lucrări | Individual Construct', 'Galerie cu lucrări executate de echipa Individual Construct.');
