import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getActivityLog } from "@/lib/activity.server";
import { Activity, Clock } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/activity")({
  component: ActivityPage,
});

const ACTION_ICONS: Record<string, string> = {
  create: "➕", update: "✏️", delete: "🗑️", publish: "🚀",
  draft: "📝", login: "🔑", logout: "👋", upload: "📤",
};
const ENTITY_LABELS: Record<string, string> = {
  page: "Pagină", blog_post: "Articol", service: "Serviciu",
  location: "Zonă", gallery: "Galerie", lead: "Lead",
  settings: "Setări", user: "User", branding: "Branding",
  seo: "SEO", tracking: "Tracking",
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "acum";
  if (min < 60) return `acum ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `acum ${h}h`;
  return new Date(date).toLocaleString("ro-RO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function ActivityPage() {
  const fetchLog = useServerFn(getActivityLog);
  const { data: logs, isLoading } = useQuery({
    queryKey: ["activity-log-full"],
    queryFn: () => fetchLog({ data: { limit: 200 } }),
    retry: false,
    refetchInterval: 15000,
  });

  const list = (logs as any[]) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
          <Activity className="h-6 w-6 text-primary" /> Jurnal activitate
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Toate modificările din sistem — {list.length} înregistrări</p>
      </div>

      {isLoading ? (
        <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-muted" />)}</div>
      ) : list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
          Nicio activitate înregistrată încă.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border divide-y divide-border">
          {list.map((log: any) => (
            <div key={log.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-muted/20 transition-colors">
              <span className="text-xl shrink-0 mt-0.5">{ACTION_ICONS[log.action] ?? "•"}</span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-sm font-semibold text-foreground capitalize">{log.action}</span>
                  {log.entity_type && (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                      {ENTITY_LABELS[log.entity_type] ?? log.entity_type}
                    </span>
                  )}
                  {log.entity_title && (
                    <span className="text-sm text-foreground font-medium">— {log.entity_title}</span>
                  )}
                </div>
                <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                  {log.user_email && <span className="font-medium">{log.user_email}</span>}
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(log.created_at)}</span>
                  {log.details && (
                    <span className="font-mono opacity-60 truncate max-w-xs">{JSON.stringify(log.details)}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
