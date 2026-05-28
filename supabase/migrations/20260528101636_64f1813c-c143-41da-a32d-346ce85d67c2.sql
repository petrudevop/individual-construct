ALTER TABLE public.homepage_content
ADD COLUMN IF NOT EXISTS about_title text NOT NULL DEFAULT 'Lucrăm pământul ca să poată începe construcția',
ADD COLUMN IF NOT EXISTS about_text text NOT NULL DEFAULT 'Individual Construct e o echipă cu utilaje proprii care face partea grea de teren: sapă, demolează, montează rețele, pavează și asfaltează. Pregătim cotlovanul, putem turna betonul unde este cazul, apoi predăm zona finalizată — gata pentru următoarea etapă sau pentru a fi folosită direct.',
ADD COLUMN IF NOT EXISTS about_image text,
ADD COLUMN IF NOT EXISTS about_stat1_label text NOT NULL DEFAULT 'Tip lucrări',
ADD COLUMN IF NOT EXISTS about_stat1_value text NOT NULL DEFAULT 'Teren & infrastructură',
ADD COLUMN IF NOT EXISTS about_stat2_label text NOT NULL DEFAULT 'Acoperire',
ADD COLUMN IF NOT EXISTS about_stat2_value text NOT NULL DEFAULT 'Chișinău & împrejurimi';