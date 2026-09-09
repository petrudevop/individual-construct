import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Play, Sparkles, ChevronRight, Phone, ArrowRight, Video, Filter } from "lucide-react";
import { FloatingCallButton } from "@/components/FloatingCallButton";
import { Navbar, PHONE_E164, PHONE_DISPLAY } from "@/components/Navbar";
import { DEFAULT_STORIES, InstagramStoryViewer, type StoryItem } from "@/components/StoriesCarousel";
import { track } from "@/lib/track";

export const Route = createFileRoute("/media")({
  head: () => ({
    meta: [
      { title: "Media & Video Șantier · Individual Construct Chișinău" },
      {
        name: "description",
        content:
          "Filmări video reale din șantierele Individual Construct: terasament, săpături de cotlovan, demolări mecanizate și amenajări exterioare în Chișinău.",
      },
    ],
  }),
  component: MediaPage,
});

const CATEGORIES = [
  "Toate",
  "Terasament",
  "Lucrări Teren",
  "Fundații",
  "Excavări",
  "Demolări",
  "Pavaje & Amenajări",
  "Șantier",
];

function MediaPage() {
  const [selectedCategory, setSelectedCategory] = useState("Toate");
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);

  const filteredStories =
    selectedCategory === "Toate"
      ? DEFAULT_STORIES
      : DEFAULT_STORIES.filter((s) => s.category.toLowerCase().includes(selectedCategory.toLowerCase()));

  const handleOpenVideo = (indexInFiltered: number) => {
    const originalIndex = DEFAULT_STORIES.findIndex((s) => s.id === filteredStories[indexInFiltered].id);
    setActiveStoryIndex(originalIndex !== -1 ? originalIndex : 0);
    track("media_page_video_open", { story_id: filteredStories[indexInFiltered].id });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar variant="solid" />

      {/* Hero Section */}
      <section className="relative border-b border-border bg-card/60 pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Link to="/" className="hover:text-foreground">Acasă</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Media</span>
          </div>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Reels & Filmări Șantier
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-foreground leading-tight">
              Galeria video din șantierele{" "}
              <span className="font-serif italic font-normal text-[var(--accent)]">
                Individual Construct
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-lg text-muted-foreground leading-relaxed">
              Urmărește utilajele noastre în acțiune: decopertări, săpături de fundație, spargeri cu picon, montaj conducte și așternere pavaj/asfalt în Chișinău.
            </p>
          </div>

          {/* Filter pills */}
          <div className="mt-8 flex flex-wrap gap-2 pt-6 border-t border-border">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  track("media_filter_change", { category: cat });
                }}
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition active:scale-95 ${
                  selectedCategory === cat
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                    : "bg-background border border-border text-foreground/80 hover:bg-muted"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Videos Grid */}
      <section className="py-14 sm:py-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Video className="h-4 w-4 text-[var(--accent)]" />
              <span>{filteredStories.length} clipuri video disponibile</span>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredStories.map((story, index) => (
              <article
                key={story.id}
                onClick={() => handleOpenVideo(index)}
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-xl flex flex-col"
              >
                {/* 9:14 Story Aspect Thumbnail */}
                <div className="relative aspect-[9/13] w-full overflow-hidden bg-neutral-900">
                  <img
                    src={story.thumbnailUrl}
                    alt={story.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />

                  {/* Category Tag */}
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md border border-white/10">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    <span>{story.category}</span>
                  </div>

                  {/* Centered Play Pulse Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-xl transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
                      <Play className="h-6 w-6 fill-current ml-0.5" />
                    </div>
                  </div>

                  {/* Card Bottom Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <span className="text-[10px] uppercase tracking-widest text-white/70 font-semibold">
                      Șantier în lucru
                    </span>
                    <h2 className="mt-1 font-display text-base font-medium leading-snug line-clamp-2">
                      {story.title}
                    </h2>
                    <div className="mt-3 flex items-center justify-between text-xs text-white/90 border-t border-white/15 pt-2">
                      <span className="text-white/70">Deschide video</span>
                      <span className="font-semibold text-[var(--accent)] group-hover:translate-x-0.5 transition-transform">
                        Vizionează →
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Video Story Viewer */}
      {activeStoryIndex !== null && (
        <InstagramStoryViewer
          stories={DEFAULT_STORIES}
          initialIndex={activeStoryIndex}
          onClose={() => setActiveStoryIndex(null)}
        />
      )}

      {/* Bottom Contact CTA Section */}
      <section className="border-t border-border bg-[var(--hero-bg)] text-[var(--hero-fg)] py-16 sm:py-24 overflow-hidden">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <span className="eyebrow text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
            Ai nevoie de echipă cu utilaje?
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium tracking-tight">
            Executăm lucrări de pământ și infrastructură în{" "}
            <span className="font-serif italic font-normal text-[var(--accent)]">Chișinău & suburbii</span>
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-xs sm:text-base text-[var(--hero-fg-muted)] leading-relaxed">
            Contactează-ne pentru măsurători pe teren, estimare de volume și deviz clar fără costuri ascunse.
          </p>
          <div className="mt-8 flex flex-wrap justify-center items-center gap-3 sm:gap-4">
            <Link
              to="/#contact"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-foreground)] transition hover:opacity-90 shadow-lg active:scale-95"
            >
              Cere ofertă pe teren
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`tel:${PHONE_E164}`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--hero-fg)]/35 px-7 py-3.5 text-xs font-semibold uppercase tracking-wider transition hover:bg-[var(--hero-fg)]/10 active:scale-95"
            >
              <Phone className="h-4 w-4" />
              Sună la {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div>
            © {new Date().getFullYear()} Individual Construct · Chișinău · Lucrări de terasament & amenajări.
          </div>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-foreground">Acasă</Link>
            <Link to="/servicii" className="hover:text-foreground">Servicii</Link>
            <Link to="/despre" className="hover:text-foreground">Despre</Link>
            <Link to="/media" className="hover:text-foreground">Media</Link>
            <Link to="/#contact" className="hover:text-foreground">Contact</Link>
          </div>
        </div>
      </footer>

      <FloatingCallButton />
    </div>
  );
}
