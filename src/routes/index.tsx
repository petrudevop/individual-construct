import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Phone, Menu, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { submitLead } from "@/lib/leads.functions.server";
import { safeHref } from "@/lib/safe-url";
import heroImg from "@/assets/hero-earthworks.jpg";
import srvTerasament from "@/assets/srv-terasament.jpg";
import srvSapaturi from "@/assets/srv-sapaturi.jpg";
import srvDemolari from "@/assets/srv-demolari.jpg";
import srvCanalizare from "@/assets/srv-canalizare.jpg";
import srvPavaje from "@/assets/srv-pavaje.jpg";
import srvAsfaltare from "@/assets/srv-asfaltare.jpg";
import { FloatingCallButton } from "@/components/FloatingCallButton";
import { ProjectsSection } from "@/components/ProjectsSection";
import { StoriesCarousel } from "@/components/StoriesCarousel";
import { Navbar } from "@/components/Navbar";
import { track } from "@/lib/track";
import { useSiteContent } from "@/lib/use-site-content";

const PHONE_E164 = "+37379010026";
const PHONE_DISPLAY = "0790 10 026";
const ADDRESS_STREET = "Strada Meșterul Manole 1";
const ADDRESS_POSTAL = "MD-2044";
const MAPS_URL = "https://share.google/hcZPsfIVdV8TSW0g4";

const SITE_NAME = "Individual Construct";
const PAGE_TITLE = "Individual Construct — Terasament, săpături, pavaje și asfaltare în Chișinău";
const PAGE_DESCRIPTION =
  "Săpături pentru fundații și cotlovane, terasamente, demolări, canalizare, apeduct, pavaje și asfaltare în Chișinău și împrejurimi (rază 40 km). Utilaje proprii. Sună acum: 0790 10 026.";

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  name: SITE_NAME,
  description: PAGE_DESCRIPTION,
  url: "/",
  telephone: PHONE_E164,
  email: "office@individualconstruct.md",
  image: heroImg,
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: ADDRESS_STREET,
    postalCode: ADDRESS_POSTAL,
    addressLocality: "Chișinău",
    addressRegion: "Chișinău",
    addressCountry: "MD",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 47.0105,
    longitude: 28.8638,
  },
  areaServed: [
    "Chișinău",
    "Durlești",
    "Stăuceni",
    "Ialoveni",
    "Cricova",
    "Mileștii Mici",
    "Vatra",
    "Sîngera",
    "Cojușna",
    "Ciorescu",
    "Strășeni",
    "Codru",
    "Republica Moldova",
  ].map((name) => ({ "@type": "Place", name })),
  serviceArea: {
    "@type": "GeoCircle",
    geoMidpoint: { "@type": "GeoCoordinates", latitude: 47.0105, longitude: 28.8638 },
    geoRadius: 40000,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:00",
      closes: "19:00",
    },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Servicii Individual Construct",
    itemListElement: [
      "Lucrări de terasament",
      "Săpături fundații și cotlovane",
      "Demolări",
      "Canalizare și apeduct",
      "Pavaje și amenajări exterioare",
      "Asfaltare",
    ].map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s },
    })),
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: "/",
  inLanguage: "ro-MD",
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESCRIPTION },
      {
        name: "keywords",
        content:
          "terasament Chișinău, săpături fundații Moldova, demolări case Chișinău, pavaj curte, asfaltare drum acces, canalizare apeduct, excavator Chișinău, Individual Construct",
      },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
      { name: "author", content: SITE_NAME },
      // Geo / Local SEO
      { name: "geo.region", content: "MD-CU" },
      { name: "geo.placename", content: "Chișinău" },
      { name: "geo.position", content: "47.0105;28.8638" },
      { name: "ICBM", content: "47.0105, 28.8638" },
      // Open Graph
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ro_MD" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:url", content: "https://individual.mdn.md/" },
      { property: "og:image", content: heroImg },
      { property: "og:image:width", content: "1920" },
      { property: "og:image:height", content: "1280" },
      {
        property: "og:image:alt",
        content: "Excavator Individual Construct săpând cotlovan la apus",
      },
      // Twitter
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESCRIPTION },
      { name: "twitter:image", content: heroImg },
    ],
    links: [
      { rel: "canonical", href: "https://individual.mdn.md/" },
      { rel: "preload", as: "image", href: heroImg },
    ],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(localBusinessJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(websiteJsonLd) },
    ],
  }),
  component: Index,
});

