import { createFileRoute } from "@tanstack/react-router";
import { query } from "@/lib/db.server";

export const Route = createFileRoute("/api/public/debug-db")({
  server: {
    handlers: {
      GET: async () => {
        const result: Record<string, unknown> = {
          timestamp: new Date().toISOString(),
          env: {
            DB_HOST: process.env.DB_HOST ? "✅ " + process.env.DB_HOST : "❌ LIPSĂ",
            DB_PORT: process.env.DB_PORT ? "✅ " + process.env.DB_PORT : "❌ LIPSĂ (default 3306)",
            DB_USER: process.env.DB_USER ? "✅ " + process.env.DB_USER : "❌ LIPSĂ",
            DB_PASSWORD: process.env.DB_PASSWORD ? "✅ setat" : "❌ LIPSĂ",
            DB_NAME: process.env.DB_NAME ? "✅ " + process.env.DB_NAME : "❌ LIPSĂ",
            DATABASE_URL: process.env.DATABASE_URL
              ? "✅ setat (" + process.env.DATABASE_URL.replace(/:[^:@]+@/, ":***@") + ")"
              : "— (nesetat, se folosesc DB_* de mai sus)",
            JWT_SECRET: process.env.JWT_SECRET
              ? "✅ setat (" + process.env.JWT_SECRET.length + " chars)"
              : "❌ LIPSĂ",
            NODE_ENV: process.env.NODE_ENV || "❌ LIPSĂ",
          },
        };

        try {
          const { rows } = await query("SELECT 1 AS ok");
          result.db_connection = rows.length > 0 ? "✅ conectat la DB" : "❌ eroare necunoscută";
        } catch (err: unknown) {
          result.db_connection = "❌ EROARE: " + (err instanceof Error ? err.message : String(err));
        }

        try {
          const { rows } = await query("SELECT COUNT(*) AS cnt FROM users");
          result.users_count = rows[0]?.cnt ?? 0;
        } catch (err: unknown) {
          result.users_table = "❌ EROARE: " + (err instanceof Error ? err.message : String(err));
        }

        try {
          const { rows } = await query(
            "SELECT email FROM users WHERE email = ?",
            ["admin@individualconstruct.md"],
          );
          result.admin_user =
            rows.length > 0
              ? "✅ există (" + rows[0].email + ")"
              : "❌ LIPSĂ — importă plesk_local_schema.sql în phpMyAdmin";
        } catch (err: unknown) {
          result.admin_user = "❌ EROARE: " + (err instanceof Error ? err.message : String(err));
        }

        return Response.json(result);
      },
    },
  },
});
