import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import {
  getHomepageContent,
  upsertHomepageContent,
  createImageUploadUrl,
} from "@/lib/admin-data.functions.server";
import { Loader2, Upload, ImagePlus, Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/content")({
  component: ContentPage,
});

type Form = {
  hero_title: string;
  hero_subtitle: string;
  hero_image: string;
  hero_primary_button_text: string;
  hero_primary_button_link: string;
  hero_secondary_button_text: string;
  hero_secondary_button_link: string;
  intro_title: string;
  intro_text: string;
  intro_image: string;
  process_title: string;
  process_subtitle: string;
  final_cta_title: string;
  final_cta_text: string;
  final_cta_button_text: string;
  final_cta_button_link: string;
  about_title: string;
  about_text: string;
  about_image: string;
  about_stat1_label: string;
  about_stat1_value: string;
  about_stat2_label: string;
  about_stat2_value: string;
};

const EMPTY: Form = {
  hero_title: "",
  hero_subtitle: "",
  hero_image: "",
  hero_primary_button_text: "Solicită ofertă",
  hero_primary_button_link: "#contact",
  hero_secondary_button_text: "Vezi serviciile",
  hero_secondary_button_link: "#servicii",
  intro_title: "",
  intro_text: "",
  intro_image: "",
  process_title: "Cum lucrăm",
  process_subtitle: "",
  final_cta_title: "",
  final_cta_text: "",
  final_cta_button_text: "Solicită o estimare",
  final_cta_button_link: "#contact",
  about_title: "",
  about_text: "",
  about_image: "",
  about_stat1_label: "Tip lucrări",
  about_stat1_value: "Teren & infrastructură",
  about_stat2_label: "Acoperire",
  about_stat2_value: "Chișinău & împrejurimi",
};

