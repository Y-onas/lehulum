-- Add project type support for works/programs
ALTER TABLE works
ADD COLUMN IF NOT EXISTS project_type VARCHAR(120);

UPDATE works
SET project_type = 'Mission'
WHERE project_type IS NULL;

ALTER TABLE works
ALTER COLUMN project_type SET DEFAULT 'Mission';

