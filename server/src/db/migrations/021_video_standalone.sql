-- Distinguish admin-created standalone videos from content-synced videos
ALTER TABLE videos
  ADD COLUMN IF NOT EXISTS is_standalone BOOLEAN NOT NULL DEFAULT false;
