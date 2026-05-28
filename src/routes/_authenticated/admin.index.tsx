import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getDashboardStats } from "@/lib/admin.functions.server";
import { Briefcase, MapPin, Image, Bell, CalendarDays } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: DashboardPage,
});

function DashboardPage() {
  const fetchStats = useServerFn(getDashboardStats);
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchStats,
    retry: false,
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Privire de ansamblu asupra site-ului Individual Construct
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<Briefcase className="h-5 w-5" />}
              label="Servicii active"
              value={stats.servicesCount}
              color="text-blue-400"
              bg="bg-blue-400/10"
            />
            <StatCard
              icon={<MapPin className="h-5 w-5" />}
              label="Zone active"
              value={stats.locationsCount}
              color="text-emerald-400"
              bg="bg-emerald-400/10"
            />
            <StatCard
              icon={<Image className="h-5 w-5" />}
              label="Imagini galerie"
              value={stats.galleryCount}
              color="text-purple-400"
              bg="bg-purple-400/10"
            />
            <StatCard
              icon={<Bell className="h-5 w-5" />}
              label="Lead-uri noi"
              value={stats.newLeadsCount}
              color="text-amber-400"
              bg="bg-amber-400/10"
            />
          </div>
          {stats.lastLeadAt && (
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-border bg-card/50 px-4 py-3 text-sm text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              Ultimul lead primit:{" "}
              <span className="font-medium text-foreground">
                {new Date(stats.lastLeadAt).toLocaleString("ro-RO", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-border bg-card/50 px-4 py-8 text-center text-sm text-muted-foreground">
          Nu s-au putut încărca statisticile.
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bg: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card/50 p-5 transition-colors hover:bg-card">
      <div className="flex items-center justify-between">
        <div className={`rounded-lg ${bg} p-2.5 ${color}`}>{icon}</div>
        <span className="text-2xl font-bold text-foreground">{value}</span>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
