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

export const DEFAULT_FOOTER_LINKS = [
  { label: 'Our Work', href: '/our-work' },
  { label: 'Stories', href: '/stories' },
  { label: 'Videos', href: '/videos' },
  { label: 'Contact', href: '/contact' },
] as const;

export type FooterLinkRow = { label: string; href: string };

export function mergeFooterLinks(raw?: FooterLinkRow[] | null): FooterLinkRow[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_FOOTER_LINKS.map((link) => ({ ...link }));
  }
  const merged = raw
    .map((item) => ({
      label: item.label?.trim() || '',
      href: item.href?.trim() || '',
    }))
    .filter((item) => item.label && item.href);
  return merged.length > 0 ? merged : DEFAULT_FOOTER_LINKS.map((link) => ({ ...link }));
}

export function mergeFooterMarqueeWords(raw?: string[] | null): string[] {
  if (!Array.isArray(raw) || raw.length === 0) return [...DEFAULT_FOOTER_MARQUEE_WORDS];
  const words = raw.map((word) => word.trim()).filter(Boolean);
  return words.length > 0 ? words : [...DEFAULT_FOOTER_MARQUEE_WORDS];
}
