import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone, ArrowRight, CheckCircle2, Sparkles, ChevronRight, ShieldCheck, Wrench, Clock } from "lucide-react";
import { FloatingCallButton } from "@/components/FloatingCallButton";
import { useSiteContent } from "@/lib/use-site-content";
import { safeHref } from "@/lib/safe-url";

const PHONE_E164 = "+37379010026";
const PHONE_DISPLAY = "0790 10 026";

export const Route = createFileRoute("/servicii")({
  head: () => ({
    meta: [
      { title: "Servicii Lucrări de Teren, Terasament & Săpături Chișinău | Individual Construct" },
      {
        name: "description",
        content:
          "Servicii complete de terasament, săpături fundații, demolări, canalizare, apeduct, pavaje și asfaltare în Chișinău. Utilaje proprii și echipe profesioniste.",
      },
    ],
  }),
  component: ServiciiPage,
});

const DEFAULT_DETAILED_SERVICES = [
  {
    id: "terasament",
    slug: "lucrari-de-terasament",
    number: "01",
    title: "Lucrări de terasament",
    subtitle: "Nivelare, decopertare și modelare teren pentru orice tip de construcție",
    description:
      "Pregătim și stabilizăm terenul brut la cota cerută în proiect. Executăm decopertare de sol vegetal, săpături de volum, umpluturi cu piatră spartă sau balast și compactare în straturi succesive cu placă și cilindru compactor.",
    img: "/media/lucrari/lucrare-02.jpg",
    features: [
      "Decopertare strat vegetal și evacuare pământ",
      "Nivelare cu laser și aducere la cotă conform proiect",
      "Compactare mecanică controlată pe straturi",
      "Modelare taluzuri și platforme rezidențiale sau industriale",
    ],
    badge: "Pregătire Teren",
  },
  {
    id: "sapaturi",
    slug: "sapaturi-fundatii-cotlovane",
    number: "02",
    title: "Săpături fundații & cotlovane",
    subtitle: "Săpătură mecanică și manuală pentru fundații de case, subsoluri și blocuri",
    description:
      "Executăm săpături precise pentru fundații continue, izolate, cuzineți și cotlovane de adâncime. Utilizăm excavatoare pe șenile și miniexcavatoare adaptate spațiilor înguste, asigurând pereți stabili și evacuare directă a pământului.",
    img: "/media/lucrari/lucrare-03.jpg",
    features: [
      "Cotlovane pentru subsoluri și parcări subterane",
      "Săpături fundații continue pentru case particulare",
      "Evacuare pământ cu basculante proprii",
      "Teren pregătit direct pentru hidroizolație și armare",
    ],
    badge: "Fundații & Adâncime",
  },
  {
    id: "demolari",
    slug: "demolari",
    number: "03",
    title: "Demolări & Curățare teren",
    subtitle: "Demolare controlată de clădiri, garduri, platforme vechi și evacuare moloz",
    description:
      "Demolăm în siguranță construcții civile sau industriale vechi, anexe, ziduri și platforme de beton. Echipate cu picon hidraulic și foarfecă de beton, utilajele noastre sparg, încarcă și evacuează toate deșeurile către depozite autorizate.",
    img: "/media/lucrari/lucrare-06.jpg",
    features: [
      "Demolări integrale sau parțiale de clădiri și anexe",
      "Spargere platforme de beton armat cu picon",
      "Încărcare mecanizată și transport moloz",
      "Predare teren curat și nivelat",
    ],
    badge: "Demolări & Moloz",
  },
  {
    id: "canalizare",
    slug: "canalizare-apeduct",
    number: "04",
    title: "Canalizare & apeduct",
    subtitle: "Săpături tranșee, montaj conducte de apă, canalizare și racordare utilități",
    description:
      "Realizăm trasee complete pentru rețele edilitare exterioare: săpare șanțuri, așternere pat de nisip, montare tuburi și cămine de vizitare, racordare la magistrale și umplere compactată cu avertizoare de rețea.",
    img: "/media/lucrari/lucrare-07.jpg",
    features: [
      "Tranșee pentru conducte apă și canalizare menajeră / pluvială",
      "Montaj fose septice, cămine și separatoare de grăsimi",
      "Racordări la rețeaua municipală din Chișinău",
      "Testare etanșeitate și compactare tranșee",
    ],
    badge: "Rețele Edilitare",
  },
  {
    id: "pavaje",
    slug: "pavaje-amenajari-exterioare",
    number: "05",
    title: "Pavaje & amenajări exterioare",
    subtitle: "Pavele decorativ, borduri, alei pietonale, curți și parcări",
    description:
      "Transformăm curtea și zonele exterioare într-un spațiu estetic, durabil și funcțional. Pregătim infrastructura cu balast și criblură, montăm borduri fixate în beton și montăm pavajul cu pante corecte pentru scurgerea apelor.",
    img: "/media/lucrari/lucrare-09.jpg",
    features: [
      "Montaj pavele vibropresate pentru trafic pietonal sau auto",
      "Bordurare perimetrală și rigole de colectare apă",
      "Amenajare căi de acces, terase și trotuare de protecție",
      "Strat suport compactat cu garanție împotriva tasării",
    ],
    badge: "Curți & Alei",
  },
  {
    id: "asfaltare",
    slug: "asfaltare",
    number: "06",
    title: "Asfaltare drumuri & platforme",
    subtitle: "Asfaltare curți private, drumuri de acces, parcări și zone comerciale",
    description:
      "Turnăm asfalt cald de calitate superioară (uzură și legătură) pentru drumuri de acces rezidențiale, curți, parcări și spații comerciale. Asigurăm compactare mecanică grea cu utilaje proprii pentru o suprafață plană și rezistentă.",
    img: "/media/lucrari/lucrare-11.jpg",
    features: [
      "Asfaltare drumuri private de acces și alei auto",
      "Platforme industriale, depozite și parcări",
      "Frezare și reparații carosabil existent",
      "Compactare profesională cu cilindru compactor",
    ],
    badge: "Infrastructură Drumuri",
  },
];

