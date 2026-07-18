-- USD → ETB exchange rate for donation package conversion (Chapa charges in ETB)
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS usd_to_etb_rate NUMERIC(12, 4),
  ADD COLUMN IF NOT EXISTS usd_to_etb_source VARCHAR(20) DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS usd_to_etb_updated_at TIMESTAMPTZ;

UPDATE site_settings
SET
  usd_to_etb_rate = COALESCE(usd_to_etb_rate, 160),
  usd_to_etb_source = COALESCE(usd_to_etb_source, 'manual'),
  usd_to_etb_updated_at = COALESCE(usd_to_etb_updated_at, CURRENT_TIMESTAMP)
WHERE id = 'global';
