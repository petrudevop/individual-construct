import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicBlogPost } from "@/lib/blog.functions.server";
import { Clock, ArrowLeft, Tag } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export const Route = createFileRoute("/blog/$slug")({
  component: BlogPost,
});

function BlogPost() {
  const { slug } = Route.useParams();
  const fetchPost = useServerFn(getPublicBlogPost);
  const { data: post, isLoading } = useQuery({
    queryKey: ["blog-post-public", slug],
    queryFn: () => fetchPost({ data: { slug } }),
  });

  if (isLoading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;
  if (!post) return <div className="min-h-screen bg-background flex items-center justify-center"><p className="text-muted-foreground">Articol negăsit.</p></div>;

  const p = post as any;

  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="solid" />
      <div className="pt-16">
        {p.featured_image && (
          <div className="h-[50vh] overflow-hidden">
            <img src={p.featured_image} alt={p.title} className="h-full w-full object-cover" />
          </div>
        )}
      </div>

      <div className="mx-auto max-w-3xl px-6 py-14">
        <Link to="/blog" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Înapoi la blog
        </Link>

        {p.category_name && (
          <p className="eyebrow text-primary mb-4">{p.category_name}</p>
        )}

        <h1 className="font-display text-4xl leading-tight md:text-5xl">{p.title}</h1>

        <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
          {p.published_at && (
            <span>{new Date(p.published_at).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" })}</span>
          )}
          <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{p.reading_time || 1} min</span>
        </div>

        {p.excerpt && (
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground border-l-2 border-primary pl-4">{p.excerpt}</p>
        )}

        {p.content && (
          <div
            className="prose prose-neutral mt-10 max-w-none text-foreground
              prose-headings:font-display prose-headings:tracking-tight
              prose-h2:text-3xl prose-h3:text-2xl
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-strong:text-foreground
              prose-ul:text-muted-foreground prose-li:marker:text-primary"
            dangerouslySetInnerHTML={{ __html: p.content }}
          />
        )}

        {p.tags && (
          <div className="mt-12 flex flex-wrap gap-2">
            {p.tags.split(",").map((tag: string) => (
              <span key={tag} className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                <Tag className="h-3 w-3" />{tag.trim()}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
