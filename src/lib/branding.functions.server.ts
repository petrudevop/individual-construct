import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { query } from "./db.server";

// ---- Public ----
export const getPublicBranding = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { rows } = await query(
      `SELECT site_name, site_tagline, logo_url, favicon_url, blog_enabled, blog_title
         FROM settings WHERE id = 1 LIMIT 1`,
    );
    return rows[0] ?? {};
  } catch { return {}; }
});

// ---- Admin: get branding ----
export const getBranding = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { rows } = await query(
      `SELECT site_name, site_tagline, logo_url, favicon_url,
              blog_enabled, blog_title, blog_description
         FROM settings WHERE id = 1 LIMIT 1`,
    );
    return rows[0] ?? {};
  });

const BrandingSchema = z.object({
  site_name: z.string().max(100).optional(),
  site_tagline: z.string().max(255).optional().nullable(),
  logo_url: z.string().max(2000).optional().nullable(),
  favicon_url: z.string().max(2000).optional().nullable(),
  blog_enabled: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
  blog_title: z.string().max(255).optional(),
  blog_description: z.string().max(1000).optional().nullable(),
});

export const saveBranding = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => BrandingSchema.parse(i))
  .handler(async ({ data }) => {
    await query(
      `UPDATE settings SET site_name=$1, site_tagline=$2, logo_url=$3, favicon_url=$4,
         blog_enabled=$5, blog_title=$6, blog_description=$7 WHERE id=1`,
      [
        data.site_name || "Individual Construct",
        data.site_tagline || null,
        data.logo_url || null,
        data.favicon_url || null,
        data.blog_enabled ? 1 : 0,
        data.blog_title || "Blog",
        data.blog_description || null,
      ],
    );
    return { ok: true };
  });