const stats = [
  { value: "Săpături", label: "fundații & cotlovane" },
  { value: "Demolări", label: "cu utilaje proprii" },
  { value: "Pavaj & Asfalt", label: "amenajări exterioare" },
  { value: "Chișinău+", label: "rază de 40 km" },
];

const areas = [
  "Chișinău",
  "Durlești",
  "Stăuceni",
  "Ialoveni",
  "Cricova",
  "Mileștii Mici",
  "Vatra",
  "Sîngera",
  "Cojușna",
  "Ciorescu",
];

const promises = [
  { title: "Lucrări complete de teren", note: "de la săpat la finisaj exterior" },
  { title: "Utilaje proprii", note: "excavatoare, buldozere, basculante" },
  { title: "Case și proiecte mari", note: "volume mici și platforme întinse" },
  { title: "Execuție directă", note: "fără complicații inutile" },
];

const services = [
  {
    title: "Lucrări de terasament",
    text: "Nivelăm și pregătim terenul pentru construcție: decopertare, săpături de volum, compactare și formarea platformei.",
    img: "/media/lucrari/lucrare-02.jpg",
  },
  {
    title: "Săpături fundații & cotlovane",
    text: "Săpăm fundații pentru case și pregătim cotlovane pentru subsoluri și clădiri mai mari, gata de turnat betonul.",
    img: "/media/lucrari/lucrare-03.jpg",
  },
  {
    title: "Demolări",
    text: "Demolăm case vechi, anexe, garduri și construcții industriale. Curățăm terenul și evacuăm molozul.",
    img: "/media/lucrari/lucrare-06.jpg",
  },
  {
    title: "Canalizare & apeduct",
    text: "Săpăm tranșee, montăm țevi de canalizare și apeduct, racordăm la rețea și verificăm înainte de astupare.",
    img: "/media/lucrari/lucrare-07.jpg",
  },
  {
    title: "Pavaje & amenajări exterioare",
    text: "Pregătim pătura, montăm bordurile și așezăm pavajul pentru curți, alei, parcări și platforme.",
    img: "/media/lucrari/lucrare-09.jpg",
  },
  {
    title: "Asfaltare",
    text: "Asfaltăm drumuri de acces, curți, parcări și platforme industriale, cu compactare corectă a fundației.",
    img: "/media/lucrari/lucrare-11.jpg",
  },
];

const process = [
  {
    n: "01",
    title: "Analizăm lucrarea",
    text: "Discutăm telefonic, mergem pe teren, măsurăm și înțelegem ce trebuie făcut.",
  },
  {
    n: "02",
    title: "Pregătim terenul",
    text: "Aducem utilajele, organizăm accesul, decopertăm și pregătim zona de lucru.",
  },
  {
    n: "03",
    title: "Executăm lucrarea",
    text: "Săpăm, demolăm, montăm țevi, așternem pavaj sau asfalt — exact ce s-a stabilit.",
  },
  {
    n: "04",
    title: "Finalizăm zona",
    text: "Compactăm, nivelăm, evacuăm molozul și lăsăm terenul pregătit pentru următoarea etapă.",
  },
];

const individualNeeds = [
  "Fundații pentru case",
  "Săpături în curte",
  "Anexe & garaje",
  "Drumuri de acces",
  "Canalizare & apeduct",
  "Pavaj curte",
  "Asfaltare alee",
];

const largerNeeds = [
  "Terasamente de volum",
  "Săpături mari",
  "Demolări complete",
  "Infrastructură utilitară",
  "Platforme industriale",
  "Amenajări exterioare",
];

const differentiators = [
  { title: "Lucrări complete de teren", note: "de la primul săpat până la pavajul final." },
  {
    title: "Utilaje pentru lucrări grele",
    note: "excavatoare, buldozere, basculante, plăci compactoare.",
  },
  {
    title: "Case și proiecte mari",
    note: "aceeași echipă, pentru o curte sau pentru un șantier întins.",
  },
  {
    title: "Execuție clară, fără complicații",
    note: "stabilim ce facem, când și cum — apoi executăm.",
  },
];

