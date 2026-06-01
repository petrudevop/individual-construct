import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listPages, deletePage } from "@/lib/pages.functions.server";
import { Plus, Pencil, Trash2, Eye, Globe, EyeOff, Navigation } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/pages")({
  component: PagesListPage,
});

function PagesListPage() {
  const qc = useQueryClient();
  const fetchPages = useServerFn(listPages);
  const doDelete = useServerFn(deletePage);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { data: pages, isLoading } = useQuery({
    queryKey: ["admin-pages"],
    queryFn: fetchPages,
    retry: false,
  });

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Ștergi pagina "${title}"?`)) return;
    setDeleting(id);
    try {
      await doDelete({ data: { id } });
      qc.invalidateQueries({ queryKey: ["admin-pages"] });
    } finally { setDeleting(null); }
  };

  const list = (pages as any[]) ?? [];
  const STATUS = { published: "bg-green-500/15 text-green-600", draft: "bg-muted text-muted-foreground" };
  const TEMPLATE = { default: "Implicit", landing: "Landing", minimal: "Minimal" };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Pagini</h1>
          <p className="mt-1 text-sm text-muted-foreground">{list.length} pagini — accesibile automat după publicare</p>
        </div>
        <Link to="/admin/pages/new"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Pagină nouă
        </Link>
      </div>

      <div className="rounded-xl border border-border bg-card/30 p-4 text-sm text-muted-foreground">
        <Globe className="inline h-4 w-4 mr-1.5 text-primary" />
        Fiecare pagină publicată devine automat accesibilă la <strong>https://individual.mdn.md/<em>slug</em></strong> — fără modificări de cod.
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />)}</div>
      ) : list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <p className="text-muted-foreground mb-4">Nicio pagină creată.</p>
          <Link to="/admin/pages/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> Creează prima pagină
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Pagină</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">URL</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Template</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Status</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Nav</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.map((page: any) => (
                <tr key={page.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{page.title}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="font-mono text-xs text-primary">/{page.slug}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">
                    {TEMPLATE[page.template as keyof typeof TEMPLATE] || page.template}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[page.status as keyof typeof STATUS]}`}>
                      {page.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {page.show_in_nav ? <Navigation className="h-4 w-4 text-primary" /> : <span className="text-muted-foreground text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {page.status === "published" && (
                        <a href={`/${page.slug}`} target="_blank" rel="noreferrer"
                          className="rounded-md p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground">
                          <Eye className="h-4 w-4" />
                        </a>
                      )}
                      <Link to="/admin/pages/$id" params={{ id: page.id }}
                        className="rounded-md p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button onClick={() => handleDelete(page.id, page.title)} disabled={deleting === page.id}
                        className="rounded-md p-1.5 hover:bg-destructive/10 text-muted-foreground hover:text-destructive disabled:opacity-50">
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
