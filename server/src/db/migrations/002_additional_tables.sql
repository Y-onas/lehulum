-- Donation Packages
CREATE TABLE IF NOT EXISTS donation_packages (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'ETB',
  description TEXT,
  what_it_covers TEXT,
  icon VARCHAR(100),
  linked_campaign_id VARCHAR(50) REFERENCES campaigns(id),
  active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_donation_packages_slug ON donation_packages(slug);
CREATE INDEX idx_donation_packages_active ON donation_packages(active);

-- Donation Interests (until payment integration)
CREATE TABLE IF NOT EXISTS donation_interests (
  id VARCHAR(50) PRIMARY KEY,
  donor_name VARCHAR(255),
  donor_email VARCHAR(255),
  donor_phone VARCHAR(50),
  donation_type VARCHAR(30) CHECK (donation_type IN ('general', 'package', 'campaign')),
  amount DECIMAL(15, 2),
  currency VARCHAR(3) DEFAULT 'ETB',
  package_id VARCHAR(50) REFERENCES donation_packages(id),
  campaign_id VARCHAR(50) REFERENCES campaigns(id),
  message TEXT,
  status VARCHAR(30) DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'pledged', 'completed', 'canceled')),
  contacted_by VARCHAR(50) REFERENCES admin_users(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_donation_interests_status ON donation_interests(status);
CREATE INDEX idx_donation_interests_created ON donation_interests(created_at);

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  report_type VARCHAR(50),
  year INTEGER,
  summary TEXT,
  document_url TEXT,
  cover_image_id VARCHAR(50) REFERENCES media_assets(id),
  file_size_kb INTEGER,
  status VARCHAR(30) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMP WITH TIME ZONE,
  created_by VARCHAR(50) REFERENCES admin_users(id),
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reports_slug ON reports(slug);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_year ON reports(year);

-- Team Members
CREATE TABLE IF NOT EXISTS team_members (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  role VARCHAR(100),
  specialty VARCHAR(100),
  bio TEXT,
  image_id VARCHAR(50) REFERENCES media_assets(id),
  email VARCHAR(255),
  phone VARCHAR(50),
  department VARCHAR(100),
  qualifications TEXT,
  years_experience INTEGER,
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  social_links JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_team_members_slug ON team_members(slug);
CREATE INDEX idx_team_members_featured ON team_members(featured);
CREATE INDEX idx_team_members_published ON team_members(published);

-- Pages (for custom pages like About, Our Work, etc.)
CREATE TABLE IF NOT EXISTS pages (
  id VARCHAR(50) PRIMARY KEY,
  page_key VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  content_blocks JSONB,
  seo_title VARCHAR(255),
  seo_description TEXT,
  status VARCHAR(30) DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_pages_page_key ON pages(page_key);
CREATE INDEX idx_pages_slug ON pages(slug);
CREATE INDEX idx_pages_status ON pages(status);

-- Site Settings
CREATE TABLE IF NOT EXISTS site_settings (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'global',
  organization_name VARCHAR(255),
  logo_media_id VARCHAR(50) REFERENCES media_assets(id),
  primary_color VARCHAR(7),
  email VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  social_links JSONB,
  youtube_channel VARCHAR(255),
  footer_text TEXT,
  newsletter_text TEXT,
  seo_defaults JSONB,
  updated_by VARCHAR(50) REFERENCES admin_users(id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Contact Submissions
CREATE TABLE IF NOT EXISTS contact_submissions (
  id VARCHAR(50) PRIMARY KEY,
  full_name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  reason VARCHAR(100),
  message TEXT,
  status VARCHAR(30) DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved', 'archived')),
  assigned_to VARCHAR(50) REFERENCES admin_users(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_contact_submissions_status ON contact_submissions(status);
CREATE INDEX idx_contact_submissions_created ON contact_submissions(created_at);

-- Outreach Requests
CREATE TABLE IF NOT EXISTS outreach_requests (
  id VARCHAR(50) PRIMARY KEY,
  town VARCHAR(255),
  region VARCHAR(100),
  contact_person VARCHAR(255),
  phone VARCHAR(50),
  email VARCHAR(255),
  main_need TEXT,
  expected_patients INTEGER,
  message TEXT,
  status VARCHAR(30) DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'accepted', 'declined', 'archived')),
  assigned_to VARCHAR(50) REFERENCES admin_users(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_outreach_requests_status ON outreach_requests(status);
CREATE INDEX idx_outreach_requests_created ON outreach_requests(created_at);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(50) PRIMARY KEY,
  actor_id VARCHAR(50) REFERENCES admin_users(id),
  actor_email VARCHAR(255),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(50),
  before_data JSONB,
  after_data JSONB,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- FAQ Items
CREATE TABLE IF NOT EXISTS faq_items (
  id VARCHAR(50) PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category VARCHAR(100),
  sort_order INTEGER DEFAULT 0,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_faq_items_category ON faq_items(category);
CREATE INDEX idx_faq_items_published ON faq_items(published);
