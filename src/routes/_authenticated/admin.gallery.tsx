import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useRef, useState } from "react";
import {
  listGallery,
  upsertGallery,
  deleteGalleryItem,
  createImageUploadUrl,
} from "@/lib/admin-data.functions.server";
import { Plus, Pencil, Trash2, Upload, X, Loader2, ImagePlus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/gallery")({
  component: GalleryPage,
});

type Item = {
  id: string;
  title: string | null;
  description: string | null;
  category: string | null;
  image_path: string;
  is_active: boolean;
  sort_order: number;
};

function GalleryPage() {
  const qc = useQueryClient();
  const fetchItems = useServerFn(listGallery);
  const upsert = useServerFn(upsertGallery);
  const remove = useServerFn(deleteGalleryItem);
  const getUploadUrl = useServerFn(createImageUploadUrl);

  const { data: items, isLoading } = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: fetchItems,
    retry: false,
  });

  const [editing, setEditing] = useState<Item | null>(null);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<string>("Toate");

  const categories = useMemo(() => {
    const set = new Set<string>();
    (items ?? []).forEach((i: any) => {
      if (i.category) set.add(i.category);
    });
    return ["Toate", ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    if (!items) return [] as Item[];
    if (filter === "Toate") return items as Item[];
    return (items as Item[]).filter((i) => i.category === filter);
  }, [items, filter]);

  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  const openEdit = (i: Item) => {
    setEditing(i);
    setOpen(true);
  };

  const onDelete = async (item: Item) => {
    if (!confirm("Ștergi această imagine?")) return;
    await remove({ data: { id: item.id, image_path: item.image_path } });
    qc.invalidateQueries({ queryKey: ["admin-gallery"] });
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Galerie / Proiecte</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Adaugă, editează și organizează imaginile afișate pe site.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Adaugă imagine
        </button>
      </div>

      {categories.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={
                "rounded-full border px-3 py-1 text-xs transition-colors " +
                (filter === c
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card/40 text-muted-foreground hover:text-foreground")
              }
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : !filtered.length ? (
        <div className="rounded-xl border border-dashed border-border bg-card/30 px-4 py-16 text-center text-sm text-muted-foreground">
          <ImagePlus className="mx-auto mb-3 h-8 w-8 opacity-50" />
          Nicio imagine. Apasă „Adaugă imagine" pentru a începe.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((g) => (
            <div
              key={g.id}
              className="group relative overflow-hidden rounded-xl border border-border bg-card/50"
            >
              <div className="aspect-square bg-muted">
                {g.image_path && (
                  <img
                    src={g.image_path}
                    alt={g.title ?? ""}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                )}
              </div>
              <div className="p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-foreground">
                      {g.title || "Fără titlu"}
                    </div>
                    {g.category && (
                      <div className="truncate text-[10px] uppercase tracking-wide text-muted-foreground">
                        {g.category}
                      </div>
                    )}
                  </div>
                  <span
                    className={
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium " +
                      (g.is_active
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-muted text-muted-foreground")
                    }
                  >
                    {g.is_active ? "Activ" : "Ascuns"}
                  </span>
                </div>
              </div>
              <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => openEdit(g)}
                  className="rounded-md bg-background/90 p-1.5 text-foreground shadow hover:bg-background"
                  title="Editează"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDelete(g)}
                  className="rounded-md bg-background/90 p-1.5 text-destructive shadow hover:bg-destructive hover:text-destructive-foreground"
                  title="Șterge"
                >
                  <Trash2 className="h-3.5 w-3.5" />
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
            qc.invalidateQueries({ queryKey: ["admin-gallery"] });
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
  item: Item | null;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  getUploadUrl: (args: {
    data: { filename: string; contentType: string; base64Data: string; folder?: string };
  }) => Promise<{ publicUrl: string }>;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [category, setCategory] = useState(item?.category ?? "Proiecte");
  const [imagePath, setImagePath] = useState(item?.image_path ?? "");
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
        data: { filename: file.name, contentType: file.type || "image/jpeg", base64Data, folder: "gallery" },
      });
      setImagePath(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eroare la încărcare");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setError(null);
    if (!imagePath) {
      setError("Adaugă o imagine");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: item?.id,
        title: title || null,
        description: description || null,
        category: category || null,
        image_path: imagePath,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {item ? "Editează imagine" : "Adaugă imagine"}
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
                {imagePath ? (
                  <img src={imagePath} alt="" className="h-full w-full object-cover" />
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
                <p className="mt-1 text-[11px] text-muted-foreground">JPG, PNG, WebP. Max ~20MB.</p>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Titlu</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              placeholder="Ex: Săpătură fundație vilă"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Descriere
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Categorie
              </label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                list="cat-list"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                placeholder="Proiecte"
              />
              <datalist id="cat-list">
                <option value="Proiecte" />
                <option value="Demolări" />
                <option value="Săpături" />
                <option value="Terasamente" />
                <option value="Pavaje" />
                <option value="Apeduct" />
                <option value="Canalizare" />
              </datalist>
            </div>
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
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4"
            />
            Vizibil pe site
          </label>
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