function ServiciiPage() {
  const { data } = useSiteContent();
  const dbServices = data?.services ?? [];

  const servicesList =
    dbServices.length > 0
      ? dbServices.map((s, idx) => {
          const fallback = DEFAULT_DETAILED_SERVICES[idx] || DEFAULT_DETAILED_SERVICES[0];
          return {
            id: s.id || fallback.id,
            slug: s.slug || fallback.slug,
            number: String(idx + 1).padStart(2, "0"),
            title: s.title || fallback.title,
            subtitle: fallback.subtitle,
            description: s.short_description || fallback.description,
            img: s.featured_image || fallback.img,
            features: fallback.features,
            badge: fallback.badge,
          };
        })
      : DEFAULT_DETAILED_SERVICES;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 sm:py-4">
          <Link to="/" className="flex items-center gap-1.5 shrink-0" aria-label="Acasă">
            <span className="font-display text-lg font-semibold tracking-tight sm:text-2xl text-foreground">
              Individual<span style={{ color: "var(--accent)" }}>·</span>Construct
            </span>
          </Link>

          <div className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors hidden sm:inline">
              Acasă
            </Link>
            <Link to="/#media" className="text-muted-foreground hover:text-foreground transition-colors">
              Media
            </Link>
            <Link to="/#lucrari" className="text-muted-foreground hover:text-foreground transition-colors">
              Lucrări
            </Link>
            <Link to="/#contact" className="text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </Link>
            <a
              href={`tel:${PHONE_E164}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90 sm:px-4 sm:py-2 shadow-sm"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{PHONE_DISPLAY}</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative border-b border-border bg-card/60 py-14 sm:py-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Link to="/" className="hover:text-foreground">Acasă</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Servicii</span>
          </div>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Gama completă de lucrări
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-foreground leading-tight">
              Servicii de terasament, săpături și{" "}
              <span className="font-serif italic font-normal text-[var(--accent)]">
                amenajări exterioare
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-lg text-muted-foreground leading-relaxed">
              Executăm lucrări grele de teren cu utilaje proprii și echipă experimentată în Chișinău și o rază de 40 km. De la decopertare și fundații până la pavaj și asfaltare la cheie.
            </p>

            {/* Quick trust badges */}
            <div className="mt-8 flex flex-wrap gap-4 sm:gap-6 pt-6 border-t border-border/80 text-xs sm:text-sm text-foreground/85">
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[var(--accent)]" />
                <span>Utilaje proprii (fără intermediari)</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                <span>Garanție pe execuție</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--accent)]" />
                <span>Termene respectate cu deviz clar</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Zig-Zag List */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-20 sm:space-y-32">
          {servicesList.map((srv, index) => {
            const isEven = index % 2 === 1;

            return (
              <div
                key={srv.id}
                id={srv.slug}
                className={`flex flex-col gap-8 sm:gap-12 lg:items-center ${
                  isEven ? "lg:flex-row-reverse" : "lg:flex-row"
                }`}
              >
                {/* Image Card */}
                <div className="w-full lg:w-1/2">
                  <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border/90 bg-card shadow-lg aspect-[16/11] sm:aspect-[16/10]">
                    <img
                      src={srv.img}
                      alt={srv.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                    
                    {/* Badge top left */}
                    <div className="absolute top-4 left-4 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md border border-white/10">
                      {srv.badge}
                    </div>

                    {/* Number bottom right */}
                    <div className="absolute bottom-4 right-4 font-display text-3xl sm:text-4xl font-bold text-white/40">
                      {srv.number}
                    </div>
                  </div>
                </div>

                {/* Content Side */}
                <div className="w-full lg:w-1/2 flex flex-col justify-center">
                  <span className="font-display text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
                    Serviciu #{srv.number}
                  </span>
                  <h2 className="mt-2 font-display text-2xl sm:text-4xl font-medium tracking-tight text-foreground leading-snug">
                    {srv.title}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base font-medium text-foreground/90 leading-relaxed">
                    {srv.subtitle}
                  </p>
                  <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {srv.description}
                  </p>

                  {/* Bullet features */}
                  <ul className="mt-6 space-y-2.5 sm:space-y-3">
                    {srv.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-foreground/80">
                        <CheckCircle2 className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Buttons */}
                  <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                    <Link
                      to="/#contact"
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90 shadow-md active:scale-98"
                    >
                      <span>Solicită estimare</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={`tel:${PHONE_E164}`}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-3 text-xs font-semibold uppercase tracking-wider text-foreground transition hover:border-[var(--accent)]/50 active:scale-98"
                    >
                      <Phone className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>{PHONE_DISPLAY}</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="border-t border-border bg-[var(--hero-bg)] text-[var(--hero-fg)] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center">
          <span className="eyebrow text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
            Ai un proiect în plan?
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium tracking-tight">
            Hai să discutăm lucrarea ta și să stabilim{" "}
            <span className="font-serif italic font-normal text-[var(--accent)]">soluția optimă</span>
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-xs sm:text-base text-[var(--hero-fg-muted)] leading-relaxed">
            Trimite-ne detaliile sau sună-ne direct. Ne deplasăm la teren pentru măsurători și revenim cu o ofertă exactă.
          </p>
          <div className="mt-8 flex flex-wrap justify-center items-center gap-3 sm:gap-4">
            <Link
              to="/#contact"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90 shadow-lg"
            >
              Trimite solicitare
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`tel:${PHONE_E164}`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--hero-fg)]/35 px-7 py-3.5 text-xs font-semibold uppercase tracking-wider transition hover:bg-[var(--hero-fg)]/10"
            >
              <Phone className="h-4 w-4" />
              Sună la {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div>
            © {new Date().getFullYear()} Individual Construct · Chișinău · Lucrări de terasament & amenajări.
          </div>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-foreground">Acasă</Link>
            <Link to="/servicii" className="hover:text-foreground">Servicii</Link>
            <Link to="/#media" className="hover:text-foreground">Media</Link>
            <Link to="/#contact" className="hover:text-foreground">Contact</Link>
          </div>
        </div>
      </footer>

      <FloatingCallButton />
    </div>
  );
}
