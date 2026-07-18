export const VIDEO_GROUPS = ['work', 'story', 'campaign', 'other'] as const;

export type VideoGroup = (typeof VIDEO_GROUPS)[number];

export const VIDEO_GROUP_LABELS: Record<VideoGroup, string> = {
  work: 'Work',
  story: 'Story',
  campaign: 'Campaign',
  other: 'Others',
};

/** SQL expression (alias `v`) that resolves a video into work | story | campaign | other. */
export const VIDEO_GROUP_SQL = `
  CASE
    WHEN EXISTS (SELECT 1 FROM work_videos wv WHERE wv.video_id = v.id) THEN 'work'
    WHEN EXISTS (SELECT 1 FROM campaign_videos cv WHERE cv.video_id = v.id) THEN 'campaign'
    WHEN EXISTS (
      SELECT 1
      FROM story_blocks sb
      INNER JOIN stories s ON s.id = sb.story_id AND s.deleted_at IS NULL
      WHERE sb.type = 'video'
        AND sb.data::text LIKE '%' || v.youtube_video_id || '%'
    ) THEN 'story'
    WHEN LOWER(TRIM(COALESCE(v.category, ''))) IN ('work', 'story', 'campaign') THEN LOWER(TRIM(v.category))
    WHEN LOWER(TRIM(COALESCE(v.category, ''))) LIKE '%campaign%' THEN 'campaign'
    WHEN LOWER(TRIM(COALESCE(v.category, ''))) LIKE '%story%' THEN 'story'
    WHEN LOWER(TRIM(COALESCE(v.category, ''))) LIKE '%work%' THEN 'work'
    ELSE 'other'
  END
`;

export function normalizeVideoGroup(value?: string | null): VideoGroup {
  const normalized = value?.trim().toLowerCase();
  if (normalized === 'work' || normalized === 'story' || normalized === 'campaign') {
    return normalized;
  }
  if (normalized?.includes('campaign')) return 'campaign';
  if (normalized?.includes('story')) return 'story';
  if (normalized?.includes('work')) return 'work';
  return 'other';
}

export function isVideoGroup(value: string): value is VideoGroup {
  return VIDEO_GROUPS.includes(value as VideoGroup);
}
