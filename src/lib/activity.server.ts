import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { query } from "./db.server";

export type ActivityAction =
  | "create" | "update" | "delete" | "publish" | "draft"
  | "login" | "logout" | "upload";

export type EntityType =
  | "page" | "blog_post" | "service" | "location" | "gallery"
  | "lead" | "settings" | "user" | "branding" | "seo" | "tracking";

/** Log an activity — call from any server function */
export async function logActivity(params: {
  userId?: string;
  userEmail?: string;
  action: ActivityAction;
  entityType?: EntityType;
  entityId?: string;
  entityTitle?: string;
  details?: Record<string, unknown>;
}) {
  try {
    await query(
      `INSERT INTO activity_log
         (user_id, user_email, action, entity_type, entity_id, entity_title, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        params.userId ?? null,
        params.userEmail ?? null,
        params.action,
        params.entityType ?? null,
        params.entityId ?? null,
        params.entityTitle ?? null,
        params.details ? JSON.stringify(params.details) : null,
      ],
    );
  } catch {
    // Non-fatal — logging should never crash the app
  }
}

/** Admin: get recent activity */
export const getActivityLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) =>
    z.object({ limit: z.number().int().min(1).max(200).optional() }).parse(i),
  )
  .handler(async ({ data }) => {
    const { rows } = await query(
      `SELECT * FROM activity_log ORDER BY created_at DESC LIMIT $1`,
      [data?.limit ?? 50],
    );
    return rows;
  });

/** Admin: get stats for dashboard */
export const getDashboardFull = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const [services, locations, gallery, newLeads, totalLeads,
           lastLead, pages, blogPosts, recentActivity] = await Promise.all([
      query(`SELECT COUNT(*)::int AS cnt FROM services WHERE is_active = true`),
      query(`SELECT COUNT(*)::int AS cnt FROM locations WHERE is_active = true`),
      query(`SELECT COUNT(*)::int AS cnt FROM gallery WHERE is_active = true`),
      query(`SELECT COUNT(*)::int AS cnt FROM leads WHERE status = 'Nou'`),
      query(`SELECT COUNT(*)::int AS cnt FROM leads`),
      query(`SELECT created_at FROM leads ORDER BY created_at DESC LIMIT 1`),
      query(`SELECT COUNT(*)::int AS cnt FROM pages WHERE status = 'published'`).catch(() => ({ rows: [{ cnt: 0 }] })),
      query(`SELECT COUNT(*)::int AS cnt FROM blog_posts WHERE status = 'published'`).catch(() => ({ rows: [{ cnt: 0 }] })),
      query(`SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 10`).catch(() => ({ rows: [] })),
    ]);
    return {
      servicesCount: services.rows[0]?.cnt ?? 0,
      locationsCount: locations.rows[0]?.cnt ?? 0,
      galleryCount: gallery.rows[0]?.cnt ?? 0,
      newLeadsCount: newLeads.rows[0]?.cnt ?? 0,
      totalLeadsCount: totalLeads.rows[0]?.cnt ?? 0,
      lastLeadAt: lastLead.rows[0]?.created_at ?? null,
      pagesCount: pages.rows[0]?.cnt ?? 0,
      blogPostsCount: blogPosts.rows[0]?.cnt ?? 0,
      recentActivity: recentActivity.rows,
    };
  });

/** Public contact settings */
export const getPublicContactSettings = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { rows } = await query(`SELECT * FROM contact_settings WHERE id = 1 LIMIT 1`);
    return rows[0] ?? null;
  } catch { return null; }
});

/** Admin: save contact settings */
const ContactSchema = z.object({
  phone_primary: z.string().max(50).optional(),
  phone_secondary: z.string().max(50).optional().nullable(),
  email: z.string().email().max(255).optional(),
  address: z.string().max(255).optional(),
  working_hours: z.string().max(255).optional(),
  whatsapp_number: z.string().max(50).optional().nullable(),
  facebook_url: z.string().max(500).optional().nullable(),
  instagram_url: z.string().max(500).optional().nullable(),
  tiktok_url: z.string().max(500).optional().nullable(),
  google_maps_url: z.string().max(2000).optional().nullable(),
  maps_embed_url: z.string().max(2000).optional().nullable(),
});

export const saveContactSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => ContactSchema.parse(i))
  .handler(async ({ context, data }) => {
    await query(
      `UPDATE contact_settings SET
         phone_primary=$1, phone_secondary=$2, email=$3, address=$4,
         working_hours=$5, whatsapp_number=$6, facebook_url=$7,
         instagram_url=$8, tiktok_url=$9, google_maps_url=$10, maps_embed_url=$11
       WHERE id=1`,
      [
        data.phone_primary ?? null, data.phone_secondary ?? null,
        data.email ?? null, data.address ?? null,
        data.working_hours ?? null, data.whatsapp_number ?? null,
        data.facebook_url ?? null, data.instagram_url ?? null,
        data.tiktok_url ?? null, data.google_maps_url ?? null,
        data.maps_embed_url ?? null,
      ],
    );
    await logActivity({
      userId: context.userId,
      action: "update",
      entityType: "settings",
      entityTitle: "Contact Settings",
    });
    return { ok: true };
  });

export const getContactSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { rows } = await query(`SELECT * FROM contact_settings WHERE id = 1 LIMIT 1`);
    return rows[0] ?? {};
  });
