import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listLeads, updateLeadStatus, deleteLead } from "@/lib/admin-data.functions.server";
import { Trash2, Phone, MapPin } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/leads")({
  component: LeadsPage,
});

const STATUSES = ["Nou", "In lucru", "Contactat", "Inchis"] as const;

function LeadsPage() {
  const qc = useQueryClient();
  const fetchLeads = useServerFn(listLeads);
  const update = useServerFn(updateLeadStatus);
  const remove = useServerFn(deleteLead);

  const { data: leads, isLoading } = useQuery({
    queryKey: ["admin-leads"],
    queryFn: fetchLeads,
    retry: false,
  });

  const onStatusChange = async (id: number, status: (typeof STATUSES)[number]) => {
    await update({ data: { id, status } });
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  };

  const onDelete = async (id: number) => {
    if (!confirm("Ștergi acest lead?")) return;
    await remove({ data: { id } });
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Lead-uri</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Solicitări primite din formularele site-ului.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : !leads || leads.length === 0 ? (
        <div className="rounded-xl border border-border bg-card/50 px-4 py-12 text-center text-sm text-muted-foreground">
          Niciun lead înregistrat încă.
        </div>
      ) : (
        <div className="space-y-3">
          {leads.map((l: any) => (
            <div key={l.id} className="rounded-xl border border-border bg-card/50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground">{l.name}</span>
                    <a
                      href={`tel:${l.phone}`}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {l.phone}
                    </a>
                    {l.location && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {l.location}
                      </span>
                    )}
                  </div>
                  {l.service_type && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      Serviciu: <span className="text-foreground">{l.service_type}</span>
                    </div>
                  )}
                  {l.message && <p className="mt-2 text-sm text-foreground/80">{l.message}</p>}
                  <div className="mt-2 text-xs text-muted-foreground">
                    {new Date(l.created_at).toLocaleString("ro-RO")}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={l.status}
                    onChange={(e) => onStatusChange(l.id, e.target.value as any)}
                    className="rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => onDelete(l.id)}
                    className="rounded-md border border-input bg-background p-1.5 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-colors"
                    title="Șterge"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
