-- Distinguish auto-synced videos (from works/campaigns/stories) from manually added library entries.
ALTER TABLE videos
  ADD COLUMN IF NOT EXISTS synced_from_content BOOLEAN NOT NULL DEFAULT false;

-- Mark videos already linked through works or campaigns as content-synced.
UPDATE videos v
SET synced_from_content = true
WHERE synced_from_content = false
  AND (
    EXISTS (SELECT 1 FROM work_videos wv WHERE wv.video_id = v.id)
    OR EXISTS (SELECT 1 FROM campaign_videos cv WHERE cv.video_id = v.id)
  );

-- Mark videos referenced in active story blocks as content-synced.
UPDATE videos v
SET synced_from_content = true
WHERE synced_from_content = false
  AND EXISTS (
    SELECT 1
    FROM story_blocks sb
    INNER JOIN stories s ON s.id = sb.story_id AND s.deleted_at IS NULL
    WHERE sb.type = 'video'
      AND sb.data::text LIKE '%' || v.youtube_video_id || '%'
  );
