import { createServerFn } from "@tanstack/react-start";
import { query } from "./db.server";

export const getPublicGallery = createServerFn({ method: "GET" }).handler(async () => {
  const { rows } = await query(
    `SELECT id, title, description, category, image_path FROM gallery WHERE is_active = true ORDER BY sort_order ASC LIMIT 24`
  );
  return rows;
});
