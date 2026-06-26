-- Enforce valid date ranges on works and campaigns
ALTER TABLE works DROP CONSTRAINT IF EXISTS works_date_range_check;
ALTER TABLE works ADD CONSTRAINT works_date_range_check
  CHECK (date_started IS NULL OR date_completed IS NULL OR date_completed >= date_started);

ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS campaigns_date_range_check;
ALTER TABLE campaigns ADD CONSTRAINT campaigns_date_range_check
  CHECK (start_date IS NULL OR end_date IS NULL OR end_date >= start_date);
