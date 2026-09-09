// Entry point for Phusion Passenger on Plesk.
// Uses standard Node.js http.createServer so Passenger can intercept listen().
const http = require("node:http");
const { Readable } = require("node:stream");
const path = require("node:path");
const fs = require("node:fs");

// Load and parse .env file to make sure correct DB credentials are used,
// overriding any stale env variables set in Plesk or Passenger.
try {
  const envPath = path.join(__dirname, ".env");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    for (const line of envContent.split("\n")) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("#")) {
        const idx = trimmed.indexOf("=");
        if (idx !== -1) {
          const key = trimmed.slice(0, idx).trim();
          let value = trimmed.slice(idx + 1).trim();
          if (value.startsWith('"') && value.endsWith('"')) {
            value = value.slice(1, -1);
          } else if (value.startsWith("'") && value.endsWith("'")) {
            value = value.slice(1, -1);
          }
          if (key) {
            process.env[key] = value;
          }
        }
      }
    }
    console.log("[server] Loaded environment variables from .env");
  }
} catch (err) {
  console.error("[server] Failed to load .env file:", err.message);
}

// Setează valorile DB direct — fallback garantat dacă Passenger nu transmite env vars și nu există .env
if (!process.env.DB_HOST)     process.env.DB_HOST     = "localhost";
if (!process.env.DB_PORT)     process.env.DB_PORT     = "3306";
if (!process.env.DB_USER)     process.env.DB_USER     = "admin_individual";
if (!process.env.DB_PASSWORD) process.env.DB_PASSWORD = "individual*Dev5556";
if (!process.env.DB_NAME)     process.env.DB_NAME     = "admin_individual";
if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "mysql://admin_individual:individual*Dev5556@localhost:3306/admin_individual";
if (!process.env.JWT_SECRET)  process.env.JWT_SECRET  = "0BRuzqQdrLs5e848AU4/z8arOFVGq9NRewmLdpdcu/5wj1OcO+2EqyJdcV1Z6XcH";
if (!process.env.NODE_ENV)    process.env.NODE_ENV    = "production";

