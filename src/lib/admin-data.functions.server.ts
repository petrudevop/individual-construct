import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { query } from "./db.server";
import { hashPassword } from "./auth.server";
import { isSafeHref } from "./safe-url";

const safeLink = (max = 500) =>
  z.string().min(1).max(max).refine(isSafeHref, {
    message: "Linkurile trebuie să înceapă cu https://, http://, /, #, mailto: sau tel:",
  });

async function assertAdmin(userId: string) {
  const { rows } = await query(
    `SELECT role FROM user_roles WHERE user_id = $1 AND role = 'admin' LIMIT 1`,
    [userId],
  );
  if (rows.length === 0) throw new Error("Forbidden: admin role required");
}

// ---------------- LEADS ----------------

export const listLeads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { rows } = await query(
      `SELECT * FROM leads ORDER BY created_at DESC LIMIT 500`,
    );
    return rows;
  });

const UpdateLeadSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["Nou", "In lucru", "Contactat", "Inchis"]),
});
export const updateLeadStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => UpdateLeadSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    await query(`UPDATE leads SET status = $1 WHERE id = $2`, [data.status, data.id]);
    return { ok: true };
  });

const DeleteLeadSchema = z.object({ id: z.number().int().positive() });
export const deleteLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => DeleteLeadSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    await query(`DELETE FROM leads WHERE id = $1`, [data.id]);
    return { ok: true };
  });

// ---------------- SERVICES / LOCATIONS / GALLERY lists ----------------

export const listServices = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { rows } = await query(`SELECT * FROM services ORDER BY sort_order ASC`);
    return rows;
  });

export const listLocations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { rows } = await query(`SELECT * FROM locations ORDER BY sort_order ASC`);
    return rows;
  });

export const listGallery = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { rows } = await query(`SELECT * FROM gallery ORDER BY sort_order ASC`);
    return rows;
  });

// ---------------- TOGGLE ACTIVE ----------------

const ALLOWED_TABLES = ["services", "locations", "gallery"] as const;

const ToggleSchema = z.object({
  table: z.enum(ALLOWED_TABLES),
  id: z.string().uuid(),
  is_active: z.union([z.boolean(), z.number()]).transform(Boolean),
});
export const toggleActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => ToggleSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    if (!ALLOWED_TABLES.includes(data.table)) {
      throw new Error("Invalid table name");
    }
    await query(
      `UPDATE ${data.table} SET is_active = $1 WHERE id = $2`,
      [data.is_active, data.id],
    );
    return { ok: true };
  });

// ---------------- GALLERY CRUD ----------------

const UpsertGallerySchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().max(200).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  category: z.string().max(100).nullable().optional(),
  image_path: z.string().min(1).max(2000),
  is_active: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
  sort_order: z.number().int().optional(),
});
export const upsertGallery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => UpsertGallerySchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const title = data.title ?? null;
    const description = data.description ?? null;
    const category = data.category ?? null;
    const is_active = data.is_active ?? true;
    const sort_order = data.sort_order ?? 0;

    if (data.id) {
      await query(
        `UPDATE gallery
            SET title = $1, description = $2, category = $3,
                image_path = $4, is_active = $5, sort_order = $6
          WHERE id = $7`,
        [title, description, category, data.image_path, is_active, sort_order, data.id],
      );
      return { ok: true, id: data.id };
    }

    const { rows } = await query(
      `INSERT INTO gallery (title, description, category, image_path, is_active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [title, description, category, data.image_path, is_active, sort_order],
    );
    return { ok: true, id: rows[0].id };
  });

const DeleteGallerySchema = z.object({
  id: z.string().uuid(),
  image_path: z.string().optional(),
});
export const deleteGalleryItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => DeleteGallerySchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    await query(`DELETE FROM gallery WHERE id = $1`, [data.id]);

    if (data.image_path && (data.image_path.includes("/media/") || data.image_path.includes("/uploads/"))) {
      try {
        const marker = data.image_path.includes("/media/") ? "/media/" : "/uploads/";
        const idx = data.image_path.indexOf(marker);
        const relative = data.image_path.slice(idx + 1);
        const bundleDir2 = path.dirname(fileURLToPath(import.meta.url));
        const appRoot2 = path.resolve(bundleDir2, "../../../");
        // Support both old /uploads/ and new /media/ paths
        const abs = data.image_path.includes("/media/")
          ? path.join(appRoot2, relative)
          : path.join(appRoot2, "dist", "client", relative);
        await unlink(abs);
      } catch {
        // file may not exist — ignore
      }
    }

    return { ok: true };
  });

// ---------------- USERS (admin management) ----------------

export const listAdminUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { rows } = await query(
      `SELECT u.id AS user_id, u.email, ur.id AS role_id, ur.role, u.created_at
         FROM users u
         JOIN user_roles ur ON ur.user_id = u.id`,
    );
    return rows.map((r) => ({
      roleId: r.role_id,
      userId: r.user_id,
      email: r.email ?? "(necunoscut)",
      role: r.role as string,
      createdAt: r.created_at ?? null,
    }));
  });

const CreateAdminSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
});
export const createAdminUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => CreateAdminSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const passwordHash = await hashPassword(data.password);
    const { rows } = await query(
      `INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id`,
      [data.email.toLowerCase().trim(), passwordHash],
    );
    const userId = rows[0].id;
    await query(
      `INSERT INTO user_roles (user_id, role) VALUES ($1, 'admin')`,
      [userId],
    );
    return { ok: true, userId };
  });

const DeleteUserSchema = z.object({ userId: z.string().uuid() });
export const deleteAdminUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => DeleteUserSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    if (data.userId === context.userId) throw new Error("Nu te poți șterge pe tine.");

    const { rows: countRows } = await query(
      `SELECT COUNT(*)::int AS cnt FROM user_roles WHERE role = 'admin'`,
    );
    if ((countRows[0]?.cnt ?? 0) <= 1) {
      throw new Error("Trebuie să rămână cel puțin un admin.");
    }

    await query(`DELETE FROM user_roles WHERE user_id = $1`, [data.userId]);
    await query(`DELETE FROM users WHERE id = $1`, [data.userId]);
    return { ok: true };
  });

// ---------------- FILE UPLOAD (save to disk) ----------------

const UploadSchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().min(1).max(200),
  base64Data: z.string().min(1),
  folder: z.enum(["gallery", "services", "content"]).optional(),
});
export const createImageUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => UploadSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const ext = (data.filename.split(".").pop() || "jpg")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 8) || "jpg";
    const folder = data.folder ?? "gallery";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const relativePath = `media/${folder}/${safeName}`;
    // Save outside dist/ → survives npm run build
    // Bundle is at dist/server/assets/ → go up 3 levels to app root
    const bundleDir = path.dirname(fileURLToPath(import.meta.url));
    const appRoot = path.resolve(bundleDir, "../../../");
    const absoluteDir = path.join(appRoot, "media", folder);
    await mkdir(absoluteDir, { recursive: true });
    const absolutePath = path.join(absoluteDir, safeName);
    const buffer = Buffer.from(data.base64Data, "base64");
    await writeFile(absolutePath, buffer);
    return { publicUrl: `/${relativePath}` };
  });

// ---------------- SERVICES CRUD ----------------

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || `srv-${Date.now()}`
  );
}

const UpsertServiceSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1).max(200),
  slug: z.string().max(120).optional(),
  short_description: z.string().max(500).nullable().optional(),
  long_description: z.string().max(5000).nullable().optional(),
  featured_image: z.string().max(2000).nullable().optional(),
  icon: z.string().max(100).nullable().optional(),
  is_active: z.union([z.boolean(), z.number()]).transform(Boolean).optional(),
  sort_order: z.number().int().optional(),
});
export const upsertService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => UpsertServiceSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const slug = data.slug?.trim() || slugify(data.title);
    const short_description = data.short_description ?? null;
    const long_description = data.long_description ?? null;
    const featured_image = data.featured_image ?? null;
    const icon = data.icon ?? null;
    const is_active = data.is_active ?? true;
    const sort_order = data.sort_order ?? 0;

    if (data.id) {
      await query(
        `UPDATE services
            SET title = $1, slug = $2, short_description = $3,
                long_description = $4, featured_image = $5, icon = $6,
                is_active = $7, sort_order = $8
          WHERE id = $9`,
        [data.title, slug, short_description, long_description, featured_image, icon, is_active, sort_order, data.id],
      );
      return { ok: true, id: data.id };
    }

    const { rows } = await query(
      `INSERT INTO services (title, slug, short_description, long_description, featured_image, icon, is_active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [data.title, slug, short_description, long_description, featured_image, icon, is_active, sort_order],
    );
    return { ok: true, id: rows[0].id };
  });

