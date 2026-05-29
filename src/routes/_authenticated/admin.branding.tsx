import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getBranding, saveBranding } from "@/lib/branding.functions.server";
import { createImageUploadUrl } from "@/lib/admin-data.functions.server";
import { Save, Upload, Palette, Globe, BookOpen, Image } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/branding")({
  component: BrandingPage,
});

const INPUT = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary";
const LABEL = "block text-sm font-medium text-foreground mb-1";
const HINT = "mt-1 text-xs text-muted-foreground";

function BrandingPage() {
  const qc = useQueryClient();
  const fetchBranding = useServerFn(getBranding);
  const doSave = useServerFn(saveBranding);
  const doUpload = useServerFn(createImageUploadUrl);

  const { data: branding, isLoading } = useQuery({
    queryKey: ["branding"],
    queryFn: fetchBranding,
    retry: false,
  });

  const [form, setForm] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [uploading, setUploading] = useState<string | null>(null);

  const b = branding as any ?? {};
  const get = (k: string) => form[k] !== undefined ? form[k] : (b[k] ?? "");
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const handleUpload = async (field: "logo_url" | "favicon_url", file: File) => {
    setUploading(field);
    try {
      const b64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.readAsDataURL(file);
      });
      const { publicUrl } = await doUpload({
        data: { filename: file.name, contentType: file.type, base64Data: b64, folder: "content" },
      });
      set(field, publicUrl);
    } finally { setUploading(null); }
  };

  const handleSave = async () => {
    setSaving(true); setMsg("");
    try {
      await doSave({ data: { site_name: get("site_name"), site_tagline: get("site_tagline") || null, logo_url: get("logo_url") || null, favicon_url: get("favicon_url") || null, blog_enabled: get("blog_enabled"), blog_title: get("blog_title") || "Blog", blog_description: get("blog_description") || null } });
      qc.invalidateQueries({ queryKey: ["branding"] });
      setMsg("✅ Salvat!");
    } catch { setMsg("❌ Eroare."); }
    finally { setSaving(false); }
  };

  if (isLoading) return <div className="h-32 animate-pulse rounded-xl bg-muted" />;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Branding & Setări Site</h1>
        <p className="mt-1 text-sm text-muted-foreground">Identitate vizuală, blog și configurare generală.</p>
      </div>

      {/* Site identity */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground border-b border-border pb-2">
          <Globe className="h-4 w-4 text-primary" /> Identitate Site
        </h2>
        <div>
          <label className={LABEL}>Numele site-ului</label>
          <input className={INPUT} value={get("site_name")} onChange={(e) => set("site_name", e.target.value)} placeholder="Individual Construct" />
          <p className={HINT}>Apare în tab browser și meta tags</p>
        </div>
        <div>
          <label className={LABEL}>Tagline</label>
          <input className={INPUT} value={get("site_tagline")} onChange={(e) => set("site_tagline", e.target.value)} placeholder="Terasament, săpături, demolări în Chișinău" />
        </div>
      </section>

      {/* Logo & Favicon */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground border-b border-border pb-2">
          <Image className="h-4 w-4 text-primary" /> Logo & Favicon
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Logo */}
          <div>
            <label className={LABEL}>Logo</label>
            {get("logo_url") && (
              <img src={get("logo_url")} alt="Logo" className="mb-2 h-12 rounded border border-border object-contain bg-white p-1" />
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-3 text-sm hover:bg-muted/70 transition-colors">
              <Upload className="h-4 w-4 text-muted-foreground" />
              <span>{uploading === "logo_url" ? "Se încarcă..." : "Upload logo (PNG/SVG)"}</span>
              <input type="file" accept="image/*" className="hidden" disabled={!!uploading}
                onChange={(e) => e.target.files?.[0] && handleUpload("logo_url", e.target.files[0])} />
            </label>
            <p className={HINT}>Sau introdu URL direct:</p>
            <input className={INPUT + " mt-1"} value={get("logo_url")} onChange={(e) => set("logo_url", e.target.value)} placeholder="https://... sau /media/..." />
          </div>
          {/* Favicon */}
          <div>
            <label className={LABEL}>Favicon <span className="text-muted-foreground font-normal">(32×32 sau 64×64)</span></label>
            {get("favicon_url") && (
              <img src={get("favicon_url")} alt="Favicon" className="mb-2 h-8 w-8 rounded border border-border object-contain" />
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-3 text-sm hover:bg-muted/70 transition-colors">
              <Upload className="h-4 w-4 text-muted-foreground" />
              <span>{uploading === "favicon_url" ? "Se încarcă..." : "Upload favicon (ICO/PNG)"}</span>
              <input type="file" accept="image/*,.ico" className="hidden" disabled={!!uploading}
                onChange={(e) => e.target.files?.[0] && handleUpload("favicon_url", e.target.files[0])} />
            </label>
            <p className={HINT}>Sau introdu URL direct:</p>
            <input className={INPUT + " mt-1"} value={get("favicon_url")} onChange={(e) => set("favicon_url", e.target.value)} placeholder="https://... sau /favicon.ico" />
          </div>
        </div>
      </section>

      {/* Blog settings */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground border-b border-border pb-2">
          <BookOpen className="h-4 w-4 text-primary" /> Blog
        </h2>
        <label className="flex items-center gap-3 cursor-pointer rounded-xl border border-border bg-card/50 px-4 py-3 hover:bg-accent/30 transition-colors">
          <input type="checkbox" className="h-5 w-5 rounded"
            checked={get("blog_enabled") === true || get("blog_enabled") === 1 || get("blog_enabled") === "1"}
            onChange={(e) => set("blog_enabled", e.target.checked)} />
          <div>
            <div className="font-medium text-foreground">Activează blog-ul</div>
            <div className="text-xs text-muted-foreground">Blog-ul va apărea la /blog și în navigare</div>
          </div>
        </label>
        {(get("blog_enabled") === true || get("blog_enabled") === 1) && (
          <div className="space-y-3 pl-2 border-l-2 border-primary/30">
            <div>
              <label className={LABEL}>Titlu blog</label>
              <input className={INPUT} value={get("blog_title")} onChange={(e) => set("blog_title", e.target.value)} placeholder="Blog" />
            </div>
            <div>
              <label className={LABEL}>Descriere blog</label>
              <textarea rows={2} className={INPUT} value={get("blog_description")} onChange={(e) => set("blog_description", e.target.value)} placeholder="Articole despre construcții, terasamente..." />
            </div>
          </div>
        )}
      </section>

      {msg && (
        <div className={`rounded-lg px-4 py-3 text-sm ${msg.startsWith("✅") ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"}`}>
          {msg}
        </div>
      )}

      <button onClick={handleSave} disabled={saving}
        className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
        <Save className="h-4 w-4" />
        {saving ? "Se salvează..." : "Salvează"}
      </button>
    </div>
  );
}
