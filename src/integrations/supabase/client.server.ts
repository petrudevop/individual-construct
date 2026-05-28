// Server-side database access - re-exports from the local PostgreSQL pool.
// This file replaces the old Supabase admin client.
export { query, getPool } from "@/lib/db.server";
