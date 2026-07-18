export function normalizeSocialUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '#') return '';

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed.replace(/^\/+/, '')}`;
}

export function sanitizeSocialLinksRecord(input?: Record<string, string> | null): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [platform, url] of Object.entries(input || {})) {
    const key = platform.trim().toLowerCase();
    const normalized = normalizeSocialUrl(String(url || ''));
    if (!key || !normalized) continue;

    try {
      const parsed = new URL(normalized);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
      result[key] = normalized;
    } catch {
      // skip invalid URLs
    }
  }

  return result;
}

export function socialLinksToRecord(
  links: Array<{ platform: string; url: string }>,
): Record<string, string> {
  const record: Record<string, string> = {};

  for (const link of links) {
    const key = link.platform.trim().toLowerCase();
    const normalized = normalizeSocialUrl(link.url);
    if (!key || !normalized) continue;

    try {
      new URL(normalized);
      record[key] = normalized;
    } catch {
      // skip invalid URLs
    }
  }

  return record;
}
