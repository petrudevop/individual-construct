import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { query } from "./db.server";

// ---- Public: get tracking config for frontend injection ----
export const getPublicTracking = createServerFn({ method: "GET" }).handler(async () => {
  const { rows } = await query(
    `SELECT gtm_id, ga4_id, fb_pixel_id, tiktok_pixel_id,
            custom_head_scripts, custom_body_scripts,
            site_verification_google, site_verification_bing
       FROM settings WHERE id = 1 LIMIT 1`,
  );
  return rows[0] ?? null;
});

// ---- Public: get seo settings for a page ----
export const getPublicSeoPage = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ page_key: z.string().max(100) }).parse(input))
  .handler(async ({ data }) => {
    const { rows } = await query(
      `SELECT * FROM seo_pages WHERE page_key = $1 LIMIT 1`,
      [data.page_key],
    );
    return rows[0] ?? null;
  });

// ---- Admin: get tracking settings ----
const TrackingSchema = z.object({
  gtm_id: z.string().max(50).optional().nullable(),
  ga4_id: z.string().max(50).optional().nullable(),
  fb_pixel_id: z.string().max(100).optional().nullable(),
  tiktok_pixel_id: z.string().max(100).optional().nullable(),
  custom_head_scripts: z.string().max(10000).optional().nullable(),
  custom_body_scripts: z.string().max(10000).optional().nullable(),
  site_verification_google: z.string().max(200).optional().nullable(),
  site_verification_bing: z.string().max(200).optional().nullable(),
});

export const getTrackingSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { rows } = await query(
      `SELECT gtm_id, ga4_id, fb_pixel_id, tiktok_pixel_id,
              custom_head_scripts, custom_body_scripts,
              site_verification_google, site_verification_bing
         FROM settings WHERE id = 1`,
    );
    return rows[0] ?? {};
  });

export const saveTrackingSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => TrackingSchema.parse(i))
  .handler(async ({ data }) => {
    await query(
      `UPDATE settings SET
         gtm_id = $1, ga4_id = $2, fb_pixel_id = $3, tiktok_pixel_id = $4,
         custom_head_scripts = $5, custom_body_scripts = $6,
         site_verification_google = $7, site_verification_bing = $8
       WHERE id = 1`,
      [
        data.gtm_id || null,
        data.ga4_id || null,
        data.fb_pixel_id || null,
        data.tiktok_pixel_id || null,
        data.custom_head_scripts || null,
        data.custom_body_scripts || null,
        data.site_verification_google || null,
        data.site_verification_bing || null,
      ],
    );
    return { ok: true };
  });

// ---- Admin: SEO pages management ----
const SeoPageSchema = z.object({
  page_key: z.string().min(1).max(100),
  seo_title: z.string().max(255).optional().nullable(),
  seo_description: z.string().max(500).optional().nullable(),
  og_title: z.string().max(255).optional().nullable(),
  og_description: z.string().max(500).optional().nullable(),
  og_image: z.string().max(2000).optional().nullable(),
  canonical_url: z.string().max(2000).optional().nullable(),
  schema_json: z.string().max(10000).optional().nullable(),
  noindex: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
});

export const listSeoPages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { rows } = await query(`SELECT * FROM seo_pages ORDER BY page_key ASC`);
    return rows;
  });

export const upsertSeoPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => SeoPageSchema.parse(i))
  .handler(async ({ data }) => {
    await query(
      `INSERT INTO seo_pages (page_key, seo_title, seo_description, og_title, og_description, og_image, canonical_url, schema_json, noindex)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON DUPLICATE KEY UPDATE
         seo_title = VALUES(seo_title),
         seo_description = VALUES(seo_description),
         og_title = VALUES(og_title),
         og_description = VALUES(og_description),
         og_image = VALUES(og_image),
         canonical_url = VALUES(canonical_url),
         schema_json = VALUES(schema_json),
         noindex = VALUES(noindex)`,
      [
        data.page_key,
        data.seo_title || null,
        data.seo_description || null,
        data.og_title || null,
        data.og_description || null,
        data.og_image || null,
        data.canonical_url || null,
        data.schema_json || null,
        data.noindex ? 1 : 0,
      ],
    );
    return { ok: true };
  });
