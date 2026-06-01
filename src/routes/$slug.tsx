import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicPage } from "@/lib/pages.functions.server";
import { FloatingCallButton } from "@/components/FloatingCallButton";

export const Route = createFileRoute("/$slug")({
  component: DynamicPage,
});

function DynamicPage() {
  const { slug } = Route.useParams();
  const fetchPage = useServerFn(getPublicPage);

  const { data: page, isLoading } = useQuery({
    queryKey: ["page-public", slug],
    queryFn: () => fetchPage({ data: { slug } }),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-7xl font-display font-bold text-foreground">404</h1>
          <p className="mt-4 text-muted-foreground">Pagina nu a fost găsită.</p>
          <Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Înapoi acasă
          </Link>
        </div>
      </div>
    );
  }

  const p = page as any;
  const isMinimal = p.template === "minimal";
  const isLanding = p.template === "landing";

  return (
    <div className="min-h-screen bg-background">
      {/* Header simplu pentru pagini default */}
      {!isMinimal && !isLanding && (
        <header className="border-b border-border bg-background/95 backdrop-blur sticky top-0 z-20">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            <Link to="/" className="font-display text-xl font-bold tracking-tight text-foreground">
              Individual<span style={{ color: "var(--accent)" }}>·</span>Construct
            </Link>
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ← Înapoi la site
            </Link>
          </div>
        </header>
      )}

      {/* Hero image */}
      {p.featured_image && (
        <div className="h-64 overflow-hidden md:h-80">
          <img src={p.featured_image} alt={p.title} className="h-full w-full object-cover" />
        </div>
      )}

      {/* Content */}
      <main className={`mx-auto px-6 py-16 ${isMinimal ? "max-w-2xl" : "max-w-4xl"}`}>
        <h1 className="font-display text-4xl font-bold leading-tight md:text-5xl">{p.title}</h1>

        {p.excerpt && (
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground border-l-2 border-primary/50 pl-4">
            {p.excerpt}
          </p>
        )}

        {p.content && (
          <div
            className="prose prose-neutral mt-10 max-w-none
              prose-headings:font-display prose-headings:tracking-tight
              prose-h2:text-3xl prose-h3:text-2xl prose-h4:text-xl
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-a:text-primary hover:prose-a:underline
              prose-strong:text-foreground
              prose-ul:text-muted-foreground prose-li:marker:text-primary
              prose-img:rounded-xl prose-img:shadow-md"
            dangerouslySetInnerHTML={{ __html: p.content }}
          />
        )}
      </main>

      {/* Footer simplu */}
      {!isMinimal && !isLanding && (
        <footer className="border-t border-border bg-background py-8 mt-8">
          <div className="mx-auto max-w-7xl px-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} Individual Construct · Chișinău ·{" "}
            <Link to="/" className="hover:text-foreground transition-colors">individual.mdn.md</Link>
          </div>
        </footer>
      )}

      <FloatingCallButton />
    </div>
  );
}
