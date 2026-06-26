-- Roles and Permissions
CREATE TABLE IF NOT EXISTS roles (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permissions (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  group_name VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id VARCHAR(50) REFERENCES roles(id) ON DELETE CASCADE,
  permission_id VARCHAR(100) REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- Admin Users
CREATE TABLE IF NOT EXISTS admin_users (
  id VARCHAR(50) PRIMARY KEY,
  clerk_user_id VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  role_id VARCHAR(50) REFERENCES roles(id),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'invited', 'suspended', 'deleted')),
  created_by VARCHAR(50),
  last_login_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_users_clerk_id ON admin_users(clerk_user_id);
CREATE INDEX idx_admin_users_email ON admin_users(email);
CREATE INDEX idx_admin_users_status ON admin_users(status);

-- Topics
CREATE TABLE IF NOT EXISTS topics (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  color VARCHAR(7),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_topics_slug ON topics(slug);

-- Locations
CREATE TABLE IF NOT EXISTS locations (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  region VARCHAR(100),
  description TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_locations_slug ON locations(slug);
CREATE INDEX idx_locations_featured ON locations(featured);

-- Media Assets
CREATE TABLE IF NOT EXISTS media_assets (
  id VARCHAR(50) PRIMARY KEY,
  cloudinary_public_id VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  secure_url TEXT NOT NULL,
  resource_type VARCHAR(20) DEFAULT 'image',
  format VARCHAR(20),
  width INTEGER,
  height INTEGER,
  bytes BIGINT,
  alt_text TEXT,
  caption TEXT,
  credit VARCHAR(255),
  folder VARCHAR(255),
  tags TEXT[],
  uploaded_by VARCHAR(50) REFERENCES admin_users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_media_cloudinary_id ON media_assets(cloudinary_public_id);
CREATE INDEX idx_media_folder ON media_assets(folder);
CREATE INDEX idx_media_tags ON media_assets USING GIN(tags);

-- Articles
CREATE TABLE IF NOT EXISTS articles (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  excerpt TEXT,
  hero_image_id VARCHAR(50) REFERENCES media_assets(id),
  hero_video_url TEXT,
  article_type VARCHAR(50),
  location_id VARCHAR(50) REFERENCES locations(id),
  author_name VARCHAR(255),
  author_role VARCHAR(100),
  publish_date TIMESTAMP WITH TIME ZONE,
  status VARCHAR(30) DEFAULT 'draft' CHECK (status IN (
    'draft', 'ready_for_review', 'needs_changes', 'medical_review', 
    'approved', 'scheduled', 'published', 'archived'
  )),
  featured BOOLEAN DEFAULT false,
  patient_consent_confirmed BOOLEAN DEFAULT false,
  medical_reviewed BOOLEAN DEFAULT false,
  privacy_reviewed BOOLEAN DEFAULT false,
  seo_title VARCHAR(255),
  seo_description TEXT,
  created_by VARCHAR(50) REFERENCES admin_users(id),
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_featured ON articles(featured);
CREATE INDEX idx_articles_location ON articles(location_id);
CREATE INDEX idx_articles_publish_date ON articles(publish_date);

-- Article Topics (many-to-many)
CREATE TABLE IF NOT EXISTS article_topics (
  article_id VARCHAR(50) REFERENCES articles(id) ON DELETE CASCADE,
  topic_id VARCHAR(50) REFERENCES topics(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, topic_id)
);

-- Article Blocks
CREATE TABLE IF NOT EXISTS article_blocks (
  id VARCHAR(50) PRIMARY KEY,
  article_id VARCHAR(50) REFERENCES articles(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  sort_order INTEGER NOT NULL,
  data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_article_blocks_article ON article_blocks(article_id, sort_order);

-- Videos
CREATE TABLE IF NOT EXISTS videos (
  id VARCHAR(50) PRIMARY KEY,
  youtube_url TEXT NOT NULL,
  youtube_video_id VARCHAR(20) NOT NULL,
  thumbnail_url TEXT,
  title VARCHAR(500),
  description TEXT,
  caption TEXT,
  category VARCHAR(100),
  location_id VARCHAR(50) REFERENCES locations(id),
  consent_confirmed BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT false,
  created_by VARCHAR(50) REFERENCES admin_users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_videos_youtube_id ON videos(youtube_video_id);
CREATE INDEX idx_videos_featured ON videos(featured);
CREATE INDEX idx_videos_published ON videos(published);

-- Works/Missions
CREATE TABLE IF NOT EXISTS works (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  location_id VARCHAR(50) REFERENCES locations(id),
  date_started DATE,
  date_completed DATE,
  summary TEXT,
  description TEXT,
  hero_image_id VARCHAR(50) REFERENCES media_assets(id),
  services_provided JSONB,
  patients_screened INTEGER,
  consultations_completed INTEGER,
  referrals_made INTEGER,
  procedures_supported INTEGER,
  status VARCHAR(30) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused', 'archived')),
  featured BOOLEAN DEFAULT false,
  created_by VARCHAR(50) REFERENCES admin_users(id),
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CHECK (date_started IS NULL OR date_completed IS NULL OR date_completed >= date_started)
);
CREATE INDEX idx_works_status ON works(status);
CREATE INDEX idx_works_featured ON works(featured);
CREATE INDEX idx_works_location ON works(location_id);

-- Work Videos (many-to-many)
CREATE TABLE IF NOT EXISTS work_videos (
  work_id VARCHAR(50) REFERENCES works(id) ON DELETE CASCADE,
  video_id VARCHAR(50) REFERENCES videos(id) ON DELETE CASCADE,
  PRIMARY KEY (work_id, video_id)
);

-- Campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  summary TEXT,
  description TEXT,
  hero_image_id VARCHAR(50) REFERENCES media_assets(id),
  location_id VARCHAR(50) REFERENCES locations(id),
  goal_amount DECIMAL(15, 2),
  raised_amount_manual DECIMAL(15, 2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'ETB',
  status VARCHAR(30) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'archived')),
  start_date DATE,
  end_date DATE,
  featured BOOLEAN DEFAULT false,
  created_by VARCHAR(50) REFERENCES admin_users(id),
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CHECK (start_date IS NULL OR end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX idx_campaigns_slug ON campaigns(slug);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_featured ON campaigns(featured);

-- Campaign Blocks (similar to article blocks for campaign pages)
CREATE TABLE IF NOT EXISTS campaign_blocks (
  id VARCHAR(50) PRIMARY KEY,
  campaign_id VARCHAR(50) REFERENCES campaigns(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  sort_order INTEGER NOT NULL,
  data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_campaign_blocks_campaign ON campaign_blocks(campaign_id, sort_order);

-- Campaign Videos
CREATE TABLE IF NOT EXISTS campaign_videos (
  campaign_id VARCHAR(50) REFERENCES campaigns(id) ON DELETE CASCADE,
  video_id VARCHAR(50) REFERENCES videos(id) ON DELETE CASCADE,
  PRIMARY KEY (campaign_id, video_id)
);
