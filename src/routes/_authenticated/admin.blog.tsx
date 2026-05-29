import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listBlogPosts, deleteBlogPost } from "@/lib/blog.functions.server";
import { Plus, Pencil, Trash2, Eye, Star, Clock, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/blog")({
  component: BlogListPage,
});

const STATUS_COLORS = {
  published: "bg-green-500/15 text-green-600",
  draft: "bg-muted text-muted-foreground",
  scheduled: "bg-blue-500/15 text-blue-600",
};

const SEO_COLOR = (score: number) =>
  score >= 70 ? "text-green-600" : score >= 40 ? "text-amber-500" : "text-red-500";

function BlogListPage() {
  const qc = useQueryClient();
  const fetchPosts = useServerFn(listBlogPosts);
  const doDelete = useServerFn(deleteBlogPost);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { data: posts, isLoading } = useQuery({
    queryKey: ["blog-posts-admin"],
    queryFn: fetchPosts,
    retry: false,
  });

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Ștergi articolul "${title}"?`)) return;
    setDeleting(id);
    try {
      await doDelete({ data: { id } });
      qc.invalidateQueries({ queryKey: ["blog-posts-admin"] });
    } finally { setDeleting(null); }
  };

  const list = (posts as any[]) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Blog</h1>
          <p className="mt-1 text-sm text-muted-foreground">{list.length} articole</p>
        </div>
        <Link to="/admin/blog/new"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <Plus className="h-4 w-4" /> Articol nou
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />)}
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/30 py-16 text-center">
          <p className="text-muted-foreground">Niciun articol. Creează primul!</p>
          <Link to="/admin/blog/new"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> Articol nou
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Titlu</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Status</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">SEO</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Views</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.map((post: any) => (
                <tr key={post.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {post.is_featured ? <Star className="h-3.5 w-3.5 text-amber-400 shrink-0" /> : null}
                      <div>
                        <div className="font-medium text-foreground line-clamp-1">{post.title}</div>
                        <div className="text-xs text-muted-foreground">/blog/{post.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[post.status as keyof typeof STATUS_COLORS]}`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className={`font-semibold ${SEO_COLOR(post.seo_score || 0)}`}>
                      {post.seo_score || 0}/100
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{post.view_count || 0}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {post.status === "published" && (
                        <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer"
                          className="rounded-md p-1.5 hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                          <Eye className="h-4 w-4" />
                        </a>
                      )}
                      <Link to="/admin/blog/$id" params={{ id: post.id }}
                        className="rounded-md p-1.5 hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button onClick={() => handleDelete(post.id, post.title)} disabled={deleting === post.id}
                        className="rounded-md p-1.5 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
