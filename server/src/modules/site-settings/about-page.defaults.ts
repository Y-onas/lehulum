export const DEFAULT_ABOUT_PAGE_CONFIG = {
  heroLabel: 'Who We Are',
  heroTitle: '',
  heroIntro: '',
  missionTitle: 'Our Mission',
  visionTitle: 'Our Vision',
  storySectionLabel: 'Our Story',
  storyHeading: 'Specialized Care Where Access Is Limited',
  aboutBody:
    'Lehulum Pan-African Health Support brings ear, nose, and throat specialist care to African communities where the nearest ENT doctor may be hours — or days — away. Through mobile clinics, screening missions, and surgical camps, we bridge the gap between need and care.',
  aboutImage: '/images/hero_about_new.webp',
  impactSectionTitle: 'Impact at a glance',
  valuesSectionLabel: 'Our Values',
  valuesHeading: 'What guides our work',
  ctaTeamLabel: 'Meet Our Team',
  ctaTeamLink: '/team',
  ctaSupportLabel: 'Support Our Mission',
  ctaSupportLink: '/campaigns',
} as const;

export type AboutPageConfigData = {
  [K in keyof typeof DEFAULT_ABOUT_PAGE_CONFIG]: string;
};

export function mergeAboutPageConfig(
  raw: unknown
): AboutPageConfigData {
  const parsed =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  const merged = { ...DEFAULT_ABOUT_PAGE_CONFIG } as AboutPageConfigData;
  for (const key of Object.keys(DEFAULT_ABOUT_PAGE_CONFIG) as (keyof AboutPageConfigData)[]) {
    const value = parsed[key];
    if (typeof value === 'string') {
      merged[key] = value;
    }
  }
  return merged;
}
