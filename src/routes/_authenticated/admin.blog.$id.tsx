import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, useEffect } from "react";
import {
  getBlogPost, upsertBlogPost, listBlogCategories, calcSeoScore,
} from "@/lib/blog.functions.server";
import { createImageUploadUrl } from "@/lib/admin-data.functions.server";
import {
  Save, ArrowLeft, Eye, Star, Upload, Search, Globe,
  CheckCircle2, AlertCircle, XCircle,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/blog/$id")({
  component: BlogEditorPage,
});

const INPUT = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary";
const LABEL = "block text-sm font-medium text-foreground mb-1";

function slugify(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

function SeoMeter({ score }: { score: number }) {
  const color = score >= 70 ? "#22c55e" : score >= 40 ? "#f59e0b" : "#ef4444";
  const label = score >= 70 ? "Bun" : score >= 40 ? "Mediu" : "Slab";
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-12 w-12">
        <svg viewBox="0 0 36 36" className="rotate-[-90deg]">
          <circle cx="18" cy="18" r="15" fill="none" stroke="#e5e7eb" strokeWidth="3" />
          <circle cx="18" cy="18" r="15" fill="none" stroke={color} strokeWidth="3"
            strokeDasharray={`${score * 0.94} 100`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{ color }}>{score}</div>
      </div>
      <div>
        <div className="text-sm font-semibold" style={{ color }}>{label}</div>
        <div className="text-xs text-muted-foreground">SEO Score</div>
      </div>
    </div>
  );
}

function SeoCheck({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {ok ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
           : <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />}
      <span className={ok ? "text-foreground" : "text-muted-foreground"}>{label}</span>
    </div>
  );
}