type Package = {
  id: string;
  eyebrow: string;
  name: string;
  tagline: string;
  ideal: string;
  includes: string[];
  benefits: string[];
  cta: string;
  featured?: boolean;
};

const packages: Package[] = [
  {
    id: "proiectare",
    eyebrow: "Pachet 01",
    name: "Proiectare & pregătire",
    tagline: "Începi cu un plan clar, nu cu surprize pe șantier.",
    ideal:
      "Pentru proprietari care încep de la zero: teren cumpărat, idee de casă sau amenajare, dar fără documentație.",
    includes: [
      "Vizită pe teren și măsurători",
      "Studiu de fezabilitate al lucrării",
      "Plan de săpătură și terasament",
      "Estimare volume (m³, m²) și utilaje necesare",
      "Deviz detaliat pe etape",
      "Coordonare cu arhitectul / inginerul tău",
    ],
    benefits: [
      "Știi bugetul real înainte să sapi prima cupă",
      "Eviți modificările costisitoare la mijlocul lucrării",
      "Documentație gata pentru autorizații",
    ],
    cta: "Solicită proiectare",
  },
  {
    id: "executie",
    eyebrow: "Pachet 02 · Cel mai cerut",
    name: "Execuție lucrări de teren",
    tagline: "Pregătim terenul, fundațiile și utilitățile — gata de construit.",
    ideal:
      "Pentru cei care au proiectul și caută o echipă cu utilaje proprii care să execute partea grea, fără subcontractări.",
    includes: [
      "Decopertare și nivelare teren",
      "Săpături fundații și cotlovane",
      "Demolări construcții existente",
      "Compactare și formarea platformei",
      "Tranșee canalizare și apeduct",
      "Evacuare moloz și curățarea zonei",
    ],
    benefits: [
      "Utilaje proprii — fără așteptare după chirie",
      "Aceeași echipă pe toată durata lucrării",
      "Termen ferm, fără pauze între etape",
      "Predare zonă curată, pregătită pentru beton",
    ],
    cta: "Solicită execuție",
    featured: true,
  },
  {
    id: "la-cheie",
    eyebrow: "Pachet 03",
    name: "Amenajări exterioare la cheie",
    tagline: "De la pământ negru la curte finalizată, fără să cauți alți meșteri.",
    ideal:
      "Pentru proprietari care vor o curte sau platformă gata de folosit: pavaj, asfalt, alei, parcări, drumuri de acces.",
    includes: [
      "Pregătire pătură și straturi de fundație",
      "Montaj borduri și ranforsări",
      "Pavaj decorativ pentru curte și alei",
      "Asfaltare drumuri de acces și parcări",
      "Sisteme de scurgere a apei pluviale",
      "Finisaje și curățare finală",
    ],
    benefits: [
      "Un singur antreprenor pentru tot exteriorul",
      "Garanție pe lucrare, nu pe etape separate",
      "Termene scurte — echipe coordonate",
      "Rezultat estetic, gata de fotografiat",
    ],
    cta: "Solicită ofertă la cheie",
  },
];

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar variant="hero" />
      <Hero />
      <Intro />
      <StoriesCarousel />
      <Services />
      <Promises />
      <ClientTypes />
      <Areas />
      <ProjectsSection />
      <Packages />
      <Differentiators />
      <About />
      <Process />
      <Contact />
      <Footer />
      <FloatingCallButton />
    </div>
  );
}

