import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { query } from "./db.server";

function getPublicDir() {
  const bundleDir = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(bundleDir, "../../../public");
}

// ---- robots.txt ----
export const getRobotsTxt = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    try {
      const content = await readFile(path.join(getPublicDir(), "robots.txt"), "utf8");
      return { content };
    } catch {
      return { content: "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\n\nSitemap: https://individual.mdn.md/sitemap.xml\n" };
    }
  });

export const saveRobotsTxt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ content: z.string().max(10000) }).parse(i))
  .handler(async ({ data }) => {
    await writeFile(path.join(getPublicDir(), "robots.txt"), data.content, "utf8");
    return { ok: true };
  });

// ---- llms.txt ----
export const getLlmsTxt = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    try {
      const content = await readFile(path.join(getPublicDir(), "llms.txt"), "utf8");
      return { content, exists: true };
    } catch {
      return { content: "", exists: false };
    }
  });

export const saveLlmsTxt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ content: z.string().max(20000) }).parse(i))
  .handler(async ({ data }) => {
    await writeFile(path.join(getPublicDir(), "llms.txt"), data.content, "utf8");
    return { ok: true };
  });

// ---- Global SEO settings ----
const GlobalSeoSchema = z.object({
  site_name: z.string().max(100).optional(),
  title_separator: z.string().max(10).optional(),
  default_og_image: z.string().max(2000).optional().nullable(),
  site_url: z.string().max(500).optional(),
});

export const getGlobalSeo = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    try {
      const { rows } = await query(
        `SELECT company_name, primary_color FROM settings WHERE id = 1 LIMIT 1`,
      );
      return rows[0] ?? {};
    } catch {
      return {};
    }
  });

// ---- Per-page SEO ----
export const listSeoPages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { rows } = await query(`SELECT * FROM seo_pages ORDER BY page_key ASC`);
    return rows;
  });

const SeoPageSchema = z.object({
  page_key: z.string().min(1).max(100),
  seo_title: z.string().max(70).optional().nullable(),
  seo_description: z.string().max(160).optional().nullable(),
  og_title: z.string().max(100).optional().nullable(),
  og_description: z.string().max(200).optional().nullable(),
  og_image: z.string().max(2000).optional().nullable(),
  canonical_url: z.string().max(2000).optional().nullable(),
  schema_json: z.string().max(20000).optional().nullable(),
  noindex: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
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
        data.page_key, data.seo_title || null, data.seo_description || null,
        data.og_title || null, data.og_description || null, data.og_image || null,
        data.canonical_url || null, data.schema_json || null,
        data.noindex ? 1 : 0,
      ],
    );
    return { ok: true };
  });

// ---- SEO Checklist (public URLs check) ----
export const getSeoChecklist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const publicDir = getPublicDir();
    const checks = await Promise.allSettled([
      readFile(path.join(publicDir, "robots.txt"), "utf8"),
      readFile(path.join(publicDir, "llms.txt"), "utf8"),
      readFile(path.join(publicDir, "favicon.ico")),
    ]);
    return {
      robots_txt: checks[0].status === "fulfilled",
      llms_txt: checks[1].status === "fulfilled",
      favicon: checks[2].status === "fulfilled",
    };
  });
