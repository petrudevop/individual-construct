import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { listAdminUsers, createAdminUser, deleteAdminUser } from "@/lib/admin-data.functions.server";
import { Trash2, Loader2, UserPlus, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: UsersPage,
});

function UsersPage() {
  const qc = useQueryClient();
  const auth = useAuth();
  const fetchUsers = useServerFn(listAdminUsers);
  const create = useServerFn(createAdminUser);
  const remove = useServerFn(deleteAdminUser);

  const { data: users, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: fetchUsers,
    retry: false,
  });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setCreating(true);
    try {
      await create({ data: { email, password } });
      setSuccess(`Cont creat: ${email}`);
      setEmail("");
      setPassword("");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eroare la creare");
    } finally {
      setCreating(false);
    }
  };

  const onDelete = async (userId: string, email: string) => {
    if (!confirm(`Ștergi contul ${email}?`)) return;
    try {
      await remove({ data: { userId } });
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Eroare");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Administratori</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Conturile care au acces la panoul de administrare.
        </p>
      </div>

      <form onSubmit={onCreate} className="mb-6 rounded-xl border border-border bg-card/50 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
          <UserPlus className="h-4 w-4 text-primary" /> Adaugă administrator
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            type="email"
            required
            placeholder="email@exemplu.md"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Parolă (min. 8 caractere)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {creating && <Loader2 className="h-4 w-4 animate-spin" />}
            Creează
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
        {success && <p className="mt-2 text-xs text-emerald-400">{success}</p>}
      </form>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {users?.map((u: any) => (
            <div
              key={u.userId}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card/50 p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-full bg-primary/10 p-2 text-primary">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-foreground">{u.email}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {u.role}
                    {u.userId === auth.user?.id ? " · contul tău" : ""}
                  </div>
                </div>
              </div>
              <button
                onClick={() => onDelete(u.userId, u.email)}
                disabled={u.userId === auth.user?.id}
                className="rounded-md border border-input bg-background p-2 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title={u.userId === auth.user?.id ? "Nu te poți șterge pe tine" : "Șterge"}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