function BlogEditorPage() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const qc = useQueryClient();

  const fetchPost = useServerFn(getBlogPost);
  const fetchCats = useServerFn(listBlogCategories);
  const doSave = useServerFn(upsertBlogPost);
  const doUpload = useServerFn(createImageUploadUrl);

  const { data: existingPost } = useQuery({
    queryKey: ["blog-post", id],
    queryFn: () => isNew ? Promise.resolve(null) : fetchPost({ data: { id } }),
    enabled: !isNew,
  });
  const { data: categories } = useQuery({ queryKey: ["blog-cats"], queryFn: fetchCats });

  const [form, setForm] = useState<Record<string, any>>({
    status: "draft", is_featured: false, noindex: false,
  });
  const [tab, setTab] = useState<"content" | "seo" | "og">("content");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [slugManual, setSlugManual] = useState(false);
  const [seoScore, setSeoScore] = useState(0);

  // Load existing post
  useEffect(() => {
    if (existingPost) {
      setForm(existingPost as any);
      setSeoScore((existingPost as any).seo_score || 0);
      setSlugManual(true);
    }
  }, [existingPost]);

  const get = (k: string) => form[k] ?? "";
  const set = (k: string, v: any) => {
    const next = { ...form, [k]: v };
    setForm(next);
    if (!slugManual && k === "title") {
      next.slug = slugify(v);
      setForm(next);
    }
    // Recalc SEO score
    const score = calcSeoScore({
      title: next.title || "", seo_title: next.seo_title,
      seo_description: next.seo_description, content: next.content,
      focus_keyword: next.focus_keyword, slug: next.slug,
    });
    setSeoScore(score);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const b64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.readAsDataURL(file);
      });
      const { publicUrl } = await doUpload({
        data: { filename: file.name, contentType: file.type, base64Data: b64, folder: "gallery" },
      });
      set("featured_image", publicUrl);
    } finally { setUploading(false); }
  };

  const handleSave = async (publish = false) => {
    setSaving(true);
    try {
      const data = {
        ...form,
        status: publish ? "published" : (get("status") || "draft"),
        published_at: publish && !get("published_at") ? new Date().toISOString() : get("published_at") || null,
        seo_score: seoScore,
        id: isNew ? undefined : id,
      };
      const result = await doSave({ data });
      qc.invalidateQueries({ queryKey: ["blog-posts-admin"] });
      if (isNew && (result as any).id) {
        navigate({ to: "/admin/blog/$id", params: { id: (result as any).id } });
      }
    } finally { setSaving(false); }
  };

  const kw = (get("focus_keyword") || "").toLowerCase();
  const title = (get("seo_title") || get("title") || "").toLowerCase();
  const desc = (get("seo_description") || "").toLowerCase();
  const content = (get("content") || "").replace(/<[^>]+>/g, "").toLowerCase();
  const wordCount = content.split(/\s+/).filter(Boolean).length;

  const cats = (categories as any[]) ?? [];

  return (
    <div className="max-w-5xl space-y-0">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/95 backdrop-blur px-0 py-3 mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate({ to: "/admin/blog" })}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Blog
          </button>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-medium">{isNew ? "Articol nou" : (get("title") || "Editare")}</span>
        </div>
        <div className="flex items-center gap-2">
          <SeoMeter score={seoScore} />
          {!isNew && get("status") === "published" && (
            <a href={`/blog/${get("slug")}`} target="_blank" rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent transition-colors">
              <Eye className="h-3.5 w-3.5" /> Preview
            </a>
          )}
          <button onClick={() => handleSave(false)} disabled={saving}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent transition-colors disabled:opacity-50">
            <Save className="h-3.5 w-3.5" /> Draft
          </button>
          <button onClick={() => handleSave(true)} disabled={saving}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            {saving ? "Se salvează..." : "Publică"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main editor */}
        <div className="space-y-4">
          <input
            className="w-full rounded-xl border-0 bg-transparent px-0 text-3xl font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-0"
            placeholder="Titlul articolului..."
            value={get("title")}
            onChange={(e) => set("title", e.target.value)}
          />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>/blog/</span>
            <input
              className="border-b border-dashed border-muted-foreground/50 bg-transparent text-primary focus:outline-none focus:border-primary"
              value={get("slug")}
              onChange={(e) => { setSlugManual(true); set("slug", e.target.value); }}
              placeholder="url-articol"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-1 rounded-lg bg-muted p-1 w-fit">
            {(["content", "seo", "og"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${tab === t ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {t === "content" ? "✏️ Conținut" : t === "seo" ? "🔍 SEO" : "📱 Social"}
              </button>
            ))}
          </div>

          {tab === "content" && (
            <div className="space-y-4">
              <div>
                <label className={LABEL}>Rezumat / Excerpt</label>
                <textarea rows={2} className={INPUT} value={get("excerpt")} onChange={(e) => set("excerpt", e.target.value)} placeholder="Scurt rezumat al articolului (apare în listing)..." maxLength={500} />
                <p className="mt-1 text-xs text-muted-foreground">{(get("excerpt") || "").length}/500</p>
              </div>
              <div>
                <label className={LABEL}>Conținut articol <span className="text-muted-foreground font-normal">({wordCount} cuvinte)</span></label>
                <textarea
                  rows={20}
                  className={INPUT + " font-mono text-sm leading-relaxed"}
                  value={get("content")}
                  onChange={(e) => set("content", e.target.value)}
                  placeholder="Scrie conținutul articolului aici...&#10;&#10;Poți folosi HTML simplu: <h2>, <p>, <strong>, <ul>, <li>, etc."
                />
                <p className="mt-1 text-xs text-muted-foreground">Timp citire estimat: ~{Math.max(1, Math.ceil(wordCount / 200))} min</p>
              </div>
            </div>
          )}

          {tab === "seo" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-muted/50 p-4 space-y-2">
                <p className="text-sm font-medium text-foreground mb-3">Verificări SEO</p>
                <SeoCheck ok={!!get("focus_keyword")} label="Cuvânt cheie setat" />
                <SeoCheck ok={kw ? title.includes(kw) : false} label="Cuvânt cheie în titlu SEO" />
                <SeoCheck ok={kw ? desc.includes(kw) : false} label="Cuvânt cheie în meta description" />
                <SeoCheck ok={kw ? content.includes(kw) : false} label="Cuvânt cheie în conținut" />
                <SeoCheck ok={(get("seo_title") || "").length >= 30 && (get("seo_title") || "").length <= 60} label="Titlu SEO între 30–60 caractere" />
                <SeoCheck ok={(get("seo_description") || "").length >= 120 && (get("seo_description") || "").length <= 155} label="Meta description 120–155 caractere" />
                <SeoCheck ok={wordCount >= 300} label={`Conținut minim 300 cuvinte (${wordCount})`} />
                <SeoCheck ok={!!get("featured_image")} label="Imagine featured setată" />
              </div>
              <div>
                <label className={LABEL}>🎯 Cuvânt cheie principal (Focus Keyword)</label>
                <input className={INPUT} value={get("focus_keyword")} onChange={(e) => set("focus_keyword", e.target.value)} placeholder="ex: terasament Chișinău" />
              </div>
              <div>
                <label className={LABEL}>Meta Title <span className="text-muted-foreground font-normal">({(get("seo_title") || "").length}/60)</span></label>
                <input className={INPUT} maxLength={70} value={get("seo_title")} onChange={(e) => set("seo_title", e.target.value)} placeholder={get("title") || "Titlu SEO..."} />
              </div>
              <div>
                <label className={LABEL}>Meta Description <span className="text-muted-foreground font-normal">({(get("seo_description") || "").length}/155)</span></label>
                <textarea rows={3} className={INPUT} maxLength={165} value={get("seo_description")} onChange={(e) => set("seo_description", e.target.value)} placeholder="Descriere pentru Google..." />
              </div>
              {/* SERP Preview */}
              <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
                <p className="text-xs text-muted-foreground mb-2 font-medium">PREVIZUALIZARE GOOGLE</p>
                <div className="text-xs text-green-700">https://individual.mdn.md/blog/{get("slug") || "url-articol"}</div>
                <div className={`text-lg text-blue-700 font-medium leading-tight mt-0.5 ${(get("seo_title") || "").length > 60 ? "text-red-500" : ""}`}>
                  {get("seo_title") || get("title") || "Titlul articolului"}
                </div>
                <div className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {get("seo_description") || get("excerpt") || "Descrierea articolului apare aici în rezultatele Google."}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="h-4 w-4" checked={!!get("noindex")} onChange={(e) => set("noindex", e.target.checked)} />
                <span className="text-sm">noindex — ascunde din Google</span>
              </label>
            </div>
          )}

          {tab === "og" && (
            <div className="space-y-4">
              <div>
                <label className={LABEL}>OG Title (Facebook, Twitter)</label>
                <input className={INPUT} value={get("og_title")} onChange={(e) => set("og_title", e.target.value)} placeholder={get("seo_title") || get("title")} />
              </div>
              <div>
                <label className={LABEL}>OG Description</label>
                <textarea rows={2} className={INPUT} value={get("og_description")} onChange={(e) => set("og_description", e.target.value)} placeholder={get("seo_description") || get("excerpt")} />
              </div>
              <div>
                <label className={LABEL}>OG Image URL</label>
                <input className={INPUT} value={get("og_image")} onChange={(e) => set("og_image", e.target.value)} placeholder={get("featured_image") || "https://..."} />
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Publish settings */}
          <div className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Publicare</h3>
            <div>
              <label className={LABEL}>Status</label>
              <select className={INPUT} value={get("status")} onChange={(e) => set("status", e.target.value)}>
                <option value="draft">Draft</option>
                <option value="published">Publicat</option>
                <option value="scheduled">Programat</option>
              </select>
            </div>
            {get("status") === "scheduled" && (
              <div>
                <label className={LABEL}>Data publicare</label>
                <input type="datetime-local" className={INPUT} value={get("published_at") ? new Date(get("published_at")).toISOString().slice(0,16) : ""} onChange={(e) => set("published_at", e.target.value)} />
              </div>
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="h-4 w-4" checked={!!get("is_featured")}
                onChange={(e) => set("is_featured", e.target.checked)} />
              <span className="text-sm flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-400" /> Articol featured</span>
            </label>
          </div>

          {/* Featured image */}
          <div className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Imagine principală</h3>
            {get("featured_image") && (
              <img src={get("featured_image")} alt="" className="w-full aspect-video rounded-lg object-cover" />
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 px-3 py-2.5 text-xs hover:bg-muted/70 transition-colors">
              <Upload className="h-3.5 w-3.5 text-muted-foreground" />
              {uploading ? "Se încarcă..." : "Upload imagine"}
              <input type="file" accept="image/*" className="hidden" disabled={uploading}
                onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
            </label>
            <input className={INPUT} value={get("featured_image")} onChange={(e) => set("featured_image", e.target.value)} placeholder="sau URL imagine..." />
          </div>

          {/* Category & Tags */}
          <div className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Categorie & Tags</h3>
            <div>
              <label className={LABEL}>Categorie</label>
              <select className={INPUT} value={get("category_id")} onChange={(e) => set("category_id", e.target.value)}>
                <option value="">— Fără categorie —</option>
                {cats.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL}>Tags <span className="text-muted-foreground font-normal">(separate prin virgulă)</span></label>
              <input className={INPUT} value={get("tags")} onChange={(e) => set("tags", e.target.value)} placeholder="construcție, terasament, Chișinău" />
            </div>
          </div>

          {/* Canonical */}
          <div className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" /> Canonical URL</h3>
            <input className={INPUT} value={get("canonical_url")} onChange={(e) => set("canonical_url", e.target.value)} placeholder={`https://individual.mdn.md/blog/${get("slug") || ""}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
