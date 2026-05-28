import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicGallery } from "@/lib/gallery.functions.server";

type Item = {
  id: string;
  title: string | null;
  description: string | null;
  category: string | null;
  image_path: string;
};

export function ProjectsSection() {
  const fetchGallery = useServerFn(getPublicGallery);
  const { data: items } = useQuery({
    queryKey: ["public-gallery"],
    queryFn: fetchGallery,
  });

  if (!items || items.length === 0) return null;

  return (
    <section id="proiecte" className="bg-secondary/40 border-y border-border py-28">
      <div className="mx-auto max-w-7xl px-6">
        <p className="eyebrow">— Proiecte</p>
        <h2 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">
          Lucrări{" "}
          <em className="italic" style={{ color: "var(--accent)" }}>
            recente
          </em>
          .
        </h2>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(items as Item[]).map((it) => (
            <article
              key={it.id}
              className="group overflow-hidden rounded-sm border border-border bg-card"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={it.image_path}
                  alt={it.title ?? "Proiect Individual Construct"}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
                {it.category && (
                  <span className="absolute left-3 top-3 rounded-full bg-background/85 px-2 py-1 text-[10px] uppercase tracking-wide text-foreground backdrop-blur">
                    {it.category}
                  </span>
                )}
              </div>
              {(it.title || it.description) && (
                <div className="p-5">
                  {it.title && <h3 className="font-display text-xl">{it.title}</h3>}
                  {it.description && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {it.description}
                    </p>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
