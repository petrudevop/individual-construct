import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  getRobotsTxt, saveRobotsTxt,
  getLlmsTxt, saveLlmsTxt,
  listSeoPages, upsertSeoPage,
  getSeoChecklist,
} from "@/lib/seo.functions.server";
import {
  Search, Globe, FileText, Bot, CheckCircle2, XCircle,
  Save, Eye, ChevronDown, ChevronUp, AlertCircle,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/seo")({
  component: SeoPage,
});

const INPUT = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary";
const LABEL = "block text-sm font-medium text-foreground mb-1";

function Section({
  title, icon, children, badge, defaultOpen = true,
}: {
  title: string; icon: React.ReactNode; children: React.ReactNode;
  badge?: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border bg-card/50 overflow-hidden">
      <button type="button" onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-4 hover:bg-accent/40 transition-colors">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          {icon}{title}{badge}
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>
      {open && <div className="border-t border-border px-5 pb-5 pt-4 space-y-4">{children}</div>}
    </div>
  );
}

/* ─── SERP Preview ─────────────────────────────────────────── */
function SerpPreview({ title, description, url }: { title: string; description: string; url: string }) {
  const tLen = title.length;
  const dLen = description.length;
  return (
    <div className="rounded-lg border border-border bg-white p-4 font-sans text-sm shadow-sm">
      <div className="text-xs text-green-700 mb-0.5">{url || "https://individual.mdn.md/"}</div>
      <div className={`text-lg text-blue-700 font-medium leading-tight ${tLen > 60 ? "text-red-500" : ""}`}>
        {title || "Titlul paginii apare aici"}
      </div>
      <div className={`mt-1 text-gray-600 leading-snug line-clamp-2 ${dLen > 155 ? "text-red-500" : ""}`}>
        {description || "Descrierea paginii apare aici în rezultatele Google."}
      </div>
      <div className="mt-2 flex gap-3 text-xs">
        <span className={tLen > 60 ? "text-red-500 font-medium" : "text-green-600"}>
          Title: {tLen}/60 {tLen > 60 ? "⚠ prea lung" : "✓"}
        </span>
        <span className={dLen > 155 ? "text-red-500 font-medium" : "text-green-600"}>
          Desc: {dLen}/155 {dLen > 155 ? "⚠ prea lung" : "✓"}
        </span>
      </div>
    </div>
  );
}

/* ─── Social Preview ─────────────────────────────────────────── */
function SocialPreview({ title, description, image, siteName }: {
  title: string; description: string; image: string; siteName: string;
}) {
  return (
    <div className="rounded-lg border border-border overflow-hidden shadow-sm max-w-sm">
      {image ? (
        <img src={image} alt="" className="w-full aspect-[1200/630] object-cover bg-muted" />
      ) : (
        <div className="w-full aspect-[1200/630] bg-muted flex items-center justify-center text-muted-foreground text-xs">
          OG Image 1200×630
        </div>
      )}
      <div className="bg-gray-100 px-3 py-2 border-t border-border">
        <div className="text-xs text-gray-500 uppercase tracking-wide">{siteName || "individual.mdn.md"}</div>
        <div className="font-semibold text-sm text-gray-900 line-clamp-1">{title || "Titlu pagină"}</div>
        <div className="text-xs text-gray-600 line-clamp-2">{description || "Descriere"}</div>
      </div>
    </div>
  );
}

