// Entry point for Phusion Passenger on Plesk.
// Uses standard Node.js http.createServer so Passenger can intercept listen().
const http = require("node:http");
const { Readable } = require("node:stream");
const path = require("node:path");

// Setează valorile DB direct — fallback garantat dacă Passenger nu transmite env vars
if (!process.env.DB_HOST)     process.env.DB_HOST     = "localhost";
if (!process.env.DB_PORT)     process.env.DB_PORT     = "3306";
if (!process.env.DB_USER)     process.env.DB_USER     = "indiviual";
if (!process.env.DB_PASSWORD) process.env.DB_PASSWORD = "Quq032cs0DIx#mlir";
if (!process.env.DB_NAME)     process.env.DB_NAME     = "admin_indiiual";
if (!process.env.JWT_SECRET)  process.env.JWT_SECRET  = "0BRuzqQdrLs5e848AU4/z8arOFVGq9NRewmLdpdcu/5wj1OcO+2EqyJdcV1Z6XcH";
if (!process.env.NODE_ENV)    process.env.NODE_ENV    = "production";

async function runMigrations() {
  try {
    const mysql = require("mysql2/promise");
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "3306"),
      user: process.env.DB_USER || "indiviual",
      password: process.env.DB_PASSWORD || "Quq032cs0DIx#mlir",
      database: process.env.DB_NAME || "admin_indiiual",
    });

    const migrations = [
      // Tracking columns
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS gtm_id VARCHAR(50) DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS ga4_id VARCHAR(50) DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS fb_pixel_id VARCHAR(100) DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS tiktok_pixel_id VARCHAR(100) DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS custom_head_scripts TEXT DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS custom_body_scripts TEXT DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS site_verification_google VARCHAR(200) DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS site_verification_bing VARCHAR(200) DEFAULT NULL`,
      // SEO columns
      `ALTER TABLE seo_pages ADD COLUMN IF NOT EXISTS schema_json TEXT DEFAULT NULL`,
      `ALTER TABLE seo_pages ADD COLUMN IF NOT EXISTS noindex TINYINT(1) NOT NULL DEFAULT 0`,
    ];

    for (const sql of migrations) {
      try { await conn.execute(sql); } catch { /* column already exists */ }
    }

    await conn.end();
    console.log("[migrations] OK");
  } catch (err) {
    console.error("[migrations] Failed (non-fatal):", err.message);
  }
}

async function main() {
  await runMigrations();

  const mod = await import("./dist/server/server.js");
  const app = mod.default;

  if (!app || typeof app.fetch !== "function") {
    throw new Error(
      "dist/server/server.js must export { default: { fetch } }. Run: npm run build:plesk"
    );
  }

  const fs = require("node:fs");
  const MEDIA_DIR = path.join(__dirname, "media");
  const MIME = { jpg:"image/jpeg", jpeg:"image/jpeg", png:"image/png", gif:"image/gif", webp:"image/webp", svg:"image/svg+xml", ico:"image/x-icon", pdf:"application/pdf" };

  const server = http.createServer(async (req, res) => {
    // Serve uploaded media files directly — survives npm run build
    if (req.url && req.url.startsWith("/media/")) {
      const filePath = path.join(MEDIA_DIR, req.url.slice(7));
      try {
        const data = fs.readFileSync(filePath);
        const ext = path.extname(filePath).slice(1).toLowerCase();
        res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
        res.setHeader("Cache-Control", "public, max-age=2592000"); // 30 zile
        res.statusCode = 200;
        res.end(data);
        return;
      } catch {
        res.statusCode = 404;
        res.end("Not found");
        return;
      }
    }

    try {
      const proto =
        ((req.headers["x-forwarded-proto"] || "") + "").split(",")[0].trim() ||
        "https";
      const host =
        req.headers["x-forwarded-host"] || req.headers["host"] || "localhost";
      const url = `${proto}://${host}${req.url || "/"}`;

      const headers = new Headers();
      for (const [key, val] of Object.entries(req.headers)) {
        if (val != null)
          headers.set(key, Array.isArray(val) ? val.join(", ") : String(val));
      }

      const hasBody = req.method !== "GET" && req.method !== "HEAD";
      const webRequest = new Request(url, {
        method: req.method || "GET",
        headers,
        ...(hasBody ? { body: Readable.toWeb(req), duplex: "half" } : {}),
      });

      const webResponse = await app.fetch(webRequest, {}, {});

      res.statusCode = webResponse.status;
      webResponse.headers.forEach((value, key) => res.setHeader(key, value));

      if (webResponse.body) {
        Readable.fromWeb(webResponse.body).pipe(res);
      } else {
        res.end();
      }
    } catch (err) {
      console.error("[server] Request error:", err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end("Internal Server Error");
      }
    }
  });

  const port = parseInt(process.env.PORT || "3000", 10);
  server.listen(port, () => {
    console.log(`[server] Listening on port ${port}`);
  });
}

main().catch((err) => {
  console.error("[server] Fatal startup error:", err);
  process.exit(1);
});
