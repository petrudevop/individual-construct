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
      <Nav />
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

function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const navLinks = [
    { href: "#media", label: "Media" },
    { href: "/servicii", label: "Servicii" },
    { href: "#lucrari", label: "Lucrări" },
    { href: "/despre", label: "Despre" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 text-[var(--hero-fg)] sm:px-6 sm:py-5">
        {/* Logo */}
        <a
          href="#"
          className="flex items-center gap-1.5 shrink-0"
          aria-label="Individual Construct — acasă"
        >
          <span className="font-display text-lg font-semibold tracking-tight sm:text-2xl">
            Individual<span style={{ color: "var(--accent)" }}>·</span>Construct
          </span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-5 text-sm lg:gap-7 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => track("nav_click", { section: link.label })}
              className="opacity-80 transition hover:opacity-100 whitespace-nowrap font-medium"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Primary CTA: phone */}
          <a
            href={`tel:${PHONE_E164}`}
            onClick={() => track("cta_call_navbar", { phone: PHONE_E164 })}
            data-gtm-event="cta_call_navbar"
            aria-label={`Sună acum la ${PHONE_DISPLAY}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90 sm:px-4 sm:py-2.5 shadow-sm"
          >
            <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" strokeWidth={2.2} aria-hidden />
            <span className="hidden sm:inline">{PHONE_DISPLAY}</span>
            <span className="sm:hidden">{PHONE_DISPLAY}</span>
          </a>

          {/* Secondary CTA: desktop */}
          <a
            href="#contact"
            onClick={() => track("cta_form_open", { source: "navbar" })}
            className="hidden rounded-full border border-[var(--hero-fg)]/30 px-4 py-2.5 text-xs font-medium uppercase tracking-wider transition hover:bg-[var(--hero-fg)]/10 md:inline-flex"
          >
            Solicită ofertă
          </a>

          {/* Burger: mobile only */}
          <button
            type="button"
            aria-label={menuOpen ? "Închide meniul" : "Deschide meniul"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-[var(--hero-fg)] transition hover:bg-[var(--hero-fg)]/15 md:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={2.2} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={2.2} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile overlay menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[var(--hero-bg)]/98 backdrop-blur-md text-[var(--hero-fg)] md:hidden">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <a
              href="#"
              className="flex items-center gap-2"
              aria-label="Individual Construct — acasă"
            >
              <span className="font-display text-xl font-medium tracking-tight text-[var(--hero-fg)]">
                Individual<span style={{ color: "var(--accent)" }}>·</span>Construct
              </span>
            </a>
            <button
              type="button"
              aria-label="Închide meniul"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-[var(--hero-fg)] transition hover:bg-[var(--hero-fg)]/10"
            >
              <X className="h-6 w-6" strokeWidth={2.2} />
            </button>
          </div>
          <nav className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  track("nav_click", { section: link.label });
                  setMenuOpen(false);
                }}
                className="font-display text-2xl text-[var(--hero-fg)] opacity-90 transition hover:opacity-100 hover:text-[var(--accent)]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => {
                track("cta_form_open", { source: "navbar_mobile" });
                setMenuOpen(false);
              }}
              className="mt-3 inline-flex items-center gap-2.5 rounded-full bg-[var(--accent)] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              Solicită ofertă
              <span aria-hidden>→</span>
            </a>
          </nav>
        </div>
      )}
    </header>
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
    <section className="border-b border-border bg-background py-28">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow">— Ce facem</p>
        <div className="mt-4 grid gap-12 md:grid-cols-12">
          <h2 className="text-4xl leading-tight md:col-span-7 md:text-5xl">
            {hp?.intro_title ?? (
              <>
                Pregătim terenul pentru construcție și finalizăm{" "}
                <em className="italic" style={{ color: "var(--accent)" }}>
                  lucrările exterioare
                </em>
                .
              </>
            )}
          </h2>
          <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground md:col-span-5 md:text-lg">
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
    <section id="servicii" className="bg-background py-28">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow">— Servicii</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">
          Lucrările pe care le{" "}
          <em className="italic" style={{ color: "var(--accent)" }}>
            executăm
          </em>
          .
        </h2>
        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((s) => (
            <article
              key={s.title}
              className="group overflow-hidden rounded-sm border border-border bg-card"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={s.img}
                  alt={s.title}
                  loading="lazy"
                  width={1280}
                  height={960}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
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
    <section className="bg-[var(--hero-bg)] py-20 text-[var(--hero-fg)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-4">
        {promises.map((p) => (
          <div key={p.title} className="border-t border-[var(--hero-fg)]/20 pt-6">
            <div className="font-display text-2xl">{p.title}</div>
            <div className="mt-2 text-sm text-[var(--hero-fg-muted)]">{p.note}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ClientTypes() {
  return (
    <section id="clienti" className="bg-background py-28">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow">— Pentru cine lucrăm</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">
          Clienți individuali și{" "}
          <em className="italic" style={{ color: "var(--accent)" }}>
            proiecte
          </em>{" "}
          mai mari.
        </h2>
        <div className="mt-16 grid gap-10 md:grid-cols-2">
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
    <div className="rounded-sm border border-border bg-secondary/40 p-8">
      <div className="eyebrow">{label}</div>
      <h3 className="mt-3 font-display text-3xl">{title}</h3>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{text}</p>
      <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-sm">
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
    <section id="zone" className="border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow">— Aria de deservire</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">
          Lucrări în Chișinău și{" "}
          <em className="italic" style={{ color: "var(--accent)" }}>
            localitățile
          </em>{" "}
          din apropiere.
        </h2>
        <p className="mt-6 max-w-2xl text-muted-foreground">
          Ne deplasăm cu utilajele într-o rază de circa 40 km în jurul Chișinăului. Dacă terenul tău
          e mai departe, întreabă-ne — de obicei găsim o soluție.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          {areas.map((a) => (
            <span
              key={a}
              className="rounded-sm border border-border bg-background px-4 py-2 text-sm"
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
    <section className="bg-background py-28">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow">— De ce noi</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">
          De ce să lucrezi cu{" "}
          <em className="italic" style={{ color: "var(--accent)" }}>
            Individual Construct
          </em>
          .
        </h2>
        <div className="mt-16 grid gap-px bg-border md:grid-cols-2 lg:grid-cols-4">
          {differentiators.map((d) => (
            <div key={d.title} className="bg-background p-8">
              <div className="font-display text-2xl">{d.title}</div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d.note}</p>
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
    <section id="pachete" className="bg-secondary/40 border-y border-border py-28">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow">— Pachete de servicii</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">
          Trei pachete clare, de la{" "}
          <em className="italic" style={{ color: "var(--accent)" }}>
            idee
          </em>{" "}
          la curte finalizată.
        </h2>
        <p className="mt-6 max-w-2xl text-muted-foreground">
          Alegi pachetul potrivit etapei în care te afli. Le combinăm la nevoie, ca să nu plătești
          pentru ce nu îți trebuie.
        </p>
        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {packages.map((p) => (
            <article
              key={p.id}
              className={
                "flex flex-col rounded-sm border bg-background p-8 transition " +
                (p.featured
                  ? "border-[var(--accent)] shadow-[0_20px_60px_-30px_var(--accent)] lg:-translate-y-2"
                  : "border-border")
              }
            >
              <div className="eyebrow" style={p.featured ? { color: "var(--accent)" } : undefined}>
                {p.eyebrow}
              </div>
              <h3 className="mt-3 font-display text-3xl leading-tight">{p.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.tagline}</p>

              <div className="mt-6 rounded-sm bg-secondary/60 p-4">
                <div className="eyebrow text-muted-foreground">Pentru cine</div>
                <p className="mt-2 text-sm leading-relaxed">{p.ideal}</p>
              </div>

              <div className="mt-6">
                <div className="eyebrow text-muted-foreground">Include</div>
                <ul className="mt-3 space-y-2 text-sm">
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

              <div className="mt-6">
                <div className="eyebrow text-muted-foreground">Beneficii</div>
                <ul className="mt-3 space-y-2 text-sm">
                  {p.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span
                        aria-hidden
                        className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full"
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
                  "mt-8 inline-flex w-full items-center justify-center gap-3 rounded-sm px-6 py-4 text-xs font-medium uppercase tracking-widest transition " +
                  (p.featured
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] hover:opacity-90"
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
    <section id="despre" className="bg-secondary py-28">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 md:grid-cols-2 md:items-center">
        <div className="relative">
          <img
            src={imgSrc}
            alt="Buldozer Individual Construct nivelând terenul"
            loading="lazy"
            width={1280}
            height={960}
            className="aspect-[4/5] w-full rounded-sm object-cover shadow-lg"
          />
        </div>
        <div>
          <p className="eyebrow">— Despre noi</p>
          <h2 className="mt-4 text-4xl leading-tight md:text-5xl">
            {hp?.about_title ?? (
              <>
                Lucrăm pământul ca să poată începe{" "}
                <em className="italic" style={{ color: "var(--accent)" }}>
                  construcția
                </em>
                .
              </>
            )}
          </h2>
          <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-muted-foreground md:text-lg">
            {hp?.about_text ??
              "Individual Construct e o echipă cu utilaje proprii care face partea grea de teren: sapă, demolează, montează rețele, pavează și asfaltează. Pregătim cotlovanul, putem turna betonul unde este cazul, apoi predăm zona finalizată — gata pentru următoarea etapă sau pentru a fi folosită direct."}
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-8">
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                {hp?.about_stat1_label ?? "Tip lucrări"}
              </dt>
              <dd className="mt-2 font-display text-3xl">
                {hp?.about_stat1_value ?? "Teren & infrastructură"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                {hp?.about_stat2_label ?? "Acoperire"}
              </dt>
              <dd className="mt-2 font-display text-3xl">
                {hp?.about_stat2_value ?? "Chișinău & împrejurimi"}
              </dd>
            </div>
          </dl>
          <div className="mt-10">
            <a
              href="/despre"
              className="inline-flex items-center gap-2 rounded-sm border border-foreground/20 bg-background px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-foreground transition hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-md"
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
    <section id="proces" className="bg-background py-28">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow">— Cum lucrăm</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">
          Patru pași simpli, de la solicitare la{" "}
          <em className="italic" style={{ color: "var(--accent)" }}>
            finalizare
          </em>
          .
        </h2>
        <div className="mt-16 grid gap-px bg-border md:grid-cols-4">
          {process.map((p) => (
            <div key={p.n} className="bg-background p-8">
              <div className="font-display text-5xl text-muted-foreground/40">{p.n}</div>
              <div className="mt-6 font-display text-2xl">{p.title}</div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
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
    <section id="contact" className="bg-[var(--hero-bg)] py-28 text-[var(--hero-fg)]">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 md:grid-cols-2">
        <div>
          <p className="eyebrow text-[var(--hero-fg-muted)]">— Contact</p>
          <h2 className="mt-4 text-4xl leading-tight md:text-6xl">
            Ai nevoie de săpături, demolări sau{" "}
            <em className="italic" style={{ color: "var(--accent)" }}>
              amenajări
            </em>{" "}
            exterioare?
          </h2>
          <p className="mt-6 max-w-md text-[var(--hero-fg-muted)]">
            Spune-ne ce lucrare ai de executat, unde se află terenul și în ce etapă este proiectul.
            Revenim cu o estimare și îți explicăm ce soluție se potrivește.
          </p>
          <div className="mt-10 space-y-4 text-sm">
            <div>
              <div className="eyebrow text-[var(--hero-fg-muted)]">Telefon</div>
              <a
                href={`tel:${PHONE_E164}`}
                onClick={() => track("cta_call_footer", { phone: PHONE_E164 })}
                data-gtm-event="cta_call_footer"
                className="mt-1 block font-display text-2xl"
              >
                {PHONE_DISPLAY}
              </a>
            </div>
            <div>
              <div className="eyebrow text-[var(--hero-fg-muted)]">Email</div>
              <a
                href="mailto:office@individualconstruct.md"
                className="mt-1 block font-display text-2xl"
              >
                office@individualconstruct.md
              </a>
            </div>
            <div>
              <div className="eyebrow text-[var(--hero-fg-muted)]">Bază & birou</div>
              <div className="mt-1 font-display text-2xl">Chișinău, Republica Moldova</div>
            </div>
          </div>
        </div>
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="grid gap-5 rounded-sm border border-[var(--hero-fg)]/15 bg-[var(--hero-fg)]/[0.03] p-8"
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
              rows={4}
              placeholder="Suprafață, volum aproximativ, etapă a proiectului, termen dorit..."
              className="mt-2 w-full border-b border-[var(--hero-fg)]/25 bg-transparent py-2 text-[var(--hero-fg)] placeholder:text-[var(--hero-fg-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          {status === "success" && (
            <div className="rounded-sm border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-4 py-3 text-sm">
              Mulțumim! Am primit cererea ta și revenim cât de curând.
            </div>
          )}
          {status === "error" && (
            <div className="rounded-sm border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm">
              {errorMsg || "A apărut o eroare."}
            </div>
          )}
          <button
            type="submit"
            disabled={status === "sending"}
            className="mt-2 inline-flex w-full items-center justify-center gap-3 rounded-sm bg-[var(--accent)] px-7 py-4 text-xs font-medium uppercase tracking-widest text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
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
        className="mt-2 w-full border-b border-[var(--hero-fg)]/25 bg-transparent py-2 text-[var(--hero-fg)] placeholder:text-[var(--hero-fg-muted)]/60 focus:border-[var(--accent)] focus:outline-none"
      />
    </div>
  );
}

function Footer() {
  return (
    <footer className="bg-[var(--hero-bg)] border-t border-[var(--hero-fg)]/10 py-10 text-[var(--hero-fg-muted)]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-xs uppercase tracking-widest md:flex-row">
        <div>© {new Date().getFullYear()} Individual Construct · Chișinău</div>
        <div>Terasament · Săpături · Demolări · Pavaje · Asfaltare</div>
      </div>
    </footer>
  );
}
