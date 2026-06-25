-- About page & branding fields for site_settings
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS tagline TEXT,
  ADD COLUMN IF NOT EXISTS mission_statement TEXT,
  ADD COLUMN IF NOT EXISTS vision TEXT,
  ADD COLUMN IF NOT EXISTS about_history TEXT,
  ADD COLUMN IF NOT EXISTS values TEXT[];

UPDATE site_settings
SET
  tagline = COALESCE(tagline, 'Pan-African Health Support'),
  mission_statement = COALESCE(
    mission_statement,
    'To bring specialist ENT care to underserved communities across Africa — with dignity, transparency, and medical excellence.'
  ),
  vision = COALESCE(
    vision,
    'An Africa where no person suffers from untreated ear, nose, or throat conditions because of distance, cost, or lack of specialists.'
  ),
  about_history = COALESCE(
    about_history,
    'Lehulum Pan-African Health Support was founded by African health professionals who saw how ENT conditions — especially hearing loss — go untreated in rural and peri-urban communities. What began as occasional screening trips has grown into mobile clinics, surgical camps, and training programs across multiple regions.'
  ),
  values = COALESCE(
    values,
    ARRAY[
      'Patient dignity',
      'Medical integrity',
      'Community partnership',
      'Transparency',
      'Sustainable access'
    ]::TEXT[]
  )
WHERE id = 'global';
