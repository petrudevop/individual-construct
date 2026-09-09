import { useState, useRef, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Play, Volume2, VolumeX, X, ChevronLeft, ChevronRight, Sparkles, ArrowRight } from "lucide-react";
import { track } from "@/lib/track";

export type StoryItem = {
  id: string;
  title: string;
  category: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration?: number;
};

export const DEFAULT_STORIES: StoryItem[] = [
  {
    id: "story-1",
    title: "Săpături & Terasament cu Excavator",
    category: "Terasament",
    videoUrl: "/media/stories/story-01.mp4",
    thumbnailUrl: "/media/lucrari/lucrare-01.jpg",
  },
  {
    id: "story-2",
    title: "Pregătire Teren & Nivelare",
    category: "Lucrări Teren",
    videoUrl: "/media/stories/story-02.mp4",
    thumbnailUrl: "/media/lucrari/lucrare-02.jpg",
  },
  {
    id: "story-3",
    title: "Săpături Fundații & Cotlovane",
    category: "Fundații",
    videoUrl: "/media/stories/story-03.mp4",
    thumbnailUrl: "/media/lucrari/lucrare-03.jpg",
  },
  {
    id: "story-4",
    title: "Excavare de Volum în Șantier",
    category: "Excavări",
    videoUrl: "/media/stories/story-04.mp4",
    thumbnailUrl: "/media/lucrari/lucrare-04.jpg",
  },
  {
    id: "story-5",
    title: "Demolări & Curățare Teren",
    category: "Demolări",
    videoUrl: "/media/stories/story-05.mp4",
    thumbnailUrl: "/media/lucrari/lucrare-06.jpg",
  },
  {
    id: "story-6",
    title: "Amenajări Exterioare & Pavaj",
    category: "Pavaje & Amenajări",
    videoUrl: "/media/stories/story-06.mp4",
    thumbnailUrl: "/media/lucrari/lucrare-08.jpg",
  },
  {
    id: "story-7",
    title: "Finalizare Lucrare cu Utilaje Proprii",
    category: "Șantier",
    videoUrl: "/media/stories/story-07.mp4",
    thumbnailUrl: "/media/lucrari/lucrare-09.jpg",
  },
];

