-- Brand motto and updated tagline
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS motto TEXT;

UPDATE site_settings
SET
  tagline = 'Access to Excellence',
  motto = COALESCE(motto, 'African for African')
WHERE id = 'global';
