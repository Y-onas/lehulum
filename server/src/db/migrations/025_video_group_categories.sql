-- Backfill video categories from content linkage for clearer public grouping.

UPDATE videos v
SET category = 'work'
WHERE (v.category IS NULL OR TRIM(v.category) = '')
  AND EXISTS (SELECT 1 FROM work_videos wv WHERE wv.video_id = v.id);

UPDATE videos v
SET category = 'campaign'
WHERE (v.category IS NULL OR TRIM(v.category) = '')
  AND EXISTS (SELECT 1 FROM campaign_videos cv WHERE cv.video_id = v.id);

UPDATE videos v
SET category = 'story'
WHERE (v.category IS NULL OR TRIM(v.category) = '')
  AND EXISTS (
    SELECT 1
    FROM story_blocks sb
    INNER JOIN stories s ON s.id = sb.story_id AND s.deleted_at IS NULL
    WHERE sb.type = 'video'
      AND sb.data::text LIKE '%' || v.youtube_video_id || '%'
  );

UPDATE videos v
SET category = 'other'
WHERE v.is_standalone = true
  AND (v.category IS NULL OR TRIM(v.category) = '');
