import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { query } from "./db.server";

// ---- Public: get page by slug ----
export const getPublicPage = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => z.object({ slug: z.string().max(255) }).parse(i))
  .handler(async ({ data }) => {
    try {
      const { rows } = await query(
        `SELECT * FROM pages WHERE slug = $1 AND status = 'published' LIMIT 1`,
        [data.slug],
      );
      return rows[0] ?? null;
    } catch { return null; }
  });

// ---- Public: nav pages ----
export const getNavPages = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { rows } = await query(
      `SELECT id, title, slug, nav_label, nav_order, parent_slug
         FROM pages
        WHERE status = 'published' AND show_in_nav = 1
        ORDER BY nav_order ASC`,
    );
    return rows;
  } catch { return []; }
});

// ---- Admin: list all pages ----
export const listPages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { rows } = await query(
      `SELECT id, title, slug, status, template, show_in_nav, nav_order, created_at, updated_at
         FROM pages ORDER BY nav_order ASC, created_at DESC`,
    );
    return rows;
  });

// ---- Admin: get single page ----
export const getPage = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string() }).parse(i))
  .handler(async ({ data }) => {
    const { rows } = await query(`SELECT * FROM pages WHERE id = $1 LIMIT 1`, [data.id]);
    return rows[0] ?? null;
  });

// ---- Admin: upsert page ----
const PageSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(255),
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/, "Slug: litere mici, cifre și -"),
  content: z.string().max(500000).optional().nullable(),
  excerpt: z.string().max(500).optional().nullable(),
  featured_image: z.string().max(2000).optional().nullable(),
  template: z.enum(["default", "landing", "minimal"]).optional(),
  status: z.enum(["draft", "published"]).optional(),
  show_in_nav: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
  nav_label: z.string().max(100).optional().nullable(),
  nav_order: z.number().int().optional(),
  parent_slug: z.string().max(255).optional().nullable(),
  seo_title: z.string().max(70).optional().nullable(),
  seo_description: z.string().max(160).optional().nullable(),
  og_title: z.string().max(100).optional().nullable(),
  og_description: z.string().max(200).optional().nullable(),
  og_image: z.string().max(2000).optional().nullable(),
  canonical_url: z.string().max(2000).optional().nullable(),
  schema_json: z.string().max(20000).optional().nullable(),
  noindex: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
  focus_keyword: z.string().max(100).optional().nullable(),
});

export const upsertPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => PageSchema.parse(i))
  .handler(async ({ data }) => {
    const fields = {
      title: data.title,
      slug: data.slug,
      content: data.content ?? null,
      excerpt: data.excerpt ?? null,
      featured_image: data.featured_image ?? null,
      template: data.template ?? "default",
      status: data.status ?? "draft",
      show_in_nav: data.show_in_nav ? 1 : 0,
      nav_label: data.nav_label ?? null,
      nav_order: data.nav_order ?? 0,
      parent_slug: data.parent_slug ?? null,
      seo_title: data.seo_title ?? null,
      seo_description: data.seo_description ?? null,
      og_title: data.og_title ?? null,
      og_description: data.og_description ?? null,
      og_image: data.og_image ?? null,
      canonical_url: data.canonical_url ?? null,
      schema_json: data.schema_json ?? null,
      noindex: data.noindex ? 1 : 0,
      focus_keyword: data.focus_keyword ?? null,
    };

    if (data.id) {
      const sets = Object.keys(fields).map((k, i) => `${k}=$${i + 1}`).join(", ");
      await query(
        `UPDATE pages SET ${sets} WHERE id=$${Object.keys(fields).length + 1}`,
        [...Object.values(fields), data.id],
      );
      return { ok: true, id: data.id };
    }

    const cols = Object.keys(fields).join(", ");
    const vals = Object.keys(fields).map((_, i) => `$${i + 1}`).join(", ");
    const { rows } = await query(
      `INSERT INTO pages (${cols}) VALUES (${vals}) RETURNING id`,
      Object.values(fields),
    );
    return { ok: true, id: rows[0]?.id };
  });

export const deletePage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string() }).parse(i))
  .handler(async ({ data }) => {
    await query(`DELETE FROM pages WHERE id = $1`, [data.id]);
    return { ok: true };
  });