function Hero() {
  const { data } = useSiteContent();
  const hp = data?.homepage;
  const imgSrc = hp?.hero_image || "/media/lucrari/lucrare-08.jpg";
  const title = hp?.hero_title;
  const subtitle = hp?.hero_subtitle;
  const btn1Text = hp?.hero_primary_button_text ?? "Solicită ofertă";
  const btn1Link = safeHref(hp?.hero_primary_button_link ?? "#contact");
  const btn2Text = hp?.hero_secondary_button_text ?? "Vezi serviciile";
  const btn2Link = safeHref(hp?.hero_secondary_button_link ?? "/servicii");
  return (
    <section className="relative min-h-[90vh] sm:min-h-screen overflow-hidden bg-[var(--hero-bg)] text-[var(--hero-fg)] flex flex-col justify-end">
      <img
        src={imgSrc}
        alt="Excavator săpând cotlovan la apus pe șantierul Individual Construct"
        width={1920}
        height={1280}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover opacity-45 sm:opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--hero-bg)] via-[var(--hero-bg)]/80 sm:via-[var(--hero-bg)]/65 to-black/40 sm:to-transparent" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 pb-14 pt-28 sm:pb-20 sm:pt-36">
        <p className="eyebrow text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
          Terasament · Săpături · Demolări · Chișinău
        </p>
        <h1 className="mt-3 sm:mt-5 max-w-4xl text-3xl font-medium tracking-tight sm:text-5xl md:text-6xl lg:text-[4.75rem] leading-[1.12] sm:leading-[1.08]">
          {title ?? (
            <>
              Lucrări de terasament, fundații și amenajări{" "}
              <em className="font-serif italic font-normal text-[var(--accent)]">
                exterioare
              </em>{" "}
              în Chișinău.
            </>
          )}
        </h1>
        <p className="mt-4 sm:mt-6 max-w-xl text-xs sm:text-base leading-relaxed text-[var(--hero-fg-muted)] md:text-lg">
          {subtitle ??
            "Săpături pentru fundații, cotlovane, demolări, pavaje, asfaltare și utilități în Chișinău și suburbii. Utilaje proprii și execuție directă pe șantier."}
        </p>
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
          <a
            href={btn1Link}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 sm:px-7 sm:py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90 shadow-md"
          >
            {btn1Text}
            <span aria-hidden>→</span>
          </a>
          <a
            href={btn2Link}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--hero-fg)]/35 px-5 py-3 sm:px-7 sm:py-3.5 text-xs font-semibold uppercase tracking-wider transition hover:bg-[var(--hero-fg)]/10"
          >
            {btn2Text}
          </a>
        </div>
        <div className="mt-12 sm:mt-16 grid grid-cols-2 gap-4 sm:gap-6 border-t border-[var(--hero-fg)]/15 pt-6 sm:pt-8 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="font-display text-2xl sm:text-3xl md:text-4xl font-medium">{s.value}</div>
              <div className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs uppercase tracking-wider text-[var(--hero-fg-muted)] font-medium">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Intro() {
  const { data } = useSiteContent();
  const hp = data?.homepage;
  return (
    <section className="border-b border-border bg-background py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow">— Ce facem</p>
        <div className="mt-4 grid gap-8 md:grid-cols-12 md:gap-12">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words md:col-span-7">
            {hp?.intro_title ?? (
              <>
                Pregătim terenul pentru construcție și finalizăm{" "}
                <em className="font-serif italic font-normal text-[var(--accent)]">
                  lucrările exterioare
                </em>
                .
              </>
            )}
          </h2>
          <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-muted-foreground md:col-span-5 md:text-lg">
            {hp?.intro_text ??
              "Individual Construct execută lucrările esențiale înainte și după construcție: săpături pentru fundații, cotlovane, terasamente, demolări, canalizare, apeduct, pavaje și asfaltare. Lucrăm atât pentru clienți individuali, cât și pentru proiecte mai mari, unde este nevoie de utilaje, organizare și execuție corectă."}
          </p>
        </div>
      </div>
    </section>
  );
}

