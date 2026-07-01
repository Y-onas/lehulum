-- Support YouTube and TikTok in the shared videos library
ALTER TABLE videos
  ADD COLUMN IF NOT EXISTS platform VARCHAR(20) NOT NULL DEFAULT 'youtube';

ALTER TABLE videos
  DROP CONSTRAINT IF EXISTS videos_platform_check;

ALTER TABLE videos
  ADD CONSTRAINT videos_platform_check CHECK (platform IN ('youtube', 'tiktok'));

ALTER TABLE videos
  ALTER COLUMN youtube_video_id TYPE VARCHAR(32);

CREATE UNIQUE INDEX IF NOT EXISTS idx_videos_platform_external_id
  ON videos (platform, youtube_video_id);
