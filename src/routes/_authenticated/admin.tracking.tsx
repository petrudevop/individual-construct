import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getTrackingSettings, saveTrackingSettings } from "@/lib/tracking.functions.server";
import { Save, Globe, BarChart3, Code2, ChevronDown, ChevronUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/tracking")({
  component: TrackingPage,
});

const INPUT =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary";
const LABEL = "block text-sm font-medium text-foreground mb-1";
const HINT = "mt-1 text-xs text-muted-foreground";

function Section({ title, icon, children, defaultOpen = true }: {
  title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border bg-card/50 overflow-hidden">
      <button type="button" onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-accent/50 transition-colors">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          {icon}{title}
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>
      {open && <div className="px-5 pb-5 space-y-4 border-t border-border pt-4">{children}</div>}
    </div>
  );
}

function TrackingPage() {
  const qc = useQueryClient();
  const fetchTracking = useServerFn(getTrackingSettings);
  const doSave = useServerFn(saveTrackingSettings);

  const { data: tracking, isLoading } = useQuery({
    queryKey: ["tracking-settings"],
    queryFn: fetchTracking,
    retry: false,
  });

  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const trackingData = tracking as any ?? {};
  const get = (key: string) => form[key] ?? trackingData[key] ?? "";
  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    setMsg("");
    try {
      await doSave({
        data: {
          gtm_id: get("gtm_id") || null,
          ga4_id: get("ga4_id") || null,
          fb_pixel_id: get("fb_pixel_id") || null,
          tiktok_pixel_id: get("tiktok_pixel_id") || null,
          custom_head_scripts: get("custom_head_scripts") || null,
          custom_body_scripts: get("custom_body_scripts") || null,
          site_verification_google: get("site_verification_google") || null,
          site_verification_bing: get("site_verification_bing") || null,
        },
      });
      qc.invalidateQueries({ queryKey: ["tracking-settings"] });
      setMsg("✅ Salvat cu succes!");
    } catch {
      setMsg("❌ Eroare la salvare.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <div className="h-32 animate-pulse rounded-xl bg-muted" />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Tracking & Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configurare pixeli de tracking și analytics. SEO avansat → secțiunea <strong>SEO</strong>.
        </p>
      </div>

      <Section title="Analytics & Pixeli" icon={<BarChart3 className="h-4 w-4 text-primary" />}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL}>Google Tag Manager ID</label>
            <input className={INPUT} placeholder="GTM-XXXXXXX" value={get("gtm_id")} onChange={(e) => set("gtm_id", e.target.value)} />
            <p className={HINT}>Recomandat — include GA4, pixeli etc.</p>
          </div>
          <div>
            <label className={LABEL}>Google Analytics 4 ID</label>
            <input className={INPUT} placeholder="G-XXXXXXXXXX" value={get("ga4_id")} onChange={(e) => set("ga4_id", e.target.value)} />
            <p className={HINT}>Direct fără GTM</p>
          </div>
          <div>
            <label className={LABEL}>Facebook Pixel ID</label>
            <input className={INPUT} placeholder="123456789012345" value={get("fb_pixel_id")} onChange={(e) => set("fb_pixel_id", e.target.value)} />
          </div>
          <div>
            <label className={LABEL}>TikTok Pixel ID</label>
            <input className={INPUT} placeholder="XXXXXXXXXXXXXXXXXX" value={get("tiktok_pixel_id")} onChange={(e) => set("tiktok_pixel_id", e.target.value)} />
          </div>
        </div>
      </Section>

      <Section title="Verificare Site" icon={<Globe className="h-4 w-4 text-primary" />} defaultOpen={false}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL}>Google Search Console</label>
            <input className={INPUT} placeholder="google-site-verification=XXX" value={get("site_verification_google")} onChange={(e) => set("site_verification_google", e.target.value)} />
            <p className={HINT}>Conținutul meta tag-ului de verificare</p>
          </div>
          <div>
            <label className={LABEL}>Bing Webmaster</label>
            <input className={INPUT} placeholder="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" value={get("site_verification_bing")} onChange={(e) => set("site_verification_bing", e.target.value)} />
          </div>
        </div>
      </Section>

      <Section title="Scripturi Custom" icon={<Code2 className="h-4 w-4 text-primary" />} defaultOpen={false}>
        <div className="space-y-4">
          <div>
            <label className={LABEL}>Scripturi în &lt;head&gt;</label>
            <textarea rows={5} className={INPUT + " font-mono text-xs"}
              placeholder={"<!-- HotJar, Clarity, etc. -->\n<script>...</script>"}
              value={get("custom_head_scripts")} onChange={(e) => set("custom_head_scripts", e.target.value)} />
            <p className={HINT}>Injectate în &lt;head&gt; pe toate paginile</p>
          </div>
          <div>
            <label className={LABEL}>Scripturi în &lt;body&gt;</label>
            <textarea rows={5} className={INPUT + " font-mono text-xs"}
              placeholder={"<!-- Chat widget, etc. -->\n<script>...</script>"}
              value={get("custom_body_scripts")} onChange={(e) => set("custom_body_scripts", e.target.value)} />
            <p className={HINT}>Injectate la sfârșitul &lt;body&gt;</p>
          </div>
        </div>
      </Section>

      {msg && (
        <div className={`rounded-lg px-4 py-3 text-sm ${msg.startsWith("✅") ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"}`}>
          {msg}
        </div>
      )}

      <button onClick={handleSave} disabled={saving}
        className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
        <Save className="h-4 w-4" />
        {saving ? "Se salvează..." : "Salvează Tracking"}
      </button>
    </div>
  );
}
