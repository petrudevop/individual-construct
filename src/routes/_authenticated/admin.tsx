import { createFileRoute, Link, Outlet, useRouter, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import {
  LayoutDashboard,
  Briefcase,
  MapPin,
  Image,
  Users,
  LogOut,
  ArrowLeft,
  Shield,
  UserCog,
  FileText,
  BarChart3,
  Search,
  Palette,
  BookOpen,
  Layout,
  Phone,
  Activity,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

type NavItem = {
  to:
    | "/admin"
    | "/admin/leads"
    | "/admin/content"
    | "/admin/services"
    | "/admin/locations"
    | "/admin/gallery"
    | "/admin/users"
    | "/admin/tracking"
    | "/admin/seo"
    | "/admin/branding"
    | "/admin/blog"
    | "/admin/pages"
    | "/admin/contact"
    | "/admin/activity";
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const NAV: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/leads", label: "Lead-uri", icon: Users },
  { to: "/admin/content", label: "Conținut", icon: FileText },
  { to: "/admin/gallery", label: "Galerie", icon: Image },
  { to: "/admin/services", label: "Servicii", icon: Briefcase },
  { to: "/admin/locations", label: "Zone", icon: MapPin },
  { to: "/admin/users", label: "Admini", icon: UserCog },
  { to: "/admin/contact", label: "Contact", icon: Phone },
  { to: "/admin/pages", label: "Pagini", icon: Layout },
  { to: "/admin/activity", label: "Activitate", icon: Activity },
  { to: "/admin/branding", label: "Branding", icon: Palette },
  { to: "/admin/blog", label: "Blog", icon: BookOpen },
  { to: "/admin/seo", label: "SEO", icon: Search },
  { to: "/admin/tracking", label: "Tracking", icon: BarChart3 },
];

function AdminLayout() {
  const auth = useAuth();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleLogout = async () => {
    await auth.logout();
    router.invalidate();
  };

  if (!auth.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-semibold text-foreground">Acces interzis</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Contul tău nu are permisiuni de administrator.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Deconectare
            </button>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Înapoi la site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center justify-between px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-sm font-medium hidden sm:inline">Înapoi la site</span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {auth.user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Ieșire</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex w-60 flex-col border-r border-border bg-card/30 min-h-[calc(100vh-57px)]">
          <div className="px-4 py-6">
            <div className="flex items-center gap-2 mb-6">
              <LayoutDashboard className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground">Admin Panel</span>
            </div>
            <nav className="space-y-1">
              {NAV.map(({ to, label, icon: Icon, exact }) => {
                const active = exact ? pathname === to : pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={
                      "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors " +
                      (active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground")
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Mobile tab bar */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-border bg-card/95 backdrop-blur-sm">
          <div className="grid grid-cols-7">
            {NAV.map(({ to, label, icon: Icon, exact }) => {
              const active = exact ? pathname === to : pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={
                    "flex flex-col items-center gap-1 py-2 text-[10px] " +
                    (active ? "text-primary" : "text-muted-foreground")
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Main content */}
        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
