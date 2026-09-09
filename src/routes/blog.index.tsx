import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicBlogPosts } from "@/lib/blog.functions.server";
import { Clock, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog — Individual Construct" },
      { name: "description", content: "Articole despre terasament, construcții și amenajări exterioare în Chișinău." },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const fetchPosts = useServerFn(getPublicBlogPosts);
  const { data: posts } = useQuery({ queryKey: ["blog-public"], queryFn: fetchPosts });
  const list = (posts as any[]) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="solid" />
      <div className="mx-auto max-w-7xl px-6 pt-28 pb-20">
        <div className="mb-14">
          <p className="eyebrow">— Blog</p>
          <h1 className="mt-3 text-5xl font-display">Articole & Sfaturi</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Informații utile despre lucrări de teren, construcții și amenajări exterioare.
          </p>
        </div>

        {list.length === 0 ? (
          <p className="text-muted-foreground">Nu există articole publicate.</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {list.map((post: any) => (
              <article key={post.id} className="group flex flex-col rounded-sm border border-border bg-card overflow-hidden hover:border-primary/30 transition-colors">
                {post.featured_image && (
                  <div className="aspect-[16/9] overflow-hidden">
                    <img src={post.featured_image} alt={post.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" loading="lazy" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  {post.category_name && (
                    <span className="eyebrow text-primary mb-3">{post.category_name}</span>
                  )}
                  <h2 className="font-display text-2xl leading-snug">{post.title}</h2>
                  {post.excerpt && (
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground line-clamp-3">{post.excerpt}</p>
                  )}
                  <div className="mt-auto pt-5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {post.reading_time || 1} min citire
                    </div>
                    <Link to="/blog/$slug" params={{ slug: post.slug }}
                      className="flex items-center gap-1.5 text-sm font-medium text-primary hover:gap-2.5 transition-all">
                      Citește <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
