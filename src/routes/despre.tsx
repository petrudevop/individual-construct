import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone, ArrowRight, CheckCircle2, Sparkles, ChevronRight, ShieldCheck, Wrench, Users, Truck, Award, Hammer } from "lucide-react";
import { FloatingCallButton } from "@/components/FloatingCallButton";
import { useSiteContent } from "@/lib/use-site-content";

const PHONE_E164 = "+37379010026";
const PHONE_DISPLAY = "0790 10 026";

export const Route = createFileRoute("/despre")({
  head: () => ({
    meta: [
      { title: "Despre Noi · Individual Construct Chișinău | Echipă & Utilaje Proprii" },
      {
        name: "description",
        content:
          "Află mai multe despre Individual Construct — echipă specializată în terasamente, săpături fundații, demolări și amenajări exterioare în Chișinău. Utilaje proprii, peste 10 ani de experiență.",
      },
    ],
  }),
  component: DesprePage,
});

function DesprePage() {
  const { data } = useSiteContent();
  const hp = data?.homepage;

  const coreValues = [
    {
      icon: Truck,
      title: "Parc Propriu de Utilaje",
      desc: "Deținem excavatoare, buldozere, basculante și echipamente de compactare. Nu depindem de chirii și nu subcontractăm.",
    },
    {
      icon: ShieldCheck,
      title: "Garanție & Deviz Clar",
      desc: "Stabilim de la început etapele, volumele și prețul corect. Fără costuri ascunse apărute pe parcursul șantierului.",
    },
    {
      icon: Hammer,
      title: "Execuție la Cotă & Precizie",
      desc: "Lucrăm cu echipamente laser de nivelare și controlăm compactarea la fiecare strat pentru a garanta stabilitatea fundațiilor.",
    },
    {
      icon: Users,
      title: "Echipă Coordonată Direct",
      desc: "Aceeași echipă se ocupă de lucrare de la primul săpat până la finisajul exterior cu pavaj sau asfalt.",
    },
  ];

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
            <Link to="/servicii" className="text-muted-foreground hover:text-foreground transition-colors">
              Servicii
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
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Link to="/" className="hover:text-foreground">Acasă</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Despre noi</span>
          </div>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Partenerul tău pe șantier
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-foreground leading-tight">
              Pregătim terenul temeinic pentru{" "}
              <span className="font-serif italic font-normal text-[var(--accent)]">
                construcții durabile
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-lg text-muted-foreground leading-relaxed">
              Suntem o companie din Chișinău dedicată lucrărilor grele de teren. Cu utilaje proprii și oameni calificați, aducem orice șantier brut la etapa în care se poate construi sau amenaja fără compromisuri.
            </p>
          </div>
        </div>
      </section>

      {/* Story & Image Section */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Real Work Image Showcase */}
            <div className="relative">
              <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-muted aspect-[4/3] shadow-xl">
                <img
                  src="/media/lucrari/lucrare-08.jpg"
                  alt="Utilaje Individual Construct în lucru pe șantier"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-4 sm:-bottom-8 sm:-right-6 rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl backdrop-blur max-w-[220px] sm:max-w-[260px]">
                <div className="font-display text-3xl sm:text-4xl font-bold text-[var(--accent)]">10+ Ani</div>
                <p className="mt-1 text-xs sm:text-sm font-medium text-muted-foreground">
                  Experiență în lucrări mecanizate de teren în Chișinău
                </p>
              </div>
            </div>

            {/* Story Content */}
            <div>
              <span className="eyebrow text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
                — Cine suntem
              </span>
              <h2 className="mt-3 font-display text-2xl sm:text-4xl font-medium tracking-tight text-foreground leading-snug">
                Fără subcontractări, fără promisiuni goale — doar execuție directă
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                Individual Construct a apărut din nevoia clienților de a găsi o echipă serioasă care să execute lucrările de pământ și infrastructură exterioară corect de la prima încercare.
              </p>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
                Fie că este vorba despre săparea unui cotlovan pentru o casă individuală, demolarea unei structuri vechi cu evacuarea molozului sau amenajarea unei curți complete cu pavaj și asfalt, tratăm fiecare proiect cu aceeași responsabilitate.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-border pt-6">
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-foreground">500+</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">
                    Lucrări executate
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-foreground">Rază 40 km</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">
                    Chișinău & Suburbii
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Advantages Grid */}
      <section className="bg-secondary/40 border-y border-border py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="eyebrow text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
              — Avantajele noastre
            </span>
            <h2 className="mt-3 font-display text-2xl sm:text-4xl font-medium tracking-tight text-foreground">
              De ce aleg clienții să lucreze cu noi
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {coreValues.map((v, i) => {
              const Icon = v.icon;
              return (
                <div
                  key={i}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:border-[var(--accent)]/50 hover:shadow-md"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)] mb-5">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-medium text-foreground">{v.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Equipment & Real Work Photos Strip */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <span className="eyebrow text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
                — Flota & Echipele noastre
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-medium tracking-tight text-foreground">
                Imagini reale de pe șantierele noastre
              </h2>
            </div>
            <Link
              to="/servicii"
              className="text-xs sm:text-sm font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              Vezi toate serviciile <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 grid-cols-2 lg:grid-cols-4">
            <div className="overflow-hidden rounded-2xl aspect-[4/3] border border-border">
              <img
                src="/media/lucrari/lucrare-02.jpg"
                alt="Excavator șantier"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div className="overflow-hidden rounded-2xl aspect-[4/3] border border-border">
              <img
                src="/media/lucrari/lucrare-06.jpg"
                alt="Demolare mecanică"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div className="overflow-hidden rounded-2xl aspect-[4/3] border border-border">
              <img
                src="/media/lucrari/lucrare-07.jpg"
                alt="Montaj conductă canalizare"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div className="overflow-hidden rounded-2xl aspect-[4/3] border border-border">
              <img
                src="/media/lucrari/lucrare-11.jpg"
                alt="Platformă asfaltată"
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="border-t border-border bg-[var(--hero-bg)] text-[var(--hero-fg)] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <span className="eyebrow text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
            Contactează-ne astăzi
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium tracking-tight">
            Ai nevoie de utilaje sau o estimare pentru terenul tău?
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-xs sm:text-base text-[var(--hero-fg-muted)] leading-relaxed">
            Sună-ne sau lasă-ne un mesaj și stabilim o vizită directă pe șantier.
          </p>
          <div className="mt-8 flex flex-wrap justify-center items-center gap-3 sm:gap-4">
            <Link
              to="/#contact"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90 shadow-lg"
            >
              Cere ofertă acum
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
            <Link to="/despre" className="hover:text-foreground">Despre noi</Link>
            <Link to="/#contact" className="hover:text-foreground">Contact</Link>
          </div>
        </div>
      </footer>

      <FloatingCallButton />
    </div>
  );
}
