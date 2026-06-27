-- Team departments taxonomy (manageable in admin like topics/locations)

CREATE TABLE IF NOT EXISTS team_departments (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_team_departments_slug ON team_departments(slug);
CREATE INDEX IF NOT EXISTS idx_team_departments_sort ON team_departments(sort_order);

ALTER TABLE team_members
  ADD COLUMN IF NOT EXISTS department_id VARCHAR(50) REFERENCES team_departments(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_team_members_department_id ON team_members(department_id);

INSERT INTO team_departments (id, name, slug, description, sort_order)
VALUES
  ('dept-ent', 'ENT Specialists', 'ent-specialists', 'Clinical ENT specialists and surgeons', 1),
  ('dept-nurses', 'Nurses', 'nurses', 'Nursing and clinical support staff', 2),
  ('dept-outreach', 'Outreach Coordinators', 'outreach-coordinators', 'Community outreach and field coordination', 3),
  ('dept-media', 'Media and Storytelling', 'media-and-storytelling', 'Communications, media, and patient stories', 4),
  ('dept-ops', 'Operations', 'operations', 'Operations and program administration', 5),
  ('dept-advisors', 'Advisors', 'advisors', 'Medical and organizational advisors', 6)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  updated_at = CURRENT_TIMESTAMP;

UPDATE team_members tm
SET department_id = td.id
FROM team_departments td
WHERE tm.department_id IS NULL
  AND tm.department IS NOT NULL
  AND LOWER(TRIM(tm.department)) = LOWER(TRIM(td.name));

UPDATE team_members
SET department_id = 'dept-ops'
WHERE department_id IS NULL
  AND (department IS NULL OR TRIM(department) = '');
