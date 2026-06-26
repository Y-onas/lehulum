-- Story Types
CREATE TABLE IF NOT EXISTS story_types (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_story_types_slug ON story_types(slug);

-- Stories
CREATE TABLE IF NOT EXISTS stories (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  excerpt TEXT,
  story_type_id VARCHAR(50) REFERENCES story_types(id),
  location_id VARCHAR(50) REFERENCES locations(id),
  author_name VARCHAR(255),
  author_role VARCHAR(100),
  author_id VARCHAR(50) REFERENCES team_members(id),
  published_date TIMESTAMP WITH TIME ZONE,
  read_time_minutes INTEGER,
  hero_image_id VARCHAR(50) REFERENCES media_assets(id),
  card_image_id VARCHAR(50) REFERENCES media_assets(id),
  is_featured BOOLEAN DEFAULT false,
  status VARCHAR(30) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled', 'archived', 'deleted')),
  patient_consent_confirmed BOOLEAN DEFAULT false,
  seo_title VARCHAR(255),
  seo_description TEXT,
  created_by VARCHAR(50) REFERENCES admin_users(id),
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  deleted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stories_slug ON stories(slug);
CREATE INDEX idx_stories_status ON stories(status);
CREATE INDEX idx_stories_featured ON stories(is_featured);
CREATE INDEX idx_stories_type ON stories(story_type_id);
CREATE INDEX idx_stories_location ON stories(location_id);
CREATE INDEX idx_stories_published_date ON stories(published_date);
CREATE INDEX idx_stories_deleted_at ON stories(deleted_at);

-- Story Topics (many-to-many)
CREATE TABLE IF NOT EXISTS story_topics (
  story_id VARCHAR(50) REFERENCES stories(id) ON DELETE CASCADE,
  topic_id VARCHAR(50) REFERENCES topics(id) ON DELETE CASCADE,
  PRIMARY KEY (story_id, topic_id)
);

-- Story Content Blocks
CREATE TABLE IF NOT EXISTS story_blocks (
  id VARCHAR(50) PRIMARY KEY,
  story_id VARCHAR(50) REFERENCES stories(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN (
    'paragraph', 
    'intro_paragraph', 
    'quote', 
    'image', 
    'video',
    'impact_numbers', 
    'donation_cta', 
    'campaign_box'
  )),
  sort_order INTEGER NOT NULL,
  data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_story_blocks_story ON story_blocks(story_id, sort_order);

-- Story Impact Stats
CREATE TABLE IF NOT EXISTS story_impact_stats (
  id VARCHAR(50) PRIMARY KEY,
  story_id VARCHAR(50) REFERENCES stories(id) ON DELETE CASCADE,
  number VARCHAR(20) NOT NULL,
  label VARCHAR(100) NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_story_impact_stats_story ON story_impact_stats(story_id, sort_order);

-- Insert default story types
INSERT INTO story_types (id, name, slug, description, icon) VALUES
  ('type_patient', 'Patient Story', 'patient-story', 'Stories of patients we have helped', 'user'),
  ('type_outreach', 'Outreach Report', 'outreach-report', 'Reports from outreach programs', 'map-pin'),
  ('type_impact', 'Impact Story', 'impact-story', 'Stories showing our impact', 'heart'),
  ('type_team', 'Team Story', 'team-story', 'Stories from our team members', 'users')
ON CONFLICT (slug) DO NOTHING;