const DeleteServiceSchema = z.object({ id: z.string().uuid() });
export const deleteService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => DeleteServiceSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    await query(`DELETE FROM services WHERE id = $1`, [data.id]);
    return { ok: true };
  });

// ---------------- HOMEPAGE CONTENT ----------------

export const getHomepageContent = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.userId);
    const { rows } = await query(
      `SELECT * FROM homepage_content WHERE id = 1`,
    );
    return rows[0] ?? null;
  });

const UpsertHomepageSchema = z.object({
  hero_title: z.string().min(1).max(500),
  hero_subtitle: z.string().min(1).max(2000),
  hero_image: z.string().max(2000).nullable().optional(),
  hero_primary_button_text: z.string().min(1).max(100),
  hero_primary_button_link: safeLink(),
  hero_secondary_button_text: z.string().min(1).max(100),
  hero_secondary_button_link: safeLink(),
  intro_title: z.string().min(1).max(500),
  intro_text: z.string().min(1).max(3000),
  intro_image: z.string().max(2000).nullable().optional(),
  process_title: z.string().min(1).max(300),
  process_subtitle: z.string().min(1).max(2000),
  final_cta_title: z.string().min(1).max(500),
  final_cta_text: z.string().min(1).max(2000),
  final_cta_button_text: z.string().min(1).max(100),
  final_cta_button_link: safeLink(),
  about_title: z.string().min(1).max(500),
  about_text: z.string().min(1).max(3000),
  about_image: z.string().max(2000).nullable().optional(),
  about_stat1_label: z.string().min(1).max(100),
  about_stat1_value: z.string().min(1).max(200),
  about_stat2_label: z.string().min(1).max(100),
  about_stat2_value: z.string().min(1).max(200),
});
export const upsertHomepageContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => UpsertHomepageSchema.parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.userId);
    const hero_image = data.hero_image ?? null;
    const intro_image = data.intro_image ?? null;
    const about_image = data.about_image ?? null;

    await query(
      `UPDATE homepage_content SET
         hero_title = $1, hero_subtitle = $2, hero_image = $3,
         hero_primary_button_text = $4, hero_primary_button_link = $5,
         hero_secondary_button_text = $6, hero_secondary_button_link = $7,
         intro_title = $8, intro_text = $9, intro_image = $10,
         process_title = $11, process_subtitle = $12,
         final_cta_title = $13, final_cta_text = $14,
         final_cta_button_text = $15, final_cta_button_link = $16,
         about_title = $17, about_text = $18, about_image = $19,
         about_stat1_label = $20, about_stat1_value = $21,
         about_stat2_label = $22, about_stat2_value = $23
       WHERE id = 1`,
      [
        data.hero_title,
        data.hero_subtitle,
        hero_image,
        data.hero_primary_button_text,
        data.hero_primary_button_link,
        data.hero_secondary_button_text,
        data.hero_secondary_button_link,
        data.intro_title,
        data.intro_text,
        intro_image,
        data.process_title,
        data.process_subtitle,
        data.final_cta_title,
        data.final_cta_text,
        data.final_cta_button_text,
        data.final_cta_button_link,
        data.about_title,
        data.about_text,
        about_image,
        data.about_stat1_label,
        data.about_stat1_value,
        data.about_stat2_label,
        data.about_stat2_value,
      ],
    );
    return { ok: true };
  });

// ---------------- PUBLIC (no-auth) read for site ----------------

export const getPublicSiteContent = createServerFn({ method: "GET" }).handler(
  async () => {
    const [homepageResult, servicesResult] = await Promise.all([
      query(`SELECT * FROM homepage_content WHERE id = 1`),
      query(
        `SELECT id, title, short_description, long_description, featured_image, icon, sort_order
           FROM services
          WHERE is_active = true
          ORDER BY sort_order ASC`,
      ),
    ]);
    return {
      homepage: homepageResult.rows[0] ?? null,
      services: servicesResult.rows,
    };
  },
);
