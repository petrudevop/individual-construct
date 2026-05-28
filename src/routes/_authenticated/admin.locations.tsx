import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listLocations, toggleActive } from "@/lib/admin-data.functions.server";

export const Route = createFileRoute("/_authenticated/admin/locations")({
  component: LocationsPage,
});

function LocationsPage() {
  const qc = useQueryClient();
  const fetchItems = useServerFn(listLocations);
  const toggle = useServerFn(toggleActive);
  const { data: items, isLoading } = useQuery({
    queryKey: ["admin-locations"],
    queryFn: fetchItems,
    retry: false,
  });

  const onToggle = async (id: string, is_active: boolean) => {
    await toggle({ data: { table: "locations", id, is_active } });
    qc.invalidateQueries({ queryKey: ["admin-locations"] });
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Zone</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Localitățile deservite, afișate public pe site.
        </p>
      </div>
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {items?.map((s: any) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card/50 p-4"
            >
              <div className="min-w-0">
                <div className="font-medium text-foreground">{s.name}</div>
                {s.description && (
                  <div className="text-sm text-muted-foreground line-clamp-1">{s.description}</div>
                )}
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={s.is_active}
                  onChange={(e) => onToggle(s.id, e.target.checked)}
                  className="h-4 w-4"
                />
                <span className="text-sm text-muted-foreground">
                  {s.is_active ? "Activ" : "Inactiv"}
                </span>
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
