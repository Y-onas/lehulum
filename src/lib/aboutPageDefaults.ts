import { resolveCmsImage } from '@/lib/cmsImage';
import type { AboutPageConfig, HomepageConfig, SiteSettings } from '@/types/content';

export const DEFAULT_ABOUT_PAGE_CONFIG: AboutPageConfig = {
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
};

export interface ResolvedAboutPage extends AboutPageConfig {
  heroTitleResolved: string;
  heroIntroResolved: string;
}

export type AboutPageViewInput = {
  orgName: string;
  motto: string;
  tagline: string;
  aboutPage: Partial<AboutPageConfig> | AboutPageConfig;
};

/** Merge saved About page config with defaults (saved strings win). */
export function mergeAboutPageConfig(raw?: Partial<AboutPageConfig> | null): AboutPageConfig {
  const parsed = raw && typeof raw === 'object' ? raw : {};
  const merged = { ...DEFAULT_ABOUT_PAGE_CONFIG };
  for (const key of Object.keys(DEFAULT_ABOUT_PAGE_CONFIG) as (keyof AboutPageConfig)[]) {
    const value = parsed[key];
    if (typeof value === 'string') {
      merged[key] = value;
    }
  }
  return merged;
}

/** Resolve about page fields for AboutPageView without full SiteSettings / HomepageConfig. */
export function resolveAboutPageFromInput(input: AboutPageViewInput): ResolvedAboutPage {
  const cfg = mergeAboutPageConfig(input.aboutPage);
  const aboutBody = cfg.aboutBody || DEFAULT_ABOUT_PAGE_CONFIG.aboutBody;
  const aboutImage = resolveCmsImage(cfg.aboutImage, DEFAULT_ABOUT_PAGE_CONFIG.aboutImage);
  const storyHeading = cfg.storyHeading || DEFAULT_ABOUT_PAGE_CONFIG.storyHeading;

  const heroTitleResolved =
    cfg.heroTitle.trim() ||
    `About ${input.orgName.split(' ')[0] || input.orgName || 'Us'}`;

  const heroIntroResolved =
    cfg.heroIntro.trim() ||
    [input.motto, input.tagline, aboutBody].filter(Boolean).join(' — ');

  return {
    ...cfg,
    aboutBody,
    aboutImage,
    storyHeading,
    heroTitleResolved,
    heroIntroResolved,
  };
}

export function resolveAboutPage(
  settings: SiteSettings,
  _homepage: HomepageConfig,
): ResolvedAboutPage {
  const cfg = mergeAboutPageConfig(settings.aboutPage);
  const aboutBody = cfg.aboutBody || settings.aboutHistory || DEFAULT_ABOUT_PAGE_CONFIG.aboutBody;
  const aboutImage = resolveCmsImage(cfg.aboutImage, DEFAULT_ABOUT_PAGE_CONFIG.aboutImage);
  const storyHeading = cfg.storyHeading || DEFAULT_ABOUT_PAGE_CONFIG.storyHeading;

  const heroTitleResolved =
    cfg.heroTitle.trim() ||
    `About ${settings.orgName.split(' ')[0] || settings.orgName || 'Us'}`;

  const heroIntroResolved =
    cfg.heroIntro.trim() ||
    [settings.motto, settings.tagline, aboutBody].filter(Boolean).join(' — ');

  return {
    ...cfg,
    aboutBody,
    aboutImage,
    storyHeading,
    heroTitleResolved,
    heroIntroResolved,
  };
}
