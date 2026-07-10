-- Partners & collaborators (homepage marquee)

CREATE TABLE IF NOT EXISTS partners (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  logo TEXT,
  website_url TEXT,
  sort_order INTEGER DEFAULT 0,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_partners_published ON partners(published);
CREATE INDEX IF NOT EXISTS idx_partners_sort ON partners(sort_order);

INSERT INTO partners (id, name, logo, website_url, sort_order, published)
VALUES
  ('partner-p1', 'Sunrise Africa', NULL, NULL, 1, true),
  ('partner-p2', 'Mezantip University', NULL, NULL, 2, true),
  ('partner-p3', 'Arba Minch University', NULL, NULL, 3, true),
  ('partner-p4', 'Nekemte', NULL, NULL, 4, true),
  ('partner-p5', 'Shashemene', NULL, NULL, 5, true),
  ('partner-p6', 'MTU University', NULL, NULL, 6, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  logo = EXCLUDED.logo,
  website_url = EXCLUDED.website_url,
  sort_order = EXCLUDED.sort_order,
  published = EXCLUDED.published,
  updated_at = CURRENT_TIMESTAMP;
