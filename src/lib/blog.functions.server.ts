import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { query } from "./db.server";

// ---- Public ----
export const getPublicBlogPosts = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { rows } = await query(
      `SELECT p.id, p.title, p.slug, p.excerpt, p.featured_image,
              p.published_at, p.reading_time, p.is_featured, p.tags,
              c.name AS category_name, c.slug AS category_slug
         FROM blog_posts p
         LEFT JOIN blog_categories c ON c.id = p.category_id
        WHERE p.status = 'published' AND (p.published_at IS NULL OR p.published_at <= NOW())
        ORDER BY p.published_at DESC, p.created_at DESC
        LIMIT 50`,
    );
    return rows;
  } catch { return []; }
});

export const getPublicBlogPost = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => z.object({ slug: z.string() }).parse(i))
  .handler(async ({ data }) => {
    try {
      const { rows } = await query(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
           FROM blog_posts p
           LEFT JOIN blog_categories c ON c.id = p.category_id
          WHERE p.slug = $1 AND p.status = 'published'
          LIMIT 1`,
        [data.slug],
      );
      if (rows[0]) {
        await query(`UPDATE blog_posts SET view_count = view_count + 1 WHERE id = $1`, [rows[0].id]);
      }
      return rows[0] ?? null;
    } catch { return null; }
  });

// ---- Admin: list ----
export const listBlogPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { rows } = await query(
      `SELECT p.id, p.title, p.slug, p.status, p.published_at, p.is_featured,
              p.seo_score, p.view_count, p.created_at,
              c.name AS category_name
         FROM blog_posts p
         LEFT JOIN blog_categories c ON c.id = p.category_id
        ORDER BY p.created_at DESC`,
    );
    return rows;
  });

export const listBlogCategories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { rows } = await query(`SELECT * FROM blog_categories ORDER BY sort_order ASC`);
    return rows;
  });

export const getBlogPost = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string() }).parse(i))
  .handler(async ({ data }) => {
    const { rows } = await query(`SELECT * FROM blog_posts WHERE id = $1 LIMIT 1`, [data.id]);
    return rows[0] ?? null;
  });

// ---- Admin: upsert ----
const BlogPostSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(255),
  slug: z.string().min(1).max(255),
  excerpt: z.string().max(500).optional().nullable(),
  content: z.string().max(200000).optional().nullable(),
  featured_image: z.string().max(2000).optional().nullable(),
  category_id: z.string().optional().nullable(),
  tags: z.string().max(500).optional().nullable(),
  status: z.enum(["draft", "published", "scheduled"]).optional(),
  published_at: z.string().optional().nullable(),
  is_featured: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
  noindex: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
  seo_title: z.string().max(70).optional().nullable(),
  seo_description: z.string().max(160).optional().nullable(),
  og_title: z.string().max(100).optional().nullable(),
  og_description: z.string().max(200).optional().nullable(),
  og_image: z.string().max(2000).optional().nullable(),
  canonical_url: z.string().max(2000).optional().nullable(),
  schema_json: z.string().max(20000).optional().nullable(),
  focus_keyword: z.string().max(100).optional().nullable(),
  seo_score: z.number().int().min(0).max(100).optional(),
});

export const upsertBlogPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => BlogPostSchema.parse(i))
  .handler(async ({ data }) => {
    const words = (data.content || "").replace(/<[^>]+>/g, "").split(/\s+/).filter(Boolean).length;
    const reading_time = Math.max(1, Math.ceil(words / 200));

    if (data.id) {
      await query(
        `UPDATE blog_posts SET title=$1, slug=$2, excerpt=$3, content=$4, featured_image=$5,
           category_id=$6, tags=$7, status=$8, published_at=$9, is_featured=$10,
           seo_title=$11, seo_description=$12, og_title=$13, og_description=$14,
           og_image=$15, canonical_url=$16, schema_json=$17, noindex=$18,
           focus_keyword=$19, seo_score=$20, reading_time=$21
         WHERE id=$22`,
        [data.title, data.slug, data.excerpt||null, data.content||null, data.featured_image||null,
         data.category_id||null, data.tags||null, data.status||"draft",
         data.published_at||null, data.is_featured?1:0,
         data.seo_title||null, data.seo_description||null, data.og_title||null,
         data.og_description||null, data.og_image||null, data.canonical_url||null,
         data.schema_json||null, data.noindex?1:0,
         data.focus_keyword||null, data.seo_score||0, reading_time, data.id],
      );
      return { ok: true, id: data.id };
    }

    const { rows } = await query(
      `INSERT INTO blog_posts (title, slug, excerpt, content, featured_image, category_id, tags,
         status, published_at, is_featured, seo_title, seo_description, og_title, og_description,
         og_image, canonical_url, schema_json, noindex, focus_keyword, seo_score, reading_time)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
       RETURNING id`,
      [data.title, data.slug, data.excerpt||null, data.content||null, data.featured_image||null,
       data.category_id||null, data.tags||null, data.status||"draft",
       data.published_at||null, data.is_featured?1:0,
       data.seo_title||null, data.seo_description||null, data.og_title||null,
       data.og_description||null, data.og_image||null, data.canonical_url||null,
       data.schema_json||null, data.noindex?1:0,
       data.focus_keyword||null, data.seo_score||0, reading_time],
    );
    return { ok: true, id: rows[0]?.id };
  });

export const deleteBlogPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string() }).parse(i))
  .handler(async ({ data }) => {
    await query(`DELETE FROM blog_posts WHERE id = $1`, [data.id]);
    return { ok: true };
  });

// ---- Helpers ----
export function calcSeoScore(params: {
  title: string; seo_title?: string; seo_description?: string;
  content?: string; focus_keyword?: string; slug?: string;
}): number {
  let score = 0;
  const kw = (params.focus_keyword || "").toLowerCase().trim();
  const title = (params.seo_title || params.title || "").toLowerCase();
  const desc = (params.seo_description || "").toLowerCase();
  const content = (params.content || "").replace(/<[^>]+>/g, "").toLowerCase();
  const slug = (params.slug || "").toLowerCase();

  if (params.seo_title && params.seo_title.length >= 30 && params.seo_title.length <= 60) score += 15;
  else if (params.seo_title) score += 8;
  if (params.seo_description && params.seo_description.length >= 120 && params.seo_description.length <= 155) score += 15;
  else if (params.seo_description) score += 8;
  if (kw) {
    if (title.includes(kw)) score += 15;
    if (desc.includes(kw)) score += 10;
    if (slug.includes(kw)) score += 10;
    const kwDensity = content ? (content.split(kw).length - 1) / (content.split(" ").length) * 100 : 0;
    if (kwDensity >= 0.5 && kwDensity <= 2.5) score += 15;
    else if (kwDensity > 0) score += 7;
  }
  const words = content.split(/\s+/).filter(Boolean).length;
  if (words >= 600) score += 10;
  else if (words >= 300) score += 5;
  if (params.featured_image !== undefined) score += 5;
  if (params.seo_title && params.seo_description && (kw || params.slug)) score += 5;

  return Math.min(100, score);
}
