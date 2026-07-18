export const DEFAULT_FOOTER_LINKS = [
  { label: 'Our Work', href: '/our-work' },
  { label: 'Stories', href: '/stories' },
  { label: 'Videos', href: '/videos' },
  { label: 'Contact', href: '/contact' },
] as const;

export const DEFAULT_FOOTER_MARQUEE_WORDS = [
  'Pan-Africanism',
  'Campaign',
  'Hearing',
  'Care',
  'Outreach',
  'Community',
  'Hope',
  'Health',
] as const;

export type FooterLinkData = { label: string; href: string };

export function mergeFooterLinks(raw: unknown): FooterLinkData[] {
  if (!Array.isArray(raw)) return DEFAULT_FOOTER_LINKS.map((link) => ({ ...link }));
  const merged: FooterLinkData[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    const label = typeof row.label === 'string' ? row.label.trim() : '';
    const href =
      typeof row.href === 'string'
        ? row.href.trim()
        : typeof row.url === 'string'
          ? row.url.trim()
          : '';
    if (label && href) merged.push({ label, href });
  }
  return merged.length > 0 ? merged : DEFAULT_FOOTER_LINKS.map((link) => ({ ...link }));
}

export function mergeFooterMarqueeWords(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...DEFAULT_FOOTER_MARQUEE_WORDS];
  const words = raw
    .map((word) => (typeof word === 'string' ? word.trim() : ''))
    .filter(Boolean);
  return words.length > 0 ? words : [...DEFAULT_FOOTER_MARQUEE_WORDS];
}
