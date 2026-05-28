import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createHmac } from "crypto";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { query } from "./db.server";
import { isPublicHttpsUrl } from "./safe-url";

async function assertAdmin(userId: string) {
  const { rows } = await query(
    `SELECT role FROM user_roles WHERE user_id = $1 AND role = 'admin' LIMIT 1`,
    [userId],
  );
  if (rows.length === 0) throw new Error("Forbidden: admin role required");
}

/**
 * Idempotent: grants admin role to the calling authenticated user only if
 * no admins exist yet. Used to bootstrap the very first admin.
 */
export const bootstrapFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { rows: countRows } = await query(
      `SELECT COUNT(*)::int AS cnt FROM user_roles WHERE role = 'admin'`,
    );
    const adminCount = countRows[0]?.cnt ?? 0;
    if (adminCount > 0) {
      return { ok: false, reason: "admin_exists" as const };
    }
    await query(
      `INSERT INTO user_roles (user_id, role) VALUES ($1, 'admin')`,
      [userId],
    );
    return { ok: true as const };
  });

export const getAdminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { rows: roleRows } = await query(
      `SELECT role FROM user_roles WHERE user_id = $1 AND role = 'admin' LIMIT 1`,
      [userId],
    );
    const { rows: countRows } = await query(
      `SELECT COUNT(*)::int AS cnt FROM user_roles WHERE role = 'admin'`,
    );
    return { isAdmin: roleRows.length > 0, adminCount: countRows[0]?.cnt ?? 0 };
  });

export const getDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const [services, locations, gallery, newLeads, recentLead] = await Promise.all([
      query(`SELECT COUNT(*)::int AS cnt FROM services WHERE is_active = true`),
      query(`SELECT COUNT(*)::int AS cnt FROM locations WHERE is_active = true`),
      query(`SELECT COUNT(*)::int AS cnt FROM gallery WHERE is_active = true`),
      query(`SELECT COUNT(*)::int AS cnt FROM leads WHERE status = 'Nou'`),
      query(`SELECT created_at FROM leads ORDER BY created_at DESC LIMIT 1`),
    ]);
    return {
      servicesCount: services.rows[0]?.cnt ?? 0,
      locationsCount: locations.rows[0]?.cnt ?? 0,
      galleryCount: gallery.rows[0]?.cnt ?? 0,
      newLeadsCount: newLeads.rows[0]?.cnt ?? 0,
      lastLeadAt: recentLead.rows[0]?.created_at ?? null,
    };
  });

const TestWebhookSchema = z.object({
  url: z.string().url().max(2000),
  method: z.enum(["GET", "POST"]),
  secret: z.string().max(500).optional().or(z.literal("")),
});

export const testWebhook = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => TestWebhookSchema.parse(input))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const urlCheck = isPublicHttpsUrl(data.url);
    if (!urlCheck.ok) {
      return { ok: false, status: 0, body: "", error: `URL respins: ${urlCheck.reason}` };
    }
    const samplePayload = {
      lead_id: 0,
      name: "Test Lead",
      phone: "+37300000000",
      location: "Chișinău",
      service_type: "Demolări",
      message: "Acesta este un test din admin panel.",
      page_url: "https://individualconstruct.md/test",
      source: "test",
      created_at: new Date().toISOString(),
    };
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      let res: Response;
      if (data.method === "POST") {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        const bodyString = JSON.stringify(samplePayload);
        if (data.secret) {
          headers["X-Webhook-Secret"] = data.secret;
          headers["X-Webhook-Signature"] =
            "sha256=" + createHmac("sha256", data.secret).update(bodyString).digest("hex");
        }
        res = await fetch(data.url, {
          method: "POST",
          headers,
          body: bodyString,
          signal: controller.signal,
        });
      } else {
        const qs = new URLSearchParams();
        for (const [k, v] of Object.entries(samplePayload)) {
          if (v != null) qs.append(k, String(v));
        }
        if (data.secret) qs.append("secret", data.secret);
        const sep = data.url.includes("?") ? "&" : "?";
        res = await fetch(`${data.url}${sep}${qs.toString()}`, {
          method: "GET",
          signal: controller.signal,
        });
      }
      const body = (await res.text()).slice(0, 4000);
      return { ok: res.ok, status: res.status, body, error: null as string | null };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        body: "",
        error: err instanceof Error ? err.message : String(err),
      };
    } finally {
      clearTimeout(timeout);
    }
  });