export function StoriesCarousel({ stories = DEFAULT_STORIES }: { stories?: StoryItem[] }) {
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const offset = direction === "left" ? -320 : 320;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  const openStory = (index: number) => {
    setActiveStoryIndex(index);
    track("story_open", { story_id: stories[index].id, title: stories[index].title });
  };

  return (
    <section id="media" className="relative border-b border-border bg-card/60 py-16 sm:py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                <Sparkles className="h-3.5 w-3.5" />
                Media & Reels
              </span>
            </div>
            <h2 className="mt-3 font-display text-2xl sm:text-4xl lg:text-5xl text-foreground">
              Filmări din șantier ·{" "}
              <span className="font-serif italic font-normal text-[var(--accent)]">
                în acțiune
              </span>
            </h2>
            <p className="mt-2 max-w-2xl text-xs sm:text-base text-muted-foreground">
              Vezi utilajele noastre și procesul de lucru în timp real. Apasă pe oricare clip pentru experiența video completă.
            </p>
          </div>

          {/* Navigation and View All Link */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/media"
              className="text-xs sm:text-sm font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1 mr-2"
            >
              Vezi pagina Media <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => scroll("left")}
                aria-label="Anterior"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80 text-foreground transition hover:border-foreground/40 hover:bg-background active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => scroll("right")}
                aria-label="Următor"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80 text-foreground transition hover:border-foreground/40 hover:bg-background active:scale-95"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Container (Instagram Ads style cards) */}
        <div
          ref={scrollContainerRef}
          className="mt-8 flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-2 no-scrollbar scroll-smooth snap-x snap-mandatory"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {stories.map((story, index) => (
            <div
              key={story.id}
              onClick={() => openStory(index)}
              className="group relative flex-shrink-0 cursor-pointer snap-start overflow-hidden rounded-2xl border border-border/80 bg-background transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-xl w-[250px] sm:w-[280px]"
            >
              {/* Aspect Ratio 9:14 vertical story preview */}
              <div className="relative aspect-[9/14] w-full overflow-hidden bg-muted">
                <img
                  src={story.thumbnailUrl}
                  alt={story.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />

                {/* Subtle dark gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20" />

                {/* Story Badge */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md border border-white/10">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  <span>{story.category}</span>
                </div>

                {/* Play Button Indicator in center */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Bottom Story Info */}
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Video șantier</p>
                  <h3 className="mt-1 font-display text-sm sm:text-base font-medium leading-snug line-clamp-2">
                    {story.title}
                  </h3>
                  <div className="mt-3 flex items-center justify-between text-xs text-white/80 border-t border-white/15 pt-2">
                    <span>Vezi video</span>
                    <span className="font-semibold text-[var(--accent)]">Urmărește →</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instagram-style Fullscreen Story Modal */}
      {activeStoryIndex !== null && (
        <InstagramStoryViewer
          stories={stories}
          initialIndex={activeStoryIndex}
          onClose={() => setActiveStoryIndex(null)}
        />
      )}
    </section>
  );
}

import { createPortal } from "react-dom";

export function InstagramStoryViewer({
  stories,
  initialIndex,
  onClose,
}: {
  stories: StoryItem[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentStory = stories[currentIndex];

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goToNext();
      if (e.key === "ArrowLeft") goToPrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex]);

  const goToNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const goToPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setProgress(0);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.duration) {
      const current = videoRef.current.currentTime;
      const duration = videoRef.current.duration;
      setProgress((current / duration) * 100);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 backdrop-blur-md" style={{ height: "100dvh", width: "100vw" }}>
      {/* Background click to close on desktop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Close button top right */}
      <button
        onClick={onClose}
        aria-label="Închide Story"
        className="absolute top-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30 backdrop-blur-md active:scale-95"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Desktop Navigation Arrows */}
      {currentIndex > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            goToPrev();
          }}
          aria-label="Video anterior"
          className="hidden md:flex absolute left-8 z-50 h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 transition backdrop-blur-md"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {currentIndex < stories.length - 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            goToNext();
          }}
          aria-label="Video următor"
          className="hidden md:flex absolute right-8 z-50 h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 transition backdrop-blur-md"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      {/* Main Story Card */}
      <div
        className="relative z-10 flex h-full w-full max-w-[420px] max-h-[88vh] sm:max-h-[780px] flex-col overflow-hidden rounded-none sm:rounded-3xl bg-black shadow-2xl border border-white/10"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={() => {
          setIsPaused(true);
          videoRef.current?.pause();
        }}
        onMouseUp={() => {
          setIsPaused(false);
          videoRef.current?.play();
        }}
        onTouchStart={() => {
          setIsPaused(true);
          videoRef.current?.pause();
        }}
        onTouchEnd={() => {
          setIsPaused(false);
          videoRef.current?.play();
        }}
      >
        {/* Top Progress Bars */}
        <div className="absolute top-3 inset-x-3 z-30 flex gap-1.5">
          {stories.map((s, idx) => {
            let barWidth = "0%";
            if (idx < currentIndex) barWidth = "100%";
            else if (idx === currentIndex) barWidth = `${progress}%`;

            return (
              <div
                key={s.id}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/30 backdrop-blur-sm"
              >
                <div
                  className="h-full bg-white transition-all duration-100 ease-linear"
                  style={{ width: barWidth }}
                />
              </div>
            );
          })}
        </div>

        {/* Story Header (Avatar, Title, Sound control) */}
        <div className="absolute top-7 inset-x-3 z-30 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] font-display text-sm font-bold text-white ring-2 ring-white/50">
              IC
            </div>
            <div>
              <p className="text-xs font-semibold leading-none drop-shadow">Individual Construct</p>
              <span className="text-[10px] text-white/80 drop-shadow">{currentStory.category}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted((m) => !m);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md"
              aria-label={isMuted ? "Activează sunetul" : "Oprește sunetul"}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Video Element */}
        <div className="relative h-full w-full bg-neutral-900">
          <video
            ref={videoRef}
            key={currentStory.videoUrl}
            src={currentStory.videoUrl}
            autoPlay
            playsInline
            muted={isMuted}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            className="h-full w-full object-cover"
          />

          {/* Touch navigation zones */}
          <div
            className="absolute inset-y-0 left-0 w-1/3 z-20 cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              goToPrev();
            }}
          />
          <div
            className="absolute inset-y-0 right-0 w-2/3 z-20 cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              goToNext();
            }}
          />
        </div>

        {/* Bottom Story Footer with CTA */}
        <div className="absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-black via-black/70 to-transparent p-5 text-white">
          <h4 className="font-display text-sm sm:text-base font-medium leading-snug">{currentStory.title}</h4>
          <div className="mt-3 flex items-center gap-3">
            <a
              href="/#contact"
              onClick={() => {
                onClose();
                track("story_cta_click", { story_id: currentStory.id });
              }}
              className="flex-1 rounded-full bg-[var(--accent)] py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-white shadow-lg transition hover:opacity-90 active:scale-98"
            >
              Solicită ofertă pentru lucrare
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