async function runMigrations() {
  try {
    const mysql = require("mysql2/promise");
    
    let conn;
    if (process.env.DATABASE_URL) {
      conn = await mysql.createConnection(process.env.DATABASE_URL);
    } else {
      conn = await mysql.createConnection({
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT || "3306"),
        user: process.env.DB_USER || "admin_individual",
        password: process.env.DB_PASSWORD || "individual*Dev5556",
        database: process.env.DB_NAME || "admin_individual",
      });
    }

    // Check if the 'users' table exists. If not, initialize the whole schema first.
    const [tables] = await conn.execute("SHOW TABLES LIKE 'users'");
    if (tables.length === 0) {
      console.log("[migrations] Users table not found. Initializing database schema...");
      const schemaPath = path.join(__dirname, "supabase", "migrations", "plesk_local_schema.sql");
      if (fs.existsSync(schemaPath)) {
        const sqlContent = fs.readFileSync(schemaPath, "utf8");
        // Remove SQL comments and split by semicolons
        const lines = sqlContent.split("\n");
        let cleanedSql = "";
        for (let line of lines) {
          const idx = line.indexOf("--");
          if (idx !== -1) {
            line = line.slice(0, idx);
          }
          cleanedSql += line + "\n";
        }
        const statements = cleanedSql
          .split(";")
          .map(s => s.trim())
          .filter(s => s.length > 0);
        
        console.log(`[migrations] Running schema file: found ${statements.length} statements`);
        for (const stmt of statements) {
          try {
            await conn.execute(stmt);
          } catch (err) {
            console.error(`[migrations] Error executing statement: ${stmt.slice(0, 100)}...`, err.message);
          }
        }
        console.log("[migrations] Initial schema loaded successfully!");
      } else {
        console.error(`[migrations] Schema file not found at: ${schemaPath}`);
      }
    } else {
      console.log("[migrations] Database schema already initialized.");
    }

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
      // Branding columns
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS site_name VARCHAR(100) DEFAULT 'Individual Construct'`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS site_tagline VARCHAR(255) DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS logo_url VARCHAR(2000) DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS favicon_url VARCHAR(2000) DEFAULT NULL`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS blog_enabled TINYINT(1) NOT NULL DEFAULT 0`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS blog_title VARCHAR(255) DEFAULT 'Blog'`,
      `ALTER TABLE settings ADD COLUMN IF NOT EXISTS blog_description TEXT DEFAULT NULL`,
      // Blog tables
      `CREATE TABLE IF NOT EXISTS blog_categories (id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()), name VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL UNIQUE, description TEXT, sort_order INT NOT NULL DEFAULT 0, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
      `CREATE TABLE IF NOT EXISTS blog_posts (id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()), title VARCHAR(255) NOT NULL, slug VARCHAR(255) NOT NULL UNIQUE, excerpt TEXT, content LONGTEXT, featured_image VARCHAR(2000), category_id VARCHAR(36), tags VARCHAR(500), status ENUM('draft','published','scheduled') NOT NULL DEFAULT 'draft', published_at TIMESTAMP NULL, is_featured TINYINT(1) NOT NULL DEFAULT 0, reading_time INT DEFAULT 0, view_count INT NOT NULL DEFAULT 0, seo_title VARCHAR(70), seo_description VARCHAR(160), og_title VARCHAR(100), og_description VARCHAR(200), og_image VARCHAR(2000), canonical_url VARCHAR(2000), schema_json TEXT, noindex TINYINT(1) NOT NULL DEFAULT 0, focus_keyword VARCHAR(100), seo_score INT DEFAULT 0, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
      `INSERT IGNORE INTO blog_categories (id, name, slug, sort_order) VALUES ('cat-general-001','General','general',1),('cat-lucrari-001','Lucrări','lucrari',2),('cat-sfaturi-001','Sfaturi','sfaturi',3)`,
      // Pages (CMS)
      // Activity log
      `CREATE TABLE IF NOT EXISTS activity_log (id BIGINT AUTO_INCREMENT PRIMARY KEY, user_id VARCHAR(36), user_email VARCHAR(255), action VARCHAR(50) NOT NULL, entity_type VARCHAR(50), entity_id VARCHAR(36), entity_title VARCHAR(255), details JSON, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY idx_activity_created (created_at DESC), KEY idx_activity_user (user_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
      // Contact settings new columns
      `ALTER TABLE contact_settings ADD COLUMN IF NOT EXISTS maps_embed_url TEXT DEFAULT NULL`,
      // Homepage: stats editable
      `ALTER TABLE homepage_content ADD COLUMN IF NOT EXISTS stats_1_value VARCHAR(100) DEFAULT 'Săpături'`,
      `ALTER TABLE homepage_content ADD COLUMN IF NOT EXISTS stats_1_label VARCHAR(100) DEFAULT 'fundații & cotlovane'`,
      `ALTER TABLE homepage_content ADD COLUMN IF NOT EXISTS stats_2_value VARCHAR(100) DEFAULT 'Demolări'`,
      `ALTER TABLE homepage_content ADD COLUMN IF NOT EXISTS stats_2_label VARCHAR(100) DEFAULT 'cu utilaje proprii'`,
      `ALTER TABLE homepage_content ADD COLUMN IF NOT EXISTS stats_3_value VARCHAR(100) DEFAULT 'Pavaj & Asfalt'`,
      `ALTER TABLE homepage_content ADD COLUMN IF NOT EXISTS stats_3_label VARCHAR(100) DEFAULT 'amenajări exterioare'`,
      `ALTER TABLE homepage_content ADD COLUMN IF NOT EXISTS stats_4_value VARCHAR(100) DEFAULT 'Chișinău+'`,
      `ALTER TABLE homepage_content ADD COLUMN IF NOT EXISTS stats_4_label VARCHAR(100) DEFAULT 'rază de 40 km'`,
      // Pages (CMS)
      `CREATE TABLE IF NOT EXISTS pages (id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()), title VARCHAR(255) NOT NULL, slug VARCHAR(255) NOT NULL UNIQUE, content LONGTEXT, excerpt TEXT, featured_image VARCHAR(2000), template ENUM('default','landing','minimal') NOT NULL DEFAULT 'default', status ENUM('draft','published') NOT NULL DEFAULT 'draft', show_in_nav TINYINT(1) NOT NULL DEFAULT 0, nav_label VARCHAR(100), nav_order INT NOT NULL DEFAULT 0, parent_slug VARCHAR(255), seo_title VARCHAR(70), seo_description VARCHAR(160), og_title VARCHAR(100), og_description VARCHAR(200), og_image VARCHAR(2000), canonical_url VARCHAR(2000), schema_json TEXT, noindex TINYINT(1) NOT NULL DEFAULT 0, focus_keyword VARCHAR(100), created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
      // Update services with real work images
      `UPDATE services SET featured_image = '/media/lucrari/lucrare-02.jpg' WHERE slug = 'lucrari-de-terasament' AND (featured_image IS NULL OR featured_image = '' OR featured_image LIKE '%srv-%')`,
      `UPDATE services SET featured_image = '/media/lucrari/lucrare-03.jpg' WHERE slug = 'sapaturi-fundatii-cotlovane' AND (featured_image IS NULL OR featured_image = '' OR featured_image LIKE '%srv-%')`,
      `UPDATE services SET featured_image = '/media/lucrari/lucrare-06.jpg' WHERE slug = 'demolari' AND (featured_image IS NULL OR featured_image = '' OR featured_image LIKE '%srv-%')`,
      `UPDATE services SET featured_image = '/media/lucrari/lucrare-10.jpg' WHERE slug = 'canalizare-apeduct' AND (featured_image IS NULL OR featured_image = '' OR featured_image LIKE '%srv-%')`,
      `UPDATE services SET featured_image = '/media/lucrari/lucrare-08.jpg' WHERE slug = 'pavaje-amenajari-exterioare' AND (featured_image IS NULL OR featured_image = '' OR featured_image LIKE '%srv-%')`,
      `UPDATE services SET featured_image = '/media/lucrari/lucrare-07.jpg' WHERE slug = 'asfaltare' AND (featured_image IS NULL OR featured_image = '' OR featured_image LIKE '%srv-%')`,
      // Gallery initial seed if empty
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Săpătură cotlovan și nivelare teren', 'Pregătire teren pentru construcție cu excavator șenilat în Chișinău.', 'Săpături & Terasament', '/media/lucrari/lucrare-02.jpg', 1
       WHERE NOT EXISTS (SELECT 1 FROM gallery LIMIT 1)`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Decopertare și profilare teren', 'Lucrări de terasament și evacuare pământ vegetal.', 'Terasament', '/media/lucrari/lucrare-03.jpg', 2
       WHERE (SELECT COUNT(*) FROM gallery) = 1`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Săpături fundație casă individuală', 'Săpătură mecanică pentru fundație continuă și cuzineți.', 'Fundații', '/media/lucrari/lucrare-04.jpg', 3
       WHERE (SELECT COUNT(*) FROM gallery) = 2`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Excavare de adâncime', 'Pregătire subsol și rețele edilitare cu utilaj de mare capacitate.', 'Excavări', '/media/lucrari/lucrare-05.jpg', 4
       WHERE (SELECT COUNT(*) FROM gallery) = 3`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Demolare construcție veche și evacuare', 'Demolare controlată cu picon și încărcare directă în basculantă.', 'Demolări', '/media/lucrari/lucrare-06.jpg', 5
       WHERE (SELECT COUNT(*) FROM gallery) = 4`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Modelare și compactare platformă', 'Stabilizare strat suport și pregătire zonă parcare.', 'Terasament', '/media/lucrari/lucrare-07.jpg', 6
       WHERE (SELECT COUNT(*) FROM gallery) = 5`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Amenajare exterioară și pavaj', 'Montare borduri și așternere strat criblură pentru pavaj.', 'Pavaje & Amenajări', '/media/lucrari/lucrare-08.jpg', 7
       WHERE (SELECT COUNT(*) FROM gallery) = 6`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Platformă curte și drum de acces', 'Amenajare curte rezidențială și compactare mecanică.', 'Amenajări', '/media/lucrari/lucrare-09.jpg', 8
       WHERE (SELECT COUNT(*) FROM gallery) = 7`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Canalizare și tranșee utilități', 'Săpături pentru conducte de apă și canalizare cu miniexcavator.', 'Canalizare', '/media/lucrari/lucrare-10.jpg', 9
       WHERE (SELECT COUNT(*) FROM gallery) = 8`,
      `INSERT INTO gallery (title, description, category, image_path, sort_order)
       SELECT 'Finalizare șantier și evacuare moloz', 'Curățare completă a terenului și predare la cotă.', 'Finalizare', '/media/lucrari/lucrare-11.jpg', 10
       WHERE (SELECT COUNT(*) FROM gallery) = 9`,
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
  const CLIENT_DIR = path.join(__dirname, "dist", "client");
  const PUBLIC_DIR = path.join(__dirname, "public");

  const MIME = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    ico: "image/x-icon",
    pdf: "application/pdf",
    mp4: "video/mp4",
    webm: "video/webm",
    css: "text/css; charset=utf-8",
    js: "application/javascript; charset=utf-8",
    mjs: "application/javascript; charset=utf-8",
    json: "application/json; charset=utf-8",
    woff2: "font/woff2",
    woff: "font/woff",
    ttf: "font/ttf",
    txt: "text/plain; charset=utf-8",
  };

  const server = http.createServer(async (req, res) => {
    // 1. Serve uploaded media files & static media
    if (req.url && req.url.startsWith("/media/")) {
      const relPath = req.url.slice(7).split("?")[0];
      const filePathRoot = path.join(MEDIA_DIR, relPath);
      const filePathPublic = path.join(PUBLIC_DIR, "media", relPath);
      const targetPath = fs.existsSync(filePathRoot) ? filePathRoot : (fs.existsSync(filePathPublic) ? filePathPublic : null);

      if (targetPath) {
        try {
          const data = fs.readFileSync(targetPath);
          const ext = path.extname(targetPath).slice(1).toLowerCase();
          res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
          res.setHeader("Cache-Control", "public, max-age=2592000"); // 30 days
          res.statusCode = 200;
          res.end(data);
          return;
        } catch {
          // Fall through
        }
      }
      res.statusCode = 404;
      res.end("Not found");
      return;
    }

    // 2. Serve static assets (dist/client and public)
    const reqPath = (req.url || "/").split("?")[0];
    const isStaticAsset =
      reqPath.startsWith("/assets/") ||
      reqPath === "/favicon.ico" ||
      reqPath === "/robots.txt" ||
      reqPath === "/llms.txt" ||
      /\.(css|js|mjs|jpg|jpeg|png|gif|webp|svg|ico|pdf|woff2|woff|ttf|txt)$/i.test(reqPath);

    if (isStaticAsset) {
      const clientFilePath = path.join(CLIENT_DIR, reqPath);
      const publicFilePath = path.join(PUBLIC_DIR, reqPath);
      let targetPath = null;

      if (fs.existsSync(clientFilePath) && fs.statSync(clientFilePath).isFile()) {
        targetPath = clientFilePath;
      } else if (fs.existsSync(publicFilePath) && fs.statSync(publicFilePath).isFile()) {
        targetPath = publicFilePath;
      }

      if (targetPath) {
        try {
          const data = fs.readFileSync(targetPath);
          const ext = path.extname(targetPath).slice(1).toLowerCase();
          res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
          if (reqPath.startsWith("/assets/")) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else {
            res.setHeader("Cache-Control", "public, max-age=86400");
          }
          res.statusCode = 200;
          res.end(data);
          return;
        } catch {
          // Fall through
        }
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
