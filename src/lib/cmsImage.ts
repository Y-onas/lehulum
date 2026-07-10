/** Built-in static paths — used only when no CMS image has been saved. */
export const CMS_PLACEHOLDER_IMAGES = new Set([
  '/images/hero_about_new.png',
  '/images/hero_about_new.webp',
  '/images/hero-about.webp',
  '/images/hero-about.jpg',
  '/images/about-clinic.png',
  '/images/about-clinic.webp',
]);

export function isCmsPlaceholderImage(url?: string | null): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return true;
  return CMS_PLACEHOLDER_IMAGES.has(trimmed);
}

/** Prefer a saved CMS URL; fall back only when empty or still the built-in placeholder. */
export function resolveCmsImage(
  value?: string | null,
  fallback = '',
): string {
  const trimmed = (value || '').trim();
  if (!trimmed || isCmsPlaceholderImage(trimmed)) return fallback;
  return trimmed;
}

/** Pick the first non-placeholder image URL. */
export function resolveCmsImageFromSources(
  ...sources: Array<string | undefined | null>
): string {
  for (const source of sources) {
    const resolved = resolveCmsImage(source);
    if (resolved) return resolved;
  }
  return '';
}
