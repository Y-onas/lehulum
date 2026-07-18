export const VIDEO_GROUPS = ['work', 'story', 'campaign', 'other'] as const;

export type VideoGroup = (typeof VIDEO_GROUPS)[number];

export type VideoGroupFilter = 'all' | VideoGroup;

export const VIDEO_GROUP_LABELS: Record<VideoGroup, string> = {
  work: 'Work',
  story: 'Story',
  campaign: 'Campaign',
  other: 'Others',
};

export const VIDEO_GROUP_TABS: { value: VideoGroupFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'work', label: VIDEO_GROUP_LABELS.work },
  { value: 'story', label: VIDEO_GROUP_LABELS.story },
  { value: 'campaign', label: VIDEO_GROUP_LABELS.campaign },
  { value: 'other', label: VIDEO_GROUP_LABELS.other },
];

export function normalizeVideoGroup(
  value?: string | null,
  fallback?: string | null,
): VideoGroup {
  const normalized = (value || fallback)?.trim().toLowerCase();
  if (normalized === 'work' || normalized === 'story' || normalized === 'campaign') {
    return normalized;
  }
  if (normalized?.includes('campaign')) return 'campaign';
  if (normalized?.includes('story')) return 'story';
  if (normalized?.includes('work')) return 'work';
  return 'other';
}

export function getVideoGroup(video: { videoGroup?: string; category?: string }): VideoGroup {
  return normalizeVideoGroup(video.videoGroup, video.category);
}

export function getVideoGroupLabel(group: VideoGroup): string {
  return VIDEO_GROUP_LABELS[group];
}

export function filterVideosByGroup<T extends { videoGroup?: string; category?: string }>(
  videos: T[],
  group: VideoGroupFilter,
): T[] {
  if (group === 'all') return videos;
  return videos.filter((video) => getVideoGroup(video) === group);
}

export function groupVideosByCategory<T extends { videoGroup?: string; category?: string }>(
  videos: T[],
): Record<VideoGroup, T[]> {
  return VIDEO_GROUPS.reduce(
    (groups, group) => {
      groups[group] = videos.filter((video) => getVideoGroup(video) === group);
      return groups;
    },
    {} as Record<VideoGroup, T[]>,
  );
}
