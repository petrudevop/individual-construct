import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getContactSettings, saveContactSettings } from "@/lib/activity.server";
import { Save, Phone, Mail, MapPin, Clock, Share2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/contact")({
  component: ContactSettingsPage,
});

const INPUT = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary";
const LABEL = "block text-sm font-medium text-foreground mb-1";
const HINT = "mt-1 text-xs text-muted-foreground";

function ContactSettingsPage() {
  const qc = useQueryClient();
  const fetchContact = useServerFn(getContactSettings);
  const doSave = useServerFn(saveContactSettings);

  const { data: contact, isLoading } = useQuery({
    queryKey: ["contact-settings"],
    queryFn: fetchContact,
    retry: false,
  });

  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const c = contact as any ?? {};
  const get = (k: string) => form[k] !== undefined ? form[k] : (c[k] ?? "");
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true); setMsg("");
    try {
      await doSave({ data: {
        phone_primary: get("phone_primary") || undefined,
        phone_secondary: get("phone_secondary") || null,
        email: get("email") || undefined,
        address: get("address") || undefined,
        working_hours: get("working_hours") || undefined,
        whatsapp_number: get("whatsapp_number") || null,
        facebook_url: get("facebook_url") || null,
        instagram_url: get("instagram_url") || null,
        tiktok_url: get("tiktok_url") || null,
        google_maps_url: get("google_maps_url") || null,
        maps_embed_url: get("maps_embed_url") || null,
      }});
      qc.invalidateQueries({ queryKey: ["contact-settings"] });
      setMsg("✅ Salvat!");
    } catch { setMsg("❌ Eroare."); }
    finally { setSaving(false); }
  };

  if (isLoading) return <div className="h-32 animate-pulse rounded-xl bg-muted" />;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Date Contact</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Aceste date apar pe site în footer, header și secțiunea de contact. Se salvează în baza de date.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold border-b border-border pb-2">
          <Phone className="h-4 w-4 text-primary" /> Telefon
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL}>Telefon principal</label>
            <input className={INPUT} value={get("phone_primary")} onChange={(e) => set("phone_primary", e.target.value)} placeholder="+373 79 010 026" />
          </div>
          <div>
            <label className={LABEL}>Telefon secundar</label>
            <input className={INPUT} value={get("phone_secondary")} onChange={(e) => set("phone_secondary", e.target.value)} placeholder="+373..." />
          </div>
          <div>
            <label className={LABEL}>WhatsApp</label>
            <input className={INPUT} value={get("whatsapp_number")} onChange={(e) => set("whatsapp_number", e.target.value)} placeholder="+37379010026" />
            <p className={HINT}>Format internațional fără spații</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold border-b border-border pb-2">
          <Mail className="h-4 w-4 text-primary" /> Email & Adresă
        </h2>
        <div>
          <label className={LABEL}>Email</label>
          <input className={INPUT} type="email" value={get("email")} onChange={(e) => set("email", e.target.value)} placeholder="office@individualconstruct.md" />
        </div>
        <div>
          <label className={LABEL}>Adresă</label>
          <input className={INPUT} value={get("address")} onChange={(e) => set("address", e.target.value)} placeholder="Strada Meșterul Manole 1, Chișinău" />
        </div>
        <div>
          <label className={LABEL}>Program de lucru</label>
          <input className={INPUT} value={get("working_hours")} onChange={(e) => set("working_hours", e.target.value)} placeholder="Luni – Sâmbătă: 08:00 – 19:00" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold border-b border-border pb-2">
          <MapPin className="h-4 w-4 text-primary" /> Google Maps
        </h2>
        <div>
          <label className={LABEL}>Link Google Maps (share)</label>
          <input className={INPUT} value={get("google_maps_url")} onChange={(e) => set("google_maps_url", e.target.value)} placeholder="https://maps.google.com/..." />
        </div>
        <div>
          <label className={LABEL}>Embed iframe URL</label>
          <input className={INPUT} value={get("maps_embed_url")} onChange={(e) => set("maps_embed_url", e.target.value)} placeholder="https://www.google.com/maps/embed?pb=..." />
          <p className={HINT}>Din Google Maps → Share → Embed a map → copiezi src="..."</p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-base font-semibold border-b border-border pb-2">
          <Share2 className="h-4 w-4 text-primary" /> Social Media
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL}>Facebook URL</label>
            <input className={INPUT} value={get("facebook_url")} onChange={(e) => set("facebook_url", e.target.value)} placeholder="https://facebook.com/..." />
          </div>
          <div>
            <label className={LABEL}>Instagram URL</label>
            <input className={INPUT} value={get("instagram_url")} onChange={(e) => set("instagram_url", e.target.value)} placeholder="https://instagram.com/..." />
          </div>
          <div>
            <label className={LABEL}>TikTok URL</label>
            <input className={INPUT} value={get("tiktok_url")} onChange={(e) => set("tiktok_url", e.target.value)} placeholder="https://tiktok.com/@..." />
          </div>
        </div>
      </section>

      {msg && <div className={`rounded-lg px-4 py-3 text-sm ${msg.startsWith("✅") ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"}`}>{msg}</div>}

      <button onClick={handleSave} disabled={saving}
        className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
        <Save className="h-4 w-4" />
        {saving ? "Se salvează..." : "Salvează Contact"}
      </button>
    </div>
  );
}
