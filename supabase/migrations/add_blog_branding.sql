-- =========================================================================
-- Branding columns for settings table
-- =========================================================================
ALTER TABLE settings
  ADD COLUMN IF NOT EXISTS site_name VARCHAR(100) DEFAULT 'Individual Construct',
  ADD COLUMN IF NOT EXISTS site_tagline VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS logo_url VARCHAR(2000) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS favicon_url VARCHAR(2000) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS blog_enabled TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS blog_title VARCHAR(255) DEFAULT 'Blog',
  ADD COLUMN IF NOT EXISTS blog_description TEXT DEFAULT NULL;

-- =========================================================================
-- Blog categories
-- =========================================================================
CREATE TABLE IF NOT EXISTS blog_categories (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================================
-- Blog posts
-- =========================================================================
CREATE TABLE IF NOT EXISTS blog_posts (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  excerpt TEXT,
  content LONGTEXT,
  featured_image VARCHAR(2000),
  category_id VARCHAR(36),
  tags VARCHAR(500),
  status ENUM('draft','published','scheduled') NOT NULL DEFAULT 'draft',
  published_at TIMESTAMP NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  reading_time INT DEFAULT 0,
  view_count INT NOT NULL DEFAULT 0,
  -- SEO
  seo_title VARCHAR(70),
  seo_description VARCHAR(160),
  og_title VARCHAR(100),
  og_description VARCHAR(200),
  og_image VARCHAR(2000),
  canonical_url VARCHAR(2000),
  schema_json TEXT,
  noindex TINYINT(1) NOT NULL DEFAULT 0,
  -- Focus keyword & SEO score
  focus_keyword VARCHAR(100),
  seo_score INT DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_blog_posts_status (status),
  KEY idx_blog_posts_published (published_at DESC),
  KEY idx_blog_posts_slug (slug),
  CONSTRAINT fk_blog_category FOREIGN KEY (category_id) REFERENCES blog_categories (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default category
INSERT IGNORE INTO blog_categories (id, name, slug, sort_order) VALUES
  ('cat-general-001', 'General', 'general', 1),
  ('cat-lucrari-001', 'Lucrări', 'lucrari', 2),
  ('cat-sfaturi-001', 'Sfaturi', 'sfaturi', 3);