function ContentPage() {
  const qc = useQueryClient();
  const fetchContent = useServerFn(getHomepageContent);
  const save = useServerFn(upsertHomepageContent);
  const getUploadUrl = useServerFn(createImageUploadUrl);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-homepage"],
    queryFn: fetchContent,
    retry: false,
  });

  const [form, setForm] = useState<Form>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setForm({
        hero_title: data.hero_title ?? "",
        hero_subtitle: data.hero_subtitle ?? "",
        hero_image: data.hero_image ?? "",
        hero_primary_button_text: data.hero_primary_button_text ?? "Solicită ofertă",
        hero_primary_button_link: data.hero_primary_button_link ?? "#contact",
        hero_secondary_button_text: data.hero_secondary_button_text ?? "Vezi serviciile",
        hero_secondary_button_link: data.hero_secondary_button_link ?? "#servicii",
        intro_title: data.intro_title ?? "",
        intro_text: data.intro_text ?? "",
        intro_image: data.intro_image ?? "",
        process_title: data.process_title ?? "Cum lucrăm",
        process_subtitle: data.process_subtitle ?? "",
        final_cta_title: data.final_cta_title ?? "",
        final_cta_text: data.final_cta_text ?? "",
        final_cta_button_text: data.final_cta_button_text ?? "Solicită o estimare",
        final_cta_button_link: data.final_cta_button_link ?? "#contact",
        about_title: data.about_title ?? "",
        about_text: data.about_text ?? "",
        about_image: data.about_image ?? "",
        about_stat1_label: data.about_stat1_label ?? "Tip lucrări",
        about_stat1_value: data.about_stat1_value ?? "Teren & infrastructură",
        about_stat2_label: data.about_stat2_label ?? "Acoperire",
        about_stat2_value: data.about_stat2_value ?? "Chișinău & împrejurimi",
      });
    }
  }, [data]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await save({
        data: {
          ...form,
          hero_image: form.hero_image || null,
          intro_image: form.intro_image || null,
          about_image: form.about_image || null,
        } as any,
      });
      qc.invalidateQueries({ queryKey: ["admin-homepage"] });
      qc.invalidateQueries({ queryKey: ["public-site"] });
      setSavedAt(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eroare la salvare");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Conținut site</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Editează textele și imaginile principale afișate pe pagina de start.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <Section title="Hero (banner principal)">
        <ImageField
          label="Imagine fundal"
          value={form.hero_image}
          onChange={(v) => set("hero_image", v)}
          folder="content"
          getUploadUrl={getUploadUrl}
        />
        <Field label="Titlu">
          <textarea
            rows={2}
            value={form.hero_title}
            onChange={(e) => set("hero_title", e.target.value)}
            className={INPUT}
          />
        </Field>
        <Field label="Subtitlu">
          <textarea
            rows={3}
            value={form.hero_subtitle}
            onChange={(e) => set("hero_subtitle", e.target.value)}
            className={INPUT}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Buton 1 — text">
            <input
              value={form.hero_primary_button_text}
              onChange={(e) => set("hero_primary_button_text", e.target.value)}
              className={INPUT}
            />
          </Field>
          <Field label="Buton 1 — link">
            <input
              value={form.hero_primary_button_link}
              onChange={(e) => set("hero_primary_button_link", e.target.value)}
              className={INPUT}
            />
          </Field>
          <Field label="Buton 2 — text">
            <input
              value={form.hero_secondary_button_text}
              onChange={(e) => set("hero_secondary_button_text", e.target.value)}
              className={INPUT}
            />
          </Field>
          <Field label="Buton 2 — link">
            <input
              value={form.hero_secondary_button_link}
              onChange={(e) => set("hero_secondary_button_link", e.target.value)}
              className={INPUT}
            />
          </Field>
        </div>
      </Section>

      <Section title="Intro (secțiunea „Ce facem”)">
        <ImageField
          label="Imagine (opțional)"
          value={form.intro_image}
          onChange={(v) => set("intro_image", v)}
          folder="content"
          getUploadUrl={getUploadUrl}
        />
        <Field label="Titlu">
          <textarea
            rows={2}
            value={form.intro_title}
            onChange={(e) => set("intro_title", e.target.value)}
            className={INPUT}
          />
        </Field>
        <Field label="Text">
          <textarea
            rows={4}
            value={form.intro_text}
            onChange={(e) => set("intro_text", e.target.value)}
            className={INPUT}
          />
        </Field>
      </Section>

      <Section title="Despre noi">
        <ImageField
          label="Imagine"
          value={form.about_image}
          onChange={(v) => set("about_image", v)}
          folder="content"
          getUploadUrl={getUploadUrl}
        />
        <Field label="Titlu">
          <textarea
            rows={2}
            value={form.about_title}
            onChange={(e) => set("about_title", e.target.value)}
            className={INPUT}
          />
        </Field>
        <Field label="Text">
          <textarea
            rows={5}
            value={form.about_text}
            onChange={(e) => set("about_text", e.target.value)}
            className={INPUT}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Statistică 1 — etichetă">
            <input
              value={form.about_stat1_label}
              onChange={(e) => set("about_stat1_label", e.target.value)}
              className={INPUT}
            />
          </Field>
          <Field label="Statistică 1 — valoare">
            <input
              value={form.about_stat1_value}
              onChange={(e) => set("about_stat1_value", e.target.value)}
              className={INPUT}
            />
          </Field>
          <Field label="Statistică 2 — etichetă">
            <input
              value={form.about_stat2_label}
              onChange={(e) => set("about_stat2_label", e.target.value)}
              className={INPUT}
            />
          </Field>
          <Field label="Statistică 2 — valoare">
            <input
              value={form.about_stat2_value}
              onChange={(e) => set("about_stat2_value", e.target.value)}
              className={INPUT}
            />
          </Field>
        </div>
      </Section>

      <Section title="Proces (Cum lucrăm)">
        <Field label="Titlu">
          <input
            value={form.process_title}
            onChange={(e) => set("process_title", e.target.value)}
            className={INPUT}
          />
        </Field>
        <Field label="Subtitlu">
          <textarea
            rows={3}
            value={form.process_subtitle}
            onChange={(e) => set("process_subtitle", e.target.value)}
            className={INPUT}
          />
        </Field>
      </Section>

      <Section title="CTA final">
        <Field label="Titlu">
          <textarea
            rows={2}
            value={form.final_cta_title}
            onChange={(e) => set("final_cta_title", e.target.value)}
            className={INPUT}
          />
        </Field>
        <Field label="Text">
          <textarea
            rows={3}
            value={form.final_cta_text}
            onChange={(e) => set("final_cta_text", e.target.value)}
            className={INPUT}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Buton — text">
            <input
              value={form.final_cta_button_text}
              onChange={(e) => set("final_cta_button_text", e.target.value)}
              className={INPUT}
            />
          </Field>
          <Field label="Buton — link">
            <input
              value={form.final_cta_button_link}
              onChange={(e) => set("final_cta_button_link", e.target.value)}
              className={INPUT}
            />
          </Field>
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-4 mt-6 flex items-center justify-end gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        {savedAt && Date.now() - savedAt < 4000 && (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-500">
            <Check className="h-3.5 w-3.5" /> Salvat
          </span>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Salvează modificările
        </button>
      </div>
    </div>
  );
}

const INPUT =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8 rounded-xl border border-border bg-card/50 p-5">
      <h2 className="mb-4 text-base font-semibold text-foreground">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function ImageField({
  label,
  value,
  onChange,
  folder,
  getUploadUrl,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  folder: "content" | "services" | "gallery";
  getUploadUrl: (a: {
    data: { filename: string; contentType: string; base64Data: string; folder?: "content" | "services" | "gallery" };
  }) => Promise<{ publicUrl: string }>;
}) {
  const [uploading, setUploading] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const { publicUrl } = await getUploadUrl({
        data: { filename: file.name, contentType: file.type || "image/jpeg", base64Data, folder },
      });
      onChange(publicUrl);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Field label={label}>
      <div className="flex items-center gap-3">
        <div className="h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ImagePlus className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <button
            type="button"
            onClick={() => ref.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm text-foreground hover:bg-accent disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Se încarcă…" : value ? "Schimbă imaginea" : "Încarcă imagine"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-xs text-muted-foreground hover:text-destructive"
            >
              Elimină imaginea
            </button>
          )}
        </div>
      </div>
    </Field>
  );
}
