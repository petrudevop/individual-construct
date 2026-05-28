import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import {
  listServices,
  upsertService,
  deleteService,
  toggleActive,
  createImageUploadUrl,
} from "@/lib/admin-data.functions.server";
import { Plus, Pencil, Trash2, Upload, X, Loader2, ImagePlus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/services")({
  component: ServicesPage,
});

type Service = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  long_description: string | null;
  featured_image: string | null;
  icon: string | null;
  is_active: boolean;
  sort_order: number;
};

function ServicesPage() {
  const qc = useQueryClient();
  const fetchItems = useServerFn(listServices);
  const upsert = useServerFn(upsertService);
  const remove = useServerFn(deleteService);
  const toggle = useServerFn(toggleActive);
  const getUploadUrl = useServerFn(createImageUploadUrl);

  const { data: items, isLoading } = useQuery({
    queryKey: ["admin-services"],
    queryFn: fetchItems,
    retry: false,
  });

  const [editing, setEditing] = useState<Service | null>(null);
  const [open, setOpen] = useState(false);

  const onToggle = async (id: string, is_active: boolean) => {
    await toggle({ data: { table: "services", id, is_active } });
    qc.invalidateQueries({ queryKey: ["admin-services"] });
  };

  const onDelete = async (s: Service) => {
    if (!confirm(`Ștergi serviciul „${s.title}"?`)) return;
    await remove({ data: { id: s.id } });
    qc.invalidateQueries({ queryKey: ["admin-services"] });
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Servicii</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Editează titlul, descrierea și imaginea fiecărui serviciu afișat pe site.
          </p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Adaugă serviciu
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : !items?.length ? (
        <div className="rounded-xl border border-dashed border-border bg-card/30 px-4 py-16 text-center text-sm text-muted-foreground">
          Niciun serviciu. Apasă „Adaugă serviciu" pentru a începe.
        </div>
      ) : (
        <div className="space-y-3">
          {(items as Service[]).map((s) => (
            <div
              key={s.id}
              className="flex items-start gap-4 rounded-xl border border-border bg-card/50 p-4"
            >
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                {s.featured_image ? (
                  <img
                    src={s.featured_image}
                    alt={s.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-foreground">{s.title}</div>
                {s.short_description && (
                  <div className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {s.short_description}
                  </div>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={s.is_active}
                    onChange={(e) => onToggle(s.id, e.target.checked)}
                    className="h-4 w-4"
                  />
                  {s.is_active ? "Activ" : "Ascuns"}
                </label>
                <button
                  onClick={() => {
                    setEditing(s);
                    setOpen(true);
                  }}
                  className="rounded-md border border-input bg-background p-1.5 text-foreground hover:bg-accent"
                  title="Editează"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => onDelete(s)}
                  className="rounded-md border border-input bg-background p-1.5 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                  title="Șterge"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <EditDialog
          item={editing}
          onClose={() => setOpen(false)}
          onSave={async (payload) => {
            await upsert({ data: payload });
            qc.invalidateQueries({ queryKey: ["admin-services"] });
            setOpen(false);
          }}
          getUploadUrl={getUploadUrl}
        />
      )}
    </div>
  );
}

function EditDialog({
  item,
  onClose,
  onSave,
  getUploadUrl,
}: {
  item: Service | null;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  getUploadUrl: (args: {
    data: { filename: string; contentType: string; base64Data: string; folder?: "services" };
  }) => Promise<{ publicUrl: string }>;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [shortDesc, setShortDesc] = useState(item?.short_description ?? "");
  const [longDesc, setLongDesc] = useState(item?.long_description ?? "");
  const [image, setImage] = useState(item?.featured_image ?? "");
  const [isActive, setIsActive] = useState(item?.is_active ?? true);
  const [sortOrder, setSortOrder] = useState(item?.sort_order ?? 0);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const { publicUrl } = await getUploadUrl({
        data: { filename: file.name, contentType: file.type || "image/jpeg", base64Data, folder: "services" },
      });
      setImage(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eroare la încărcare");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setError(null);
    if (!title.trim()) {
      setError("Adaugă un titlu");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: item?.id,
        title: title.trim(),
        short_description: shortDesc || null,
        long_description: longDesc || null,
        featured_image: image || null,
        is_active: isActive,
        sort_order: Number(sortOrder) || 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eroare la salvare");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="my-8 w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {item ? "Editează serviciu" : "Adaugă serviciu"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground hover:bg-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Imagine
            </label>
            <div className="flex items-center gap-3">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                {image ? (
                  <img src={image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFile}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm text-foreground hover:bg-accent disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {uploading ? "Se încarcă…" : "Încarcă imagine"}
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Titlu</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Descriere scurtă
            </label>
            <textarea
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Descriere lungă (opțional)
            </label>
            <textarea
              value={longDesc}
              onChange={(e) => setLongDesc(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Ordine
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              />
            </div>
            <label className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4"
              />
              Vizibil pe site
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md border border-input bg-background px-4 py-2 text-sm text-foreground hover:bg-accent"
          >
            Anulează
          </button>
          <button
            onClick={handleSave}
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Salvează
          </button>
        </div>
      </div>
    </div>
  );
}
