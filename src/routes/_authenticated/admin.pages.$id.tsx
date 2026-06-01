import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, useEffect } from "react";
import { getPage, upsertPage } from "@/lib/pages.functions.server";
import { createImageUploadUrl } from "@/lib/admin-data.functions.server";
import { Save, ArrowLeft, Eye, Upload, Globe, Search, CheckCircle2, XCircle, Navigation } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/pages/$id")({
  component: PageEditor,
});

const INPUT = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary";
const LABEL = "block text-sm font-medium text-foreground mb-1";

function slugify(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

function SeoCheck({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {ok ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" /> : <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />}
      <span className={ok ? "text-foreground" : "text-muted-foreground"}>{label}</span>
    </div>
  );
}

function PageEditor() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const qc = useQueryClient();

  const fetchPage = useServerFn(getPage);
  const doSave = useServerFn(upsertPage);
  const doUpload = useServerFn(createImageUploadUrl);

  const { data: existing } = useQuery({
    queryKey: ["page", id],
    queryFn: () => isNew ? Promise.resolve(null) : fetchPage({ data: { id } }),
    enabled: !isNew,
  });

  const [form, setForm] = useState<Record<string, any>>({
    status: "draft", template: "default", show_in_nav: false, nav_order: 0,
  });
  const [tab, setTab] = useState<"content" | "seo" | "settings">("content");
  const [saving, setSaving] = useState(false);
  const [slugManual, setSlugManual] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (existing) { setForm(existing as any); setSlugManual(true); }
  }, [existing]);

  const get = (k: string) => form[k] ?? "";
  const set = (k: string, v: any) => {
    const next = { ...form, [k]: v };
    if (!slugManual && k === "title") next.slug = slugify(v);
    setForm(next);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const b64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.readAsDataURL(file);
      });
      const { publicUrl } = await doUpload({ data: { filename: file.name, contentType: file.type, base64Data: b64, folder: "content" } });
      set("featured_image", publicUrl);
    } finally { setUploading(false); }
  };

  const handleSave = async (publish = false) => {
    setSaving(true);
    try {
      const data = { ...form, status: publish ? "published" : (get("status") || "draft"), id: isNew ? undefined : id };
      const result = await doSave({ data });
      qc.invalidateQueries({ queryKey: ["admin-pages"] });
      if (isNew && (result as any).id) {
        navigate({ to: "/admin/pages/$id", params: { id: (result as any).id } });
      }
    } finally { setSaving(false); }
  };

  const kw = (get("focus_keyword") || "").toLowerCase();
  const seoTitle = get("seo_title") || "";
  const seoDesc = get("seo_description") || "";
  const content = (get("content") || "").replace(/<[^>]+>/g, "").toLowerCase();
  const wordCount = content.split(/\s+/).filter(Boolean).length;

  return (
    <div className="max-w-5xl space-y-0">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/95 backdrop-blur py-3 mb-6">
        <div className="flex items-center gap-3">
          <Link to="/admin/pages" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Pagini
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-medium">{isNew ? "Pagină nouă" : (get("title") || "Editare")}</span>
        </div>
        <div className="flex items-center gap-2">
          {!isNew && get("status") === "published" && (
            <a href={`/${get("slug")}`} target="_blank" rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent">
              <Eye className="h-3.5 w-3.5" /> Preview
            </a>
          )}
          <button onClick={() => handleSave(false)} disabled={saving}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent disabled:opacity-50">
            <Save className="h-3.5 w-3.5" /> Draft
          </button>
          <button onClick={() => handleSave(true)} disabled={saving}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            {saving ? "Se salvează..." : "Publică"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Main */}
        <div className="space-y-4">
          <input
            className="w-full bg-transparent text-3xl font-bold text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
            placeholder="Titlul paginii..."
            value={get("title")}
            onChange={(e) => set("title", e.target.value)}
          />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            <span>individual.mdn.md/</span>
            <input
              className="border-b border-dashed border-muted-foreground/50 bg-transparent font-mono text-primary focus:outline-none focus:border-primary"
              value={get("slug")}
              onChange={(e) => { setSlugManual(true); set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")); }}
              placeholder="url-pagina"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-1 rounded-lg bg-muted p-1 w-fit">
            {(["content", "seo", "settings"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${tab === t ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {t === "content" ? "✏️ Conținut" : t === "seo" ? "🔍 SEO" : "⚙️ Setări"}
              </button>
            ))}
          </div>

          {tab === "content" && (
            <div className="space-y-4">
              <div>
                <label className={LABEL}>Rezumat / Intro</label>
                <textarea rows={2} className={INPUT} value={get("excerpt")} onChange={(e) => set("excerpt", e.target.value)} placeholder="Scurt rezumat (apare în listing, meta description etc.)" maxLength={500} />
              </div>
              <div>
                <label className={LABEL}>Conținut pagină <span className="text-muted-foreground font-normal">({wordCount} cuvinte)</span></label>
                <textarea
                  rows={20}
                  className={INPUT + " font-mono text-sm leading-relaxed"}
                  value={get("content")}
                  onChange={(e) => set("content", e.target.value)}
                  placeholder={"Scrie conținutul paginii...&#10;Poți folosi HTML: <h2>, <p>, <strong>, <ul>, <a href='...'>, etc."}
                />
              </div>
            </div>
          )}

          {tab === "seo" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-muted/50 p-4 space-y-2">
                <p className="text-sm font-medium mb-3">Verificări SEO</p>
                <SeoCheck ok={!!get("focus_keyword")} label="Focus keyword setat" />
                <SeoCheck ok={kw ? (get("seo_title") || "").toLowerCase().includes(kw) : false} label="Keyword în meta title" />
                <SeoCheck ok={kw ? (get("seo_description") || "").toLowerCase().includes(kw) : false} label="Keyword în meta description" />
                <SeoCheck ok={kw ? content.includes(kw) : false} label="Keyword în conținut" />
                <SeoCheck ok={seoTitle.length >= 30 && seoTitle.length <= 60} label={`Title SEO 30-60 car. (${seoTitle.length})`} />
                <SeoCheck ok={seoDesc.length >= 120 && seoDesc.length <= 155} label={`Meta desc 120-155 car. (${seoDesc.length})`} />
                <SeoCheck ok={wordCount >= 300} label={`Conținut minim 300 cuvinte (${wordCount})`} />
              </div>
              <div>
                <label className={LABEL}>🎯 Focus Keyword</label>
                <input className={INPUT} value={get("focus_keyword")} onChange={(e) => set("focus_keyword", e.target.value)} placeholder="ex: demolări Chișinău" />
              </div>
              <div>
                <label className={LABEL}>Meta Title <span className="text-muted-foreground font-normal">({seoTitle.length}/60)</span></label>
                <input className={INPUT} maxLength={70} value={seoTitle} onChange={(e) => set("seo_title", e.target.value)} placeholder={get("title") || "Titlu SEO"} />
              </div>
              <div>
                <label className={LABEL}>Meta Description <span className="text-muted-foreground font-normal">({seoDesc.length}/155)</span></label>
                <textarea rows={3} className={INPUT} maxLength={165} value={seoDesc} onChange={(e) => set("seo_description", e.target.value)} placeholder="Descriere pentru Google..." />
              </div>
              {/* SERP Preview */}
              <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
                <p className="text-xs text-muted-foreground mb-2 font-medium">PREVIZUALIZARE GOOGLE</p>
                <div className="text-xs text-green-700">https://individual.mdn.md/{get("slug") || "url-pagina"}</div>
                <div className={`text-lg text-blue-700 font-medium leading-tight mt-0.5 ${seoTitle.length > 60 ? "text-red-500" : ""}`}>
                  {seoTitle || get("title") || "Titlul paginii"}
                </div>
                <div className="text-sm text-gray-600 mt-1 line-clamp-2">
                  {seoDesc || get("excerpt") || "Descrierea paginii apare în Google."}
                </div>
              </div>
              <div>
                <label className={LABEL}>OG Title (Social Media)</label>
                <input className={INPUT} value={get("og_title")} onChange={(e) => set("og_title", e.target.value)} placeholder={seoTitle || get("title")} />
              </div>
              <div>
                <label className={LABEL}>OG Image URL</label>
                <input className={INPUT} value={get("og_image")} onChange={(e) => set("og_image", e.target.value)} placeholder={get("featured_image") || "https://..."} />
              </div>
              <div>
                <label className={LABEL}>Canonical URL</label>
                <input className={INPUT} value={get("canonical_url")} onChange={(e) => set("canonical_url", e.target.value)} placeholder={`https://individual.mdn.md/${get("slug") || ""}`} />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="h-4 w-4" checked={!!get("noindex")} onChange={(e) => set("noindex", e.target.checked)} />
                <span className="text-sm">noindex — ascunde din Google</span>
              </label>
            </div>
          )}

          {tab === "settings" && (
            <div className="space-y-4">
              <div>
                <label className={LABEL}>Template pagină</label>
                <select className={INPUT} value={get("template")} onChange={(e) => set("template", e.target.value)}>
                  <option value="default">Implicit (cu header + footer)</option>
                  <option value="landing">Landing page (fără nav)</option>
                  <option value="minimal">Minimal (doar conținut)</option>
                </select>
              </div>
              <div className="rounded-xl border border-border p-4 space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2"><Navigation className="h-4 w-4 text-primary" /> Navigare</h3>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="h-4 w-4" checked={!!get("show_in_nav")} onChange={(e) => set("show_in_nav", e.target.checked)} />
                  <span className="text-sm">Afișează în meniu navigare</span>
                </label>
                {get("show_in_nav") && (
                  <>
                    <div>
                      <label className={LABEL}>Label în meniu</label>
                      <input className={INPUT} value={get("nav_label")} onChange={(e) => set("nav_label", e.target.value)} placeholder={get("title")} />
                    </div>
                    <div>
                      <label className={LABEL}>Ordine în meniu</label>
                      <input type="number" className={INPUT} value={get("nav_order")} onChange={(e) => set("nav_order", parseInt(e.target.value) || 0)} min={0} />
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
            <h3 className="text-sm font-semibold">Publicare</h3>
            <div>
              <label className={LABEL}>Status</label>
              <select className={INPUT} value={get("status")} onChange={(e) => set("status", e.target.value)}>
                <option value="draft">Draft (nevizibil)</option>
                <option value="published">Publicat (live)</option>
              </select>
            </div>
            {get("status") === "published" && (
              <div className="rounded-lg bg-green-500/10 px-3 py-2 text-xs text-green-600 font-medium">
                ✅ Accesibil la /{get("slug") || "url-pagina"}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
            <h3 className="text-sm font-semibold">Imagine principală</h3>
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
        </div>
      </div>
    </div>
  );
}