/* ─── Page SEO Form ─────────────────────────────────────────── */
function PageSeoForm({
  pageKey, label, seoPages, onSave, saving,
}: {
  pageKey: string; label: string;
  seoPages: any[]; onSave: (key: string, data: any) => void; saving: string | null;
}) {
  const existing = seoPages.find((p) => p.page_key === pageKey) ?? {};
  const [form, setForm] = useState<Record<string, any>>({});
  const [activeTab, setActiveTab] = useState<"seo" | "og" | "schema">("seo");
  const get = (k: string) => form[k] ?? existing[k] ?? "";
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Section
      title={label}
      icon={<Search className="h-4 w-4 text-muted-foreground" />}
      defaultOpen={false}
    >
      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-muted p-1 w-fit">
        {(["seo", "og", "schema"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setActiveTab(t)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${activeTab === t ? "bg-background shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {t === "seo" ? "Google SEO" : t === "og" ? "Social Media" : "Schema.org"}
          </button>
        ))}
      </div>

      {activeTab === "seo" && (
        <div className="space-y-4">
          <div>
            <label className={LABEL}>Meta Title <span className="text-muted-foreground font-normal">(max 60 car.)</span></label>
            <input className={INPUT} maxLength={70} value={get("seo_title")} onChange={(e) => set("seo_title", e.target.value)} placeholder={`Individual Construct — ${label}`} />
          </div>
          <div>
            <label className={LABEL}>Meta Description <span className="text-muted-foreground font-normal">(max 155 car.)</span></label>
            <textarea rows={3} className={INPUT} maxLength={165} value={get("seo_description")} onChange={(e) => set("seo_description", e.target.value)} placeholder="Descriere pentru Google..." />
          </div>
          <div>
            <label className={LABEL}>Canonical URL</label>
            <input className={INPUT} value={get("canonical_url")} onChange={(e) => set("canonical_url", e.target.value)} placeholder="https://individual.mdn.md/..." />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="h-4 w-4"
              checked={get("noindex") === true || get("noindex") === 1 || get("noindex") === "1"}
              onChange={(e) => set("noindex", e.target.checked)} />
            <span className="text-sm text-foreground">noindex — ascunde din Google</span>
          </label>
          <div className="mt-4">
            <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">Previzualizare Google</p>
            <SerpPreview title={get("seo_title")} description={get("seo_description")} url={get("canonical_url")} />
          </div>
        </div>
      )}

      {activeTab === "og" && (
        <div className="space-y-4">
          <div>
            <label className={LABEL}>OG Title <span className="text-muted-foreground font-normal">(Facebook, Twitter)</span></label>
            <input className={INPUT} value={get("og_title")} onChange={(e) => set("og_title", e.target.value)} placeholder={get("seo_title") || "Titlu pentru social media"} />
          </div>
          <div>
            <label className={LABEL}>OG Description</label>
            <textarea rows={2} className={INPUT} value={get("og_description")} onChange={(e) => set("og_description", e.target.value)} placeholder="Descriere pentru social media..." />
          </div>
          <div>
            <label className={LABEL}>OG Image URL <span className="text-muted-foreground font-normal">(1200×630 px recomandat)</span></label>
            <input className={INPUT} value={get("og_image")} onChange={(e) => set("og_image", e.target.value)} placeholder="https://individual.mdn.md/media/og-image.jpg" />
          </div>
          <div className="mt-4">
            <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">Previzualizare Social</p>
            <SocialPreview title={get("og_title") || get("seo_title")} description={get("og_description") || get("seo_description")} image={get("og_image")} siteName="individual.mdn.md" />
          </div>
        </div>
      )}

      {activeTab === "schema" && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            JSON-LD pentru date structurate — apare în rezultatele Google (rich snippets).
            Testează pe <a href="https://search.google.com/test/rich-results" target="_blank" rel="noreferrer" className="text-primary underline">Rich Results Test</a>.
          </p>
          <textarea
            rows={10}
            className={INPUT + " font-mono text-xs"}
            value={get("schema_json")}
            onChange={(e) => set("schema_json", e.target.value)}
            placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "LocalBusiness",\n  "name": "Individual Construct"\n}`}
          />
        </div>
      )}

      <button
        onClick={() => onSave(pageKey, { ...existing, ...form })}
        disabled={saving === pageKey}
        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        <Save className="h-3.5 w-3.5" />
        {saving === pageKey ? "Se salvează..." : `Salvează ${label}`}
      </button>
    </Section>
  );
}

/* ─── Main SEO Page ─────────────────────────────────────────── */
function SeoPage() {
  const qc = useQueryClient();
  const fetchRobots = useServerFn(getRobotsTxt);
  const doSaveRobots = useServerFn(saveRobotsTxt);
  const fetchLlms = useServerFn(getLlmsTxt);
  const doSaveLlms = useServerFn(saveLlmsTxt);
  const fetchPages = useServerFn(listSeoPages);
  const doUpsert = useServerFn(upsertSeoPage);
  const fetchChecklist = useServerFn(getSeoChecklist);

  const { data: robotsData } = useQuery({ queryKey: ["robots-txt"], queryFn: fetchRobots, retry: false });
  const { data: llmsData } = useQuery({ queryKey: ["llms-txt"], queryFn: fetchLlms, retry: false });
  const { data: seoPages } = useQuery({ queryKey: ["seo-pages-list"], queryFn: fetchPages, retry: false });
  const { data: checklist } = useQuery({ queryKey: ["seo-checklist"], queryFn: fetchChecklist, retry: false });

  const [robots, setRobots] = useState("");
  const [llms, setLlms] = useState("");
  const [savingRobots, setSavingRobots] = useState(false);
  const [savingLlms, setSavingLlms] = useState(false);
  const [savingPage, setSavingPage] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});

  const getRobots = () => robots || (robotsData as any)?.content || "";
  const getLlms = () => llms || (llmsData as any)?.content || "";

  const handleSaveRobots = async () => {
    setSavingRobots(true);
    try { await doSaveRobots({ data: { content: getRobots() } }); qc.invalidateQueries({ queryKey: ["robots-txt"] }); setMsg((m) => ({ ...m, robots: "✅ Salvat!" })); }
    catch { setMsg((m) => ({ ...m, robots: "❌ Eroare" })); }
    finally { setSavingRobots(false); }
  };

  const handleSaveLlms = async () => {
    setSavingLlms(true);
    try { await doSaveLlms({ data: { content: getLlms() } }); qc.invalidateQueries({ queryKey: ["llms-txt"] }); setMsg((m) => ({ ...m, llms: "✅ Salvat!" })); }
    catch { setMsg((m) => ({ ...m, llms: "❌ Eroare" })); }
    finally { setSavingLlms(false); }
  };

  const handleSavePage = async (key: string, data: any) => {
    setSavingPage(key);
    try {
      await doUpsert({ data: { page_key: key, seo_title: data.seo_title || null, seo_description: data.seo_description || null, og_title: data.og_title || null, og_description: data.og_description || null, og_image: data.og_image || null, canonical_url: data.canonical_url || null, schema_json: data.schema_json || null, noindex: !!data.noindex } });
      qc.invalidateQueries({ queryKey: ["seo-pages-list"] });
    } finally { setSavingPage(null); }
  };

  const check = checklist as any;
  const pages = (seoPages as any[]) ?? [];

  const SEO_PAGES = [
    { key: "homepage", label: "Homepage (/)" },
    { key: "services", label: "Servicii" },
    { key: "locations", label: "Zone" },
    { key: "gallery", label: "Galerie" },
    { key: "contact", label: "Contact" },
  ];

  const CheckItem = ({ ok, label, hint }: { ok?: boolean; label: string; hint?: string }) => (
    <div className="flex items-start gap-3 py-2 border-b border-border last:border-0">
      {ok ? <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" /> : <XCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />}
      <div>
        <div className="text-sm font-medium text-foreground">{label}</div>
        {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">SEO Avansat</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gestionează toate aspectele SEO — meta tags, robots, sitemap, LLM.txt, date structurate.
        </p>
      </div>

      {/* ─── Checklist ─── */}
      <Section title="Checklist SEO" icon={<CheckCircle2 className="h-4 w-4 text-primary" />}
        badge={<span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
          {[check?.robots_txt, check?.llms_txt, check?.favicon, true, true].filter(Boolean).length}/5
        </span>}>
        <CheckItem ok={check?.robots_txt} label="robots.txt" hint="Instrucțiuni pentru crawlere" />
        <CheckItem ok={check?.llms_txt} label="llms.txt" hint="Fișier pentru AI crawlers (ChatGPT, Perplexity)" />
        <CheckItem ok={check?.favicon} label="favicon.ico" hint="Icoana site-ului în browser" />
        <CheckItem ok={true} label="Sitemap XML activ" hint="Disponibil la /sitemap.xml" />
        <CheckItem ok={true} label="SSL / HTTPS" hint="Certificat activ" />
        <div className="mt-3 flex gap-2 flex-wrap">
          <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors">
            <Globe className="h-3.5 w-3.5" /> Google Search Console
          </a>
          <a href={`https://search.google.com/test/rich-results`} target="_blank" rel="noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors">
            <Search className="h-3.5 w-3.5" /> Rich Results Test
          </a>
          <a href="/sitemap.xml" target="_blank" rel="noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors">
            <FileText className="h-3.5 w-3.5" /> Vizualizează sitemap.xml
          </a>
        </div>
      </Section>

      {/* ─── Per-page SEO ─── */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-foreground flex items-center gap-2">
          <Search className="h-4 w-4 text-primary" /> SEO per pagină
        </h2>
        <div className="space-y-3">
          {SEO_PAGES.map(({ key, label }) => (
            <PageSeoForm key={key} pageKey={key} label={label} seoPages={pages} onSave={handleSavePage} saving={savingPage} />
          ))}
        </div>
      </div>

      {/* ─── robots.txt ─── */}
      <Section title="robots.txt" icon={<Globe className="h-4 w-4 text-primary" />} defaultOpen={false}>
        <p className="text-xs text-muted-foreground">
          Controlează ce pagini pot fi indexate de crawlere. Fișier disponibil la <a href="/robots.txt" target="_blank" className="text-primary underline">/robots.txt</a>
        </p>
        <textarea
          rows={10}
          className={INPUT + " font-mono text-xs"}
          value={getRobots()}
          onChange={(e) => setRobots(e.target.value)}
        />
        {msg.robots && <p className="text-sm">{msg.robots}</p>}
        <button onClick={handleSaveRobots} disabled={savingRobots}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Save className="h-3.5 w-3.5" />{savingRobots ? "Se salvează..." : "Salvează robots.txt"}
        </button>
      </Section>

      {/* ─── LLM.txt ─── */}
      <Section title="llms.txt (AI Crawlers)" icon={<Bot className="h-4 w-4 text-primary" />} defaultOpen={false}
        badge={<span className="ml-2 rounded-full bg-blue-500/10 px-2 py-0.5 text-xs text-blue-600">Nou</span>}>
        <div className="rounded-lg bg-blue-500/5 border border-blue-500/20 px-4 py-3 text-sm text-blue-700">
          <strong>Ce este llms.txt?</strong> — Un standard nou care ajută ChatGPT, Perplexity, Claude și alți AI să înțeleagă site-ul tău. Indexare mai bună în AI search.
          <a href="https://llmstxt.org" target="_blank" rel="noreferrer" className="ml-1 underline">llmstxt.org →</a>
        </div>
        <textarea
          rows={12}
          className={INPUT + " font-mono text-xs"}
          value={getLlms()}
          onChange={(e) => setLlms(e.target.value)}
          placeholder={"# Individual Construct\n\n> Descriere scurtă a companiei.\n\n## Servicii\n\n- Terasament\n- Săpături\n\n## Contact\n\n- Telefon: +373..."}
        />
        {msg.llms && <p className="text-sm">{msg.llms}</p>}
        <button onClick={handleSaveLlms} disabled={savingLlms}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Save className="h-3.5 w-3.5" />{savingLlms ? "Se salvează..." : "Salvează llms.txt"}
        </button>
      </Section>

      {/* ─── Sitemap info ─── */}
      <Section title="Sitemap XML" icon={<FileText className="h-4 w-4 text-primary" />} defaultOpen={false}>
        <p className="text-sm text-muted-foreground">
          Sitemap-ul este generat automat la <strong>/sitemap.xml</strong>. Include toate paginile publice.
        </p>
        <div className="rounded-lg bg-muted p-3 font-mono text-xs text-muted-foreground">
          https://individual.mdn.md/sitemap.xml
        </div>
        <div className="flex gap-2 flex-wrap">
          <a href="/sitemap.xml" target="_blank" rel="noreferrer"
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-accent">
            <Eye className="h-4 w-4" /> Vizualizează
          </a>
          <a href={`https://www.google.com/ping?sitemap=https://individual.mdn.md/sitemap.xml`}
            target="_blank" rel="noreferrer"
            className="flex items-center gap-2 rounded-lg bg-[#4285f4] text-white px-4 py-2 text-sm hover:bg-[#4285f4]/90">
            <Globe className="h-4 w-4" /> Trimite la Google
          </a>
          <a href={`https://www.bing.com/ping?sitemap=https://individual.mdn.md/sitemap.xml`}
            target="_blank" rel="noreferrer"
            className="flex items-center gap-2 rounded-lg bg-[#008272] text-white px-4 py-2 text-sm hover:bg-[#008272]/90">
            <Globe className="h-4 w-4" /> Trimite la Bing
          </a>
        </div>
      </Section>
    </div>
  );
}
