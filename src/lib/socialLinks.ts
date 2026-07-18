import type { SocialLinkInput } from '@/lib/api-errors';

export const SOCIAL_PLATFORM_OPTIONS = [
  { id: 'facebook', label: 'Facebook' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'twitter', label: 'Twitter / X' },
  { id: 'tiktok', label: 'TikTok' },
] as const;

export type SocialPlatformId = (typeof SOCIAL_PLATFORM_OPTIONS)[number]['id'];

export function getSocialPlatformLabel(platform: string): string {
  const match = SOCIAL_PLATFORM_OPTIONS.find((option) => option.id === platform.toLowerCase());
  if (match) return match.label;
  return platform.charAt(0).toUpperCase() + platform.slice(1);
}

/** Trim and ensure http(s) prefix only — never rewrite host, path, or query params. */
export function normalizeSocialUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '#') return '';

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed.replace(/^\/+/, '')}`;
}

export function socialRecordToLinks(record?: Record<string, string> | null): SocialLinkInput[] {
  if (!record || typeof record !== 'object') return [];

  return Object.entries(record)
    .filter(([platform, url]) => platform.trim() && String(url || '').trim() && String(url).trim() !== '#')
    .map(([platform, url]) => ({
      platform: platform.toLowerCase(),
      url: String(url).trim(),
    }));
}

export function socialLinksToRecord(links: SocialLinkInput[]): Record<string, string> {
  const record: Record<string, string> = {};

  links.forEach((link) => {
    const platform = link.platform.trim().toLowerCase();
    const url = normalizeSocialUrl(link.url);
    if (platform && url) {
      record[platform] = url;
    }
  });

  return record;
}

export function getActiveSocialLinks(record?: Record<string, string> | null): Array<{ platform: string; url: string; label: string }> {
  return socialRecordToLinks(record).map((link) => ({
    platform: link.platform,
    url: normalizeSocialUrl(link.url),
    label: getSocialPlatformLabel(link.platform),
  }));
}

export function defaultSocialLinkRows(): SocialLinkInput[] {
  return SOCIAL_PLATFORM_OPTIONS.map((option) => ({
    platform: option.id,
    url: '',
  }));
}

export function mergeSocialLinkRows(record?: Record<string, string> | null): SocialLinkInput[] {
  const byPlatform = new Map<string, string>();

  if (record && typeof record === 'object') {
    for (const [platform, url] of Object.entries(record)) {
      const key = platform.trim().toLowerCase();
      const value = String(url || '').trim();
      if (key && value && value !== '#') {
        byPlatform.set(key, value);
      }
    }
  }

  return SOCIAL_PLATFORM_OPTIONS.map((option) => ({
    platform: option.id,
    url: byPlatform.get(option.id) || '',
  }));
}
