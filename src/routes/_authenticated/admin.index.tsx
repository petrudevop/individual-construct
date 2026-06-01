import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getDashboardFull } from "@/lib/activity.server";
import {
  Briefcase, MapPin, Image, Bell, CalendarDays,
  FileText, BookOpen, Users, TrendingUp, Clock,
  PlusCircle, ArrowRight, Activity,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: DashboardPage,
});

const ACTION_ICONS: Record<string, string> = {
  create: "➕", update: "✏️", delete: "🗑️", publish: "🚀",
  draft: "📝", login: "🔑", logout: "👋", upload: "📤",
};

const ACTION_COLORS: Record<string, string> = {
  create: "text-green-600", update: "text-blue-600", delete: "text-red-500",
  publish: "text-purple-600", draft: "text-muted-foreground",
  login: "text-amber-600", upload: "text-cyan-600",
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
  if (min < 1) return "acum câteva secunde";
  if (min < 60) return `acum ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `acum ${h}h`;
  const d = Math.floor(h / 24);
  return `acum ${d}z`;
}

function DashboardPage() {
  const fetchStats = useServerFn(getDashboardFull);
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-full"],
    queryFn: fetchStats,
    retry: false,
    refetchInterval: 30000, // refresh every 30s
  });

  const s = stats as any;
  const activity = s?.recentActivity ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Privire de ansamblu — Individual Construct</p>
      </div>

      {/* Stats grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard icon={<Bell className="h-5 w-5" />} label="Lead-uri noi" value={s?.newLeadsCount ?? 0} sub={`din ${s?.totalLeadsCount ?? 0} total`} color="text-amber-500" bg="bg-amber-500/10" to="/admin/leads" />
          <StatCard icon={<FileText className="h-5 w-5" />} label="Pagini publicate" value={s?.pagesCount ?? 0} color="text-blue-500" bg="bg-blue-500/10" to="/admin/pages" />
          <StatCard icon={<BookOpen className="h-5 w-5" />} label="Articole blog" value={s?.blogPostsCount ?? 0} color="text-purple-500" bg="bg-purple-500/10" to="/admin/blog" />
          <StatCard icon={<Image className="h-5 w-5" />} label="Galerie" value={s?.galleryCount ?? 0} color="text-pink-500" bg="bg-pink-500/10" to="/admin/gallery" />
          <StatCard icon={<Briefcase className="h-5 w-5" />} label="Servicii active" value={s?.servicesCount ?? 0} color="text-emerald-500" bg="bg-emerald-500/10" to="/admin/services" />
          <StatCard icon={<MapPin className="h-5 w-5" />} label="Zone active" value={s?.locationsCount ?? 0} color="text-cyan-500" bg="bg-cyan-500/10" to="/admin/locations" />
          {s?.lastLeadAt && (
            <div className="col-span-2 flex items-center gap-3 rounded-xl border border-border bg-card/50 px-4 py-3">
              <CalendarDays className="h-5 w-5 text-muted-foreground shrink-0" />
              <div>
                <div className="text-xs text-muted-foreground">Ultimul lead</div>
                <div className="text-sm font-medium text-foreground">
                  {new Date(s.lastLeadAt).toLocaleString("ro-RO", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Acțiuni rapide</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { to: "/admin/leads", label: "Lead-uri noi", icon: <Bell className="h-4 w-4" />, urgent: (s?.newLeadsCount ?? 0) > 0 },
            { to: "/admin/pages/new", label: "Pagină nouă", icon: <PlusCircle className="h-4 w-4" /> },
            { to: "/admin/blog/new", label: "Articol nou", icon: <PlusCircle className="h-4 w-4" /> },
            { to: "/admin/content", label: "Editează homepage", icon: <FileText className="h-4 w-4" /> },
          ].map(({ to, label, icon, urgent }) => (
            <Link key={to} to={to as any}
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors hover:bg-accent
                ${urgent ? "border-amber-500/50 bg-amber-500/5 text-amber-600" : "border-border text-foreground"}`}>
              {icon} {label}
              {urgent && s?.newLeadsCount > 0 && (
                <span className="ml-auto rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] text-white font-bold">{s.newLeadsCount}</span>
              )}
            </Link>
          ))}
        </div>
      </div>

      {/* Activity log */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            <Activity className="h-4 w-4" /> Activitate recentă
          </h2>
          <Link to="/admin/activity" className="text-xs text-primary hover:underline flex items-center gap-1">
            Vezi tot <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {activity.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
            Nicio activitate înregistrată încă.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border divide-y divide-border">
            {activity.map((log: any) => (
              <div key={log.id} className="flex items-start gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                <span className="text-lg shrink-0 mt-0.5">{ACTION_ICONS[log.action] ?? "•"}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-sm font-medium ${ACTION_COLORS[log.action] ?? ""}`}>
                      {log.action}
                    </span>
                    {log.entity_type && (
                      <span className="text-xs text-muted-foreground">
                        {ENTITY_LABELS[log.entity_type] ?? log.entity_type}
                      </span>
                    )}
                    {log.entity_title && (
                      <span className="text-sm text-foreground font-medium truncate">— {log.entity_title}</span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    {log.user_email && <span>{log.user_email}</span>}
                    <span>·</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(log.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color, bg, to }: {
  icon: React.ReactNode; label: string; value: number; sub?: string;
  color: string; bg: string; to: string;
}) {
  return (
    <Link to={to as any} className="rounded-xl border border-border bg-card/50 p-4 hover:bg-card transition-colors">
      <div className="flex items-center justify-between">
        <div className={`rounded-lg ${bg} p-2 ${color}`}>{icon}</div>
        <span className="text-2xl font-bold text-foreground">{value}</span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
      {sub && <p className="text-xs text-muted-foreground/70">{sub}</p>}
    </Link>
  );
}
