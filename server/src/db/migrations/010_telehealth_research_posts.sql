-- Dedicated Tele Health content (separate from stories)
CREATE TABLE IF NOT EXISTS tele_health_posts (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  excerpt TEXT,
  summary TEXT,
  access_info TEXT,
  contact_email VARCHAR(255),
  hero_image_id VARCHAR(50) REFERENCES media_assets(id),
  card_image_id VARCHAR(50) REFERENCES media_assets(id),
  author_name VARCHAR(255),
  author_role VARCHAR(100),
  location_id VARCHAR(50) REFERENCES locations(id),
  published_date TIMESTAMP WITH TIME ZONE,
  read_time_minutes INTEGER,
  status VARCHAR(30) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN DEFAULT false,
  seo_title VARCHAR(255),
  seo_description TEXT,
  content_blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by VARCHAR(50) REFERENCES admin_users(id),
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  deleted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tele_health_posts_slug ON tele_health_posts(slug);
CREATE INDEX IF NOT EXISTS idx_tele_health_posts_status ON tele_health_posts(status);
CREATE INDEX IF NOT EXISTS idx_tele_health_posts_deleted_at ON tele_health_posts(deleted_at);

-- Dedicated Research content (separate from stories)
CREATE TABLE IF NOT EXISTS research_posts (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  excerpt TEXT,
  summary TEXT,
  methodology TEXT,
  findings_summary TEXT,
  publication_url TEXT,
  hero_image_id VARCHAR(50) REFERENCES media_assets(id),
  card_image_id VARCHAR(50) REFERENCES media_assets(id),
  author_name VARCHAR(255),
  author_role VARCHAR(100),
  location_id VARCHAR(50) REFERENCES locations(id),
  published_date TIMESTAMP WITH TIME ZONE,
  read_time_minutes INTEGER,
  status VARCHAR(30) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN DEFAULT false,
  seo_title VARCHAR(255),
  seo_description TEXT,
  content_blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by VARCHAR(50) REFERENCES admin_users(id),
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  deleted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_research_posts_slug ON research_posts(slug);
CREATE INDEX IF NOT EXISTS idx_research_posts_status ON research_posts(status);
CREATE INDEX IF NOT EXISTS idx_research_posts_deleted_at ON research_posts(deleted_at);
