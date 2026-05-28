
-- =========================================================================
-- 1. ROLES & USERS
-- =========================================================================
CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- =========================================================================
-- 2. updated_at TRIGGER
-- =========================================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =========================================================================
-- 3. SETTINGS (singleton row, id = 1)
-- =========================================================================
CREATE TABLE public.settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name TEXT NOT NULL DEFAULT 'Individual Construct',
  company_slogan TEXT NOT NULL DEFAULT 'Lucrări de terasament, fundații și amenajări exterioare',
  logo TEXT,
  favicon TEXT,
  primary_color TEXT DEFAULT '#e85d3a',
  secondary_color TEXT DEFAULT '#1a1a1a',
  short_description TEXT NOT NULL DEFAULT 'Individual Construct execută lucrări de terasament, săpături fundații, demolări, pavaje, asfaltare, canalizare și apeduct în Chișinău și localitățile din apropiere.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.settings TO anon, authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Settings public read" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Admins manage settings" ON public.settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER settings_updated_at BEFORE UPDATE ON public.settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 4. HOMEPAGE CONTENT (singleton)
-- =========================================================================
CREATE TABLE public.homepage_content (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hero_title TEXT NOT NULL DEFAULT 'Lucrări de terasament, fundații și amenajări exterioare în Chișinău',
  hero_subtitle TEXT NOT NULL DEFAULT 'De la săpături pentru fundații și pregătirea cotlovanelor, până la demolări, pavaje, asfaltare, canalizare și apeduct — Individual Construct execută lucrările grele de teren pentru case, curți și proiecte mai mari.',
  hero_primary_button_text TEXT NOT NULL DEFAULT 'Solicită ofertă',
  hero_primary_button_link TEXT NOT NULL DEFAULT '#contact',
  hero_secondary_button_text TEXT NOT NULL DEFAULT 'Vezi serviciile',
  hero_secondary_button_link TEXT NOT NULL DEFAULT '#servicii',
  hero_image TEXT,
  intro_title TEXT NOT NULL DEFAULT 'Pregătim terenul pentru construcție și finalizăm lucrările exterioare',
  intro_text TEXT NOT NULL DEFAULT 'Individual Construct execută lucrări esențiale înainte și după construcție: săpături pentru fundații, cotlovane, terasamente, demolări, canalizare, apeduct, pavaje și asfaltare.',
  intro_image TEXT,
  process_title TEXT NOT NULL DEFAULT 'Cum lucrăm',
  process_subtitle TEXT NOT NULL DEFAULT 'Luăm proiectul de la teren brut și îl aducem la etapa în care se poate construi, turna betonul sau finaliza amenajarea.',
  final_cta_title TEXT NOT NULL DEFAULT 'Ai nevoie de săpături, demolări sau amenajări exterioare?',
  final_cta_text TEXT NOT NULL DEFAULT 'Spune-ne ce lucrare ai de executat, unde se află terenul și în ce etapă este proiectul. Revenim cu o estimare și îți explicăm ce soluție se potrivește.',
  final_cta_button_text TEXT NOT NULL DEFAULT 'Solicită o estimare',
  final_cta_button_link TEXT NOT NULL DEFAULT '#contact',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.homepage_content TO anon, authenticated;
GRANT ALL ON public.homepage_content TO service_role;
ALTER TABLE public.homepage_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Homepage public read" ON public.homepage_content FOR SELECT USING (true);
CREATE POLICY "Admins manage homepage" ON public.homepage_content FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER homepage_updated_at BEFORE UPDATE ON public.homepage_content
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 5. PROCESS STEPS
-- =========================================================================
CREATE TABLE public.process_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.process_steps TO anon, authenticated;
GRANT ALL ON public.process_steps TO service_role;
ALTER TABLE public.process_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Process steps public read" ON public.process_steps FOR SELECT USING (is_active = true);
CREATE POLICY "Admins read all process steps" ON public.process_steps FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage process steps" ON public.process_steps FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER process_steps_updated_at BEFORE UPDATE ON public.process_steps
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 6. SERVICES
-- =========================================================================
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT,
  long_description TEXT,
  icon TEXT,
  featured_image TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.services TO anon, authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Services public read" ON public.services FOR SELECT USING (is_active = true);
CREATE POLICY "Admins read all services" ON public.services FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage services" ON public.services FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER services_updated_at BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 7. LOCATIONS
-- =========================================================================
CREATE TABLE public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.locations TO anon, authenticated;
GRANT ALL ON public.locations TO service_role;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Locations public read" ON public.locations FOR SELECT USING (is_active = true);
CREATE POLICY "Admins read all locations" ON public.locations FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage locations" ON public.locations FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER locations_updated_at BEFORE UPDATE ON public.locations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 8. GALLERY
-- =========================================================================
CREATE TABLE public.gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  description TEXT,
  image_path TEXT NOT NULL,
  category TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gallery TO anon, authenticated;
GRANT ALL ON public.gallery TO service_role;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gallery public read" ON public.gallery FOR SELECT USING (is_active = true);
CREATE POLICY "Admins read all gallery" ON public.gallery FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage gallery" ON public.gallery FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER gallery_updated_at BEFORE UPDATE ON public.gallery
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 9. CONTACT SETTINGS (singleton)
-- =========================================================================
CREATE TABLE public.contact_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  phone_primary TEXT DEFAULT '+373 68 000 000',
  phone_secondary TEXT,
  email TEXT DEFAULT 'contact@individualconstruct.md',
  address TEXT DEFAULT 'Chișinău, Republica Moldova',
  working_hours TEXT DEFAULT 'Luni - Sâmbătă: 08:00 - 19:00',
  whatsapp_number TEXT DEFAULT '+37368000000',
  facebook_url TEXT,
  instagram_url TEXT,
  tiktok_url TEXT,
  google_maps_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.contact_settings TO anon, authenticated;
GRANT ALL ON public.contact_settings TO service_role;
ALTER TABLE public.contact_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Contact public read" ON public.contact_settings FOR SELECT USING (true);
CREATE POLICY "Admins manage contact" ON public.contact_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER contact_updated_at BEFORE UPDATE ON public.contact_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 10. LEADS
-- =========================================================================
CREATE TABLE public.leads (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  location TEXT,
  service_type TEXT,
  message TEXT,
  file_path TEXT,
  page_url TEXT,
  source TEXT DEFAULT 'website',
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  gclid TEXT,
  fbclid TEXT,
  status TEXT NOT NULL DEFAULT 'Nou',
  webhook_status TEXT NOT NULL DEFAULT 'webhook_disabled',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Public can INSERT (form submission); only admins can read/update/delete
GRANT INSERT ON public.leads TO anon, authenticated;
GRANT ALL ON public.leads TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.leads_id_seq TO anon, authenticated;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit a lead" ON public.leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Admins read leads" ON public.leads FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update leads" ON public.leads FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete leads" ON public.leads FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER leads_updated_at BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_leads_created_at ON public.leads (created_at DESC);
CREATE INDEX idx_leads_status ON public.leads (status);

-- =========================================================================
-- 11. WEBHOOK SETTINGS (singleton) — admin only
-- =========================================================================
CREATE TABLE public.webhook_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  webhook_active BOOLEAN NOT NULL DEFAULT false,
  webhook_url TEXT,
  webhook_method TEXT NOT NULL DEFAULT 'GET' CHECK (webhook_method IN ('GET','POST')),
  webhook_secret TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.webhook_settings TO authenticated;
GRANT ALL ON public.webhook_settings TO service_role;
ALTER TABLE public.webhook_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read webhook settings" ON public.webhook_settings FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage webhook settings" ON public.webhook_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER webhook_settings_updated_at BEFORE UPDATE ON public.webhook_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 12. WEBHOOK LOGS — admin only
-- =========================================================================
CREATE TABLE public.webhook_logs (
  id BIGSERIAL PRIMARY KEY,
  lead_id BIGINT REFERENCES public.leads(id) ON DELETE SET NULL,
  webhook_url TEXT,
  webhook_method TEXT,
  request_payload JSONB,
  response_status INT,
  response_body TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.webhook_logs TO authenticated;
GRANT ALL ON public.webhook_logs TO service_role;
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read webhook logs" ON public.webhook_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX idx_webhook_logs_created_at ON public.webhook_logs (created_at DESC);

-- =========================================================================
-- 13. SEO PAGES
-- =========================================================================
CREATE TABLE public.seo_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key TEXT NOT NULL UNIQUE,
  seo_title TEXT,
  seo_description TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image TEXT,
  canonical_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.seo_pages TO anon, authenticated;
GRANT ALL ON public.seo_pages TO service_role;
ALTER TABLE public.seo_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "SEO public read" ON public.seo_pages FOR SELECT USING (true);
CREATE POLICY "Admins manage SEO" ON public.seo_pages FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER seo_pages_updated_at BEFORE UPDATE ON public.seo_pages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 14. SEED DEFAULTS
-- =========================================================================
INSERT INTO public.settings (id) VALUES (1);
INSERT INTO public.homepage_content (id) VALUES (1);
INSERT INTO public.contact_settings (id) VALUES (1);
INSERT INTO public.webhook_settings (id) VALUES (1);

INSERT INTO public.process_steps (title, description, sort_order) VALUES
  ('Analizăm lucrarea', 'Discutăm proiectul, evaluăm terenul și stabilim soluția potrivită.', 1),
  ('Pregătim terenul', 'Aducem utilajele, organizăm șantierul și începem lucrările de pregătire.', 2),
  ('Executăm lucrarea principală', 'Săpături, demolări, terasamente, canalizare, pavaje sau asfaltare — în funcție de proiect.', 3),
  ('Finalizăm zona', 'Curățăm, nivelăm și predăm zona gata pentru următoarea etapă.', 4);

INSERT INTO public.services (title, slug, short_description, sort_order, seo_title, seo_description) VALUES
  ('Lucrări de terasament', 'lucrari-de-terasament', 'Nivelăm, pregătim și modelăm terenul pentru construcții, drumuri de acces, curți sau platforme.', 1, 'Lucrări de terasament Chișinău | Individual Construct', 'Executăm lucrări de terasament în Chișinău și suburbii: nivelare, modelare teren, pregătire pentru construcții.'),
  ('Săpături fundații și cotlovane', 'sapaturi-fundatii-cotlovane', 'Executăm săpături pentru fundații, cotlovane și pregătirea terenului pentru turnarea betonului.', 2, 'Săpături fundații Chișinău | Individual Construct', 'Săpături pentru fundații și cotlovane în Chișinău. Echipă cu experiență și utilaje proprii.'),
  ('Demolări', 'demolari', 'Demolăm construcții vechi, anexe, garduri, platforme sau elemente existente care trebuie eliminate înainte de o lucrare nouă.', 3, 'Demolări Chișinău | Individual Construct', 'Servicii de demolare în Chișinău: case vechi, anexe, garduri, platforme. Evacuare deșeuri inclusă.'),
  ('Canalizare și apeduct', 'canalizare-apeduct', 'Executăm lucrări pentru rețele de canalizare și apeduct, inclusiv săpături, pregătire trasee și lucrări de conectare.', 4, 'Canalizare și apeduct Chișinău | Individual Construct', 'Lucrări de canalizare și apeduct în Chișinău: săpături trasee, conectări la rețea.'),
  ('Pavaje și amenajări exterioare', 'pavaje-amenajari-exterioare', 'Amenajăm curți, alei, trotuare, parcări și zone exterioare prin lucrări de pavaj și pregătire corectă a stratului suport.', 5, 'Pavaje Chișinău | Individual Construct', 'Pavaje și amenajări exterioare în Chișinău: curți, alei, trotuare, parcări.'),
  ('Asfaltare', 'asfaltare', 'Executăm lucrări de asfaltare pentru drumuri de acces, curți, platforme și spații exterioare.', 6, 'Asfaltare Chișinău | Individual Construct', 'Servicii de asfaltare în Chișinău: drumuri de acces, curți, platforme.');

INSERT INTO public.locations (name, slug, sort_order) VALUES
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

INSERT INTO public.seo_pages (page_key, seo_title, seo_description) VALUES
  ('homepage', 'Lucrări de terasament, fundații și demolări în Chișinău | Individual Construct', 'Individual Construct execută lucrări de terasament, săpături fundații, demolări, pavaje, asfaltare, canalizare și apeduct în Chișinău și suburbii.'),
  ('services', 'Servicii | Individual Construct', 'Lista completă de servicii: terasament, săpături, demolări, pavaje, asfaltare, canalizare, apeduct.'),
  ('locations', 'Zone deservite | Individual Construct', 'Lucrăm în Chișinău și localitățile din apropiere.'),
  ('contact', 'Contact | Individual Construct', 'Sună-ne sau trimite o solicitare pentru ofertă personalizată.'),
  ('gallery', 'Galerie lucrări | Individual Construct', 'Galerie cu lucrări executate de echipa Individual Construct.');
