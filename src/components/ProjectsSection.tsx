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

export const DEFAULT_PROJECTS: Item[] = [
  {
    id: "p-1",
    title: "Săpătură cotlovan și nivelare teren",
    description: "Pregătire teren pentru construcție cu excavator șenilat în Chișinău.",
    category: "Săpături & Terasament",
    image_path: "/media/lucrari/lucrare-02.jpg",
  },
  {
    id: "p-2",
    title: "Decopertare și profilare teren",
    description: "Lucrări de terasament și evacuare pământ vegetal.",
    category: "Terasament",
    image_path: "/media/lucrari/lucrare-03.jpg",
  },
  {
    id: "p-3",
    title: "Săpături fundație casă individuală",
    description: "Săpătură mecanică pentru fundație continuă și cuzineți.",
    category: "Fundații",
    image_path: "/media/lucrari/lucrare-04.jpg",
  },
  {
    id: "p-4",
    title: "Excavare de adâncime",
    description: "Pregătire subsol și rețele edilitare cu utilaj de mare capacitate.",
    category: "Excavări",
    image_path: "/media/lucrari/lucrare-05.jpg",
  },
  {
    id: "p-5",
    title: "Demolare construcție veche și evacuare",
    description: "Demolare controlată cu picon și încărcare directă în basculantă.",
    category: "Demolări",
    image_path: "/media/lucrari/lucrare-06.jpg",
  },
  {
    id: "p-6",
    title: "Modelare și compactare platformă",
    description: "Stabilizare strat suport și pregătire zonă parcare.",
    category: "Terasament",
    image_path: "/media/lucrari/lucrare-07.jpg",
  },
  {
    id: "p-7",
    title: "Amenajare exterioară și pavaj",
    description: "Montare borduri și așternere strat criblură pentru pavaj.",
    category: "Pavaje & Amenajări",
    image_path: "/media/lucrari/lucrare-08.jpg",
  },
  {
    id: "p-8",
    title: "Platformă curte și drum de acces",
    description: "Amenajare curte rezidențială și compactare mecanică.",
    category: "Amenajări",
    image_path: "/media/lucrari/lucrare-09.jpg",
  },
  {
    id: "p-9",
    title: "Canalizare și tranșee utilități",
    description: "Săpături pentru conducte de apă și canalizare cu miniexcavator.",
    category: "Canalizare",
    image_path: "/media/lucrari/lucrare-10.jpg",
  },
  {
    id: "p-10",
    title: "Finalizare șantier și evacuare moloz",
    description: "Curățare completă a terenului și predare la cotă.",
    category: "Finalizare",
    image_path: "/media/lucrari/lucrare-11.jpg",
  },
];

export function ProjectsSection() {
  const fetchGallery = useServerFn(getPublicGallery);
  const { data: items } = useQuery({
    queryKey: ["public-gallery"],
    queryFn: fetchGallery,
  });

  const displayItems: Item[] = (items && items.length > 0) ? (items as Item[]) : DEFAULT_PROJECTS;

  return (
    <section id="lucrari" className="bg-secondary/40 border-y border-border py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="eyebrow">— Lucrări & Galerie</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-medium tracking-tight sm:text-4xl md:text-5xl">
          Lucrări realizate ·{" "}
          <em className="font-serif italic font-normal text-[var(--accent)]">
            în șantier
          </em>
        </h2>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted-foreground">
          Fotografii reale din portofoliul nostru cu utilaje proprii și echipe specializate pe teren.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayItems.map((it) => (
            <article
              key={it.id}
              className="group overflow-hidden rounded-xl border border-border/80 bg-card transition hover:border-[var(--accent)]/50 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={it.image_path}
                  alt={it.title ?? "Lucrare Individual Construct"}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                {it.category && (
                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md border border-white/10">
                    {it.category}
                  </span>
                )}
              </div>
              {(it.title || it.description) && (
                <div className="p-4 sm:p-5">
                  {it.title && <h3 className="font-display text-lg font-medium leading-snug">{it.title}</h3>}
                  {it.description && (
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-muted-foreground">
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