function Services() {
  const { data } = useSiteContent();
  const dbServices = data?.services ?? [];
  const items =
    dbServices.length > 0
      ? dbServices.map((s) => ({
          title: s.title,
          text: s.short_description ?? "",
          img: s.featured_image || srvTerasament,
        }))
      : services;
  return (
    <section id="servicii" className="bg-background py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow">— Servicii</p>
        <h2 className="mt-3 max-w-3xl text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words">
          Lucrările pe care le{" "}
          <em className="font-serif italic font-normal text-[var(--accent)]">
            executăm
          </em>
          .
        </h2>
        <div className="mt-10 sm:mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s) => (
            <article
              key={s.title}
              className="group overflow-hidden rounded-xl border border-border bg-card transition hover:border-[var(--accent)]/50 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={s.img}
                  alt={s.title}
                  loading="lazy"
                  width={1280}
                  height={960}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5 sm:p-6">
                <h3 className="font-display text-xl sm:text-2xl font-medium">{s.title}</h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Promises() {
  return (
    <section className="bg-[var(--hero-bg)] py-14 sm:py-20 text-[var(--hero-fg)] overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-6 sm:gap-10 px-4 sm:px-6 grid-cols-2 md:grid-cols-4">
        {promises.map((p) => (
          <div key={p.title} className="border-t border-[var(--hero-fg)]/20 pt-4 sm:pt-6">
            <div className="font-display text-lg sm:text-2xl font-medium leading-snug">{p.title}</div>
            <div className="mt-1.5 text-xs sm:text-sm text-[var(--hero-fg-muted)]">{p.note}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ClientTypes() {
  return (
    <section id="clienti" className="bg-background py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow">— Pentru cine lucrăm</p>
        <h2 className="mt-3 max-w-3xl text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words">
          Clienți individuali și{" "}
          <em className="font-serif italic font-normal text-[var(--accent)]">
            proiecte
          </em>{" "}
          mai mari.
        </h2>
        <div className="mt-10 sm:mt-16 grid gap-6 sm:gap-10 md:grid-cols-2">
          <ClientColumn
            label="Clienți individuali"
            title="Pentru casa și curtea ta"
            text="Lucrăm cu proprietari care construiesc, renovează sau își amenajează terenul. Venim cu utilaj potrivit pentru spații mici, fără să transformăm curtea în șantier inutil."
            items={individualNeeds}
          />
          <ClientColumn
            label="Proiecte mai mari"
            title="Pentru companii și antreprize"
            text="Executăm volume mari pentru dezvoltatori, antreprize generale și proprietari de terenuri industriale. Coordonăm mai multe utilaje și echipe simultan."
            items={largerNeeds}
          />
        </div>
      </div>
    </section>
  );
}

function ClientColumn({
  label,
  title,
  text,
  items,
}: {
  label: string;
  title: string;
  text: string;
  items: string[];
}) {
  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-5 sm:p-8">
      <div className="eyebrow">{label}</div>
      <h3 className="mt-2 font-display text-2xl sm:text-3xl font-medium">{title}</h3>
      <p className="mt-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">{text}</p>
      <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-xs sm:text-sm">
            <span aria-hidden style={{ color: "var(--accent)" }}>
              →
            </span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Areas() {
  return (
    <section id="zone" className="border-y border-border bg-secondary/40 py-14 sm:py-20 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow">— Aria de deservire</p>
        <h2 className="mt-3 max-w-3xl text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words">
          Lucrări în Chișinău și{" "}
          <em className="font-serif italic font-normal text-[var(--accent)]">
            localitățile
          </em>{" "}
          din apropiere.
        </h2>
        <p className="mt-3 max-w-2xl text-xs sm:text-base text-muted-foreground">
          Ne deplasăm cu utilajele într-o rază de circa 40 km în jurul Chișinăului. Dacă terenul tău
          e mai departe, întreabă-ne — de obicei găsim o soluție.
        </p>
        <div className="mt-8 flex flex-wrap gap-2 sm:gap-3">
          {areas.map((a) => (
            <span
              key={a}
              className="rounded-lg border border-border bg-background px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium"
            >
              {a}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Differentiators() {
  return (
    <section className="bg-background py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow">— De ce noi</p>
        <h2 className="mt-3 max-w-3xl text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words">
          De ce să lucrezi cu{" "}
          <em className="font-serif italic font-normal text-[var(--accent)]">
            Individual Construct
          </em>
          .
        </h2>
        <div className="mt-10 sm:mt-16 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {differentiators.map((d) => (
            <div key={d.title} className="rounded-xl border border-border bg-card p-5 sm:p-7 transition hover:border-[var(--accent)]/50">
              <div className="font-display text-lg sm:text-xl font-medium leading-snug">{d.title}</div>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">{d.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return AboutSection();
}

function Packages() {
  return (
    <section id="pachete" className="bg-secondary/40 border-y border-border py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow">— Pachete de servicii</p>
        <h2 className="mt-3 max-w-3xl text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words">
          Trei pachete clare, de la{" "}
          <em className="font-serif italic font-normal text-[var(--accent)]">
            idee
          </em>{" "}
          la curte finalizată.
        </h2>
        <p className="mt-3 max-w-2xl text-xs sm:text-base text-muted-foreground">
          Alegi pachetul potrivit etapei în care te afli. Le combinăm la nevoie, ca să nu plătești
          pentru ce nu îți trebuie.
        </p>
        <div className="mt-10 sm:mt-16 grid gap-6 lg:grid-cols-3">
          {packages.map((p) => (
            <article
              key={p.id}
              className={
                "flex flex-col rounded-2xl border bg-background p-5 sm:p-8 transition " +
                (p.featured
                  ? "border-[var(--accent)] shadow-xl lg:-translate-y-1"
                  : "border-border")
              }
            >
              <div className="eyebrow" style={p.featured ? { color: "var(--accent)" } : undefined}>
                {p.eyebrow}
              </div>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-medium leading-tight">{p.name}</h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">{p.tagline}</p>

              <div className="mt-5 rounded-xl bg-secondary/60 p-4">
                <div className="eyebrow text-muted-foreground">Pentru cine</div>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed">{p.ideal}</p>
              </div>

              <div className="mt-5">
                <div className="eyebrow text-muted-foreground">Include</div>
                <ul className="mt-2 space-y-1.5 text-xs sm:text-sm">
                  {p.includes.map((it) => (
                    <li key={it} className="flex items-start gap-2">
                      <span aria-hidden style={{ color: "var(--accent)" }}>
                        →
                      </span>
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5">
                <div className="eyebrow text-muted-foreground">Beneficii</div>
                <ul className="mt-2 space-y-1.5 text-xs sm:text-sm">
                  {p.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span
                        aria-hidden
                        className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: "var(--accent)" }}
                      />
                      <span className="text-muted-foreground">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="#contact"
                onClick={() => track("cta_package_select", { package: p.id })}
                data-gtm-event="cta_package_select"
                className={
                  "mt-6 sm:mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-wider transition active:scale-95 " +
                  (p.featured
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] hover:opacity-90 shadow-md"
                    : "border border-border hover:bg-secondary")
                }
              >
                {p.cta} <span aria-hidden>→</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  const { data } = useSiteContent();
  const hp = data?.homepage;
  const imgSrc = hp?.about_image || "/media/lucrari/lucrare-08.jpg";
  return (
    <section id="despre" className="bg-secondary py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-10 sm:gap-16 px-4 sm:px-6 md:grid-cols-2 md:items-center">
        <div className="relative">
          <img
            src={imgSrc}
            alt="Buldozer Individual Construct nivelând terenul"
            loading="lazy"
            width={1280}
            height={960}
            className="aspect-[4/3] sm:aspect-[4/5] w-full rounded-2xl object-cover shadow-lg"
          />
        </div>
        <div>
          <p className="eyebrow">— Despre noi</p>
          <h2 className="mt-3 text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words">
            {hp?.about_title ?? (
              <>
                Lucrăm pământul ca să poată începe{" "}
                <em className="font-serif italic font-normal text-[var(--accent)]">
                  construcția
                </em>
                .
              </>
            )}
          </h2>
          <p className="mt-4 whitespace-pre-line text-sm sm:text-base leading-relaxed text-muted-foreground md:text-lg">
            {hp?.about_text ??
              "Individual Construct e o echipă cu utilaje proprii care face partea grea de teren: sapă, demolează, montează rețele, pavează și asfaltează. Pregătim cotlovanul, putem turna betonul unde este cazul, apoi predăm zona finalizată — gata pentru următoarea etapă sau pentru a fi folosită direct."}
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-4 sm:gap-8">
            <div>
              <dt className="text-[10px] sm:text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                {hp?.about_stat1_label ?? "Tip lucrări"}
              </dt>
              <dd className="mt-1 font-display text-xl sm:text-3xl font-medium">
                {hp?.about_stat1_value ?? "Teren & infrastructură"}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] sm:text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                {hp?.about_stat2_label ?? "Acoperire"}
              </dt>
              <dd className="mt-1 font-display text-xl sm:text-3xl font-medium">
                {hp?.about_stat2_value ?? "Chișinău & împrejurimi"}
              </dd>
            </div>
          </dl>
          <div className="mt-8">
            <a
              href="/despre"
              className="inline-flex items-center gap-2 rounded-full border border-foreground/20 bg-background px-6 py-3 text-xs font-semibold uppercase tracking-wider text-foreground transition hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-md active:scale-95"
            >
              Află mai multe despre noi <span aria-hidden>→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="proces" className="bg-background py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow">— Cum lucrăm</p>
        <h2 className="mt-3 max-w-3xl text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words">
          Patru pași simpli, de la solicitare la{" "}
          <em className="font-serif italic font-normal text-[var(--accent)]">
            finalizare
          </em>
          .
        </h2>
        <div className="mt-10 sm:mt-16 grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((p) => (
            <div key={p.n} className="rounded-xl border border-border bg-card p-5 sm:p-7">
              <div className="font-display text-3xl sm:text-5xl font-semibold text-muted-foreground/30">{p.n}</div>
              <div className="mt-4 font-display text-lg sm:text-xl font-medium">{p.title}</div>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const utmRef = useRef<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const submitLeadFn = useServerFn(submitLead);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const keys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      "gclid",
      "fbclid",
    ];
    const collected: Record<string, string> = {};
    keys.forEach((k) => {
      const v = params.get(k);
      if (v) collected[k] = v;
    });
    try {
      const stored = sessionStorage.getItem("ic_utm");
      if (stored) {
        const prev = JSON.parse(stored) as Record<string, string>;
        Object.keys(prev).forEach((k) => {
          if (!collected[k]) collected[k] = prev[k];
        });
      }
      if (Object.keys(collected).length) {
        sessionStorage.setItem("ic_utm", JSON.stringify(collected));
      }
    } catch {
      /* ignore */
    }
    utmRef.current = collected;
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = (fd.get("name") as string)?.trim() ?? "";
    const phone = (fd.get("phone") as string)?.trim() ?? "";
    const service_type = (fd.get("service_type") as string)?.trim() ?? "";
    const location = (fd.get("location") as string)?.trim() ?? "";
    const message = (fd.get("message") as string)?.trim() ?? "";

    if (!name || name.length > 120) {
      setStatus("error");
      setErrorMsg("Introdu numele.");
      return;
    }
    if (!phone || phone.length > 40) {
      setStatus("error");
      setErrorMsg("Introdu un telefon valid.");
      return;
    }
    if (message.length > 2000) {
      setStatus("error");
      setErrorMsg("Mesajul este prea lung.");
      return;
    }

    setStatus("sending");
    setErrorMsg("");
    track("cta_form_submit", { source: "contact_form" });

    try {
      await submitLeadFn({
        data: {
          name,
          phone,
          service_type,
          location,
          message,
          page_url: typeof window !== "undefined" ? window.location.href : "",
          source: "website",
          ...utmRef.current,
        },
      });
      setStatus("success");
      track("cta_form_success", { source: "contact_form" });
      form.reset();
    } catch (err) {
      console.error("Lead submit failed", err);
      setStatus("error");
      track("cta_form_error", {
        source: "contact_form",
        message: err instanceof Error ? err.message : "unknown",
      });
      setErrorMsg("Nu am putut trimite cererea. Sună-ne direct sau încearcă mai târziu.");
    }
  }

  return (
    <section id="contact" className="bg-[var(--hero-bg)] py-16 sm:py-24 text-[var(--hero-fg)] overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-10 sm:gap-16 px-4 sm:px-6 md:grid-cols-2">
        <div>
          <p className="eyebrow text-[var(--hero-fg-muted)]">— Contact</p>
          <h2 className="mt-3 text-2xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-tight break-words">
            Ai nevoie de săpături, demolări sau{" "}
            <em className="font-serif italic font-normal text-[var(--accent)]">
              amenajări
            </em>{" "}
            exterioare?
          </h2>
          <p className="mt-4 max-w-md text-xs sm:text-base leading-relaxed text-[var(--hero-fg-muted)]">
            Spune-ne ce lucrare ai de executat, unde se află terenul și în ce etapă este proiectul.
            Revenim cu o estimare și îți explicăm ce soluție se potrivește.
          </p>
          <div className="mt-8 space-y-4 text-sm">
            <div>
              <div className="eyebrow text-[var(--hero-fg-muted)]">Telefon</div>
              <a
                href={`tel:${PHONE_E164}`}
                onClick={() => track("cta_call_footer", { phone: PHONE_E164 })}
                data-gtm-event="cta_call_footer"
                className="mt-1 block font-display text-xl sm:text-2xl font-medium hover:text-[var(--accent)] transition-colors"
              >
                {PHONE_DISPLAY}
              </a>
            </div>
            <div>
              <div className="eyebrow text-[var(--hero-fg-muted)]">Email</div>
              <a
                href="mailto:office@individualconstruct.md"
                className="mt-1 block font-display text-lg sm:text-2xl font-medium hover:text-[var(--accent)] transition-colors break-all"
              >
                office@individualconstruct.md
              </a>
            </div>
            <div>
              <div className="eyebrow text-[var(--hero-fg-muted)]">Bază & birou</div>
              <div className="mt-1 font-display text-lg sm:text-2xl font-medium">Chișinău, Republica Moldova</div>
            </div>
          </div>
        </div>
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="grid gap-4 sm:gap-5 rounded-2xl border border-[var(--hero-fg)]/15 bg-[var(--hero-fg)]/[0.03] p-5 sm:p-8"
        >
          <Field id="lead-name" name="name" label="Nume" placeholder="Ion Popescu" required />
          <Field
            id="lead-phone"
            name="phone"
            label="Telefon"
            placeholder="+373 ..."
            type="tel"
            required
          />
          <Field
            id="lead-service"
            name="service_type"
            label="Tip lucrare"
            placeholder="Săpături, demolări, pavaj, asfalt..."
          />
          <Field
            id="lead-location"
            name="location"
            label="Localitate / teren"
            placeholder="Chișinău, Ialoveni, Durlești..."
          />
          <div>
            <label htmlFor="lead-message" className="eyebrow text-[var(--hero-fg-muted)]">
              Detalii lucrare
            </label>
            <textarea
              id="lead-message"
              name="message"
              rows={3}
              placeholder="Suprafață, volum aproximativ, etapă a proiectului..."
              className="mt-2 w-full border-b border-[var(--hero-fg)]/25 bg-transparent py-2.5 text-base text-[var(--hero-fg)] placeholder:text-[var(--hero-fg-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          {status === "success" && (
            <div className="rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-4 py-3 text-sm text-[var(--accent)]">
              Mulțumim! Am primit cererea ta și revenim cât de curând.
            </div>
          )}
          {status === "error" && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {errorMsg || "A apărut o eroare."}
            </div>
          )}
          <button
            type="submit"
            disabled={status === "sending"}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 active:scale-95"
          >
            {status === "sending" ? "Se trimite..." : "Solicită o estimare →"}
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  placeholder,
  type = "text",
  name,
  required,
}: {
  id: string;
  label: string;
  placeholder: string;
  type?: string;
  name?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow text-[var(--hero-fg-muted)]">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        maxLength={250}
        className="mt-2 w-full border-b border-[var(--hero-fg)]/25 bg-transparent py-2.5 text-base text-[var(--hero-fg)] placeholder:text-[var(--hero-fg-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
      />
    </div>
  );
}

function Footer() {
  return (
    <footer className="bg-[var(--hero-bg)] border-t border-[var(--hero-fg)]/10 py-8 text-[var(--hero-fg-muted)] overflow-hidden">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:px-6 text-xs uppercase tracking-wider text-center md:text-left md:flex-row">
        <div>© {new Date().getFullYear()} Individual Construct · Chișinău</div>
        <div className="text-[11px] opacity-75">Terasament · Săpături · Demolări · Pavaje · Asfaltare</div>
      </div>
    </footer>
  );
}
