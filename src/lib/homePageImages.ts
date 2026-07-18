import type { HomePageImagesConfig, HomepageConfig } from '@/types/content';

export const DEFAULT_HOME_PAGE_IMAGES: HomePageImagesConfig = {
  heroImage: '/images/hero image second choice.webp',
  donationCtaImage: '/images/cta-left.webp',
  ctaEquipmentImage: '/images/cta-equipment.webp',
  impactStatImages: {
    patientsScreened: '/images/Patients Screened.webp',
    communitiesReached: '/images/impact-2.webp',
    consultationsCompleted: '/images/Consultations Completed.webp',
  },
  howToHelpCardImages: [
    '/images/helping.webp',
    '/images/hero_about_new.webp',
    '/images/about-clinic.webp',
    '/images/ent_specialists_clinic_new.webp',
  ],
};

const IMPACT_STAT_KEYS = [
  'patientsScreened',
  'communitiesReached',
  'consultationsCompleted',
] as const;

function mergeImpactStatImages(
  raw: Partial<HomePageImagesConfig['impactStatImages']> | null | undefined
): HomePageImagesConfig['impactStatImages'] {
  const parsed = raw && typeof raw === 'object' ? raw : {};
  return {
    patientsScreened:
      typeof parsed.patientsScreened === 'string'
        ? parsed.patientsScreened
        : DEFAULT_HOME_PAGE_IMAGES.impactStatImages.patientsScreened,
    communitiesReached:
      typeof parsed.communitiesReached === 'string'
        ? parsed.communitiesReached
        : DEFAULT_HOME_PAGE_IMAGES.impactStatImages.communitiesReached,
    consultationsCompleted:
      typeof parsed.consultationsCompleted === 'string'
        ? parsed.consultationsCompleted
        : DEFAULT_HOME_PAGE_IMAGES.impactStatImages.consultationsCompleted,
  };
}

function mergeHowToHelpCardImages(raw: string[] | null | undefined): string[] {
  const parsed = Array.isArray(raw) ? raw : [];
  return DEFAULT_HOME_PAGE_IMAGES.howToHelpCardImages.map((fallback, index) =>
    typeof parsed[index] === 'string' ? parsed[index] : fallback
  );
}

/** Keep only fields explicitly supplied by API/admin input (no default injection). */
export function normalizeHomePageConfig(
  raw?: Partial<HomePageImagesConfig> | null
): Partial<HomePageImagesConfig> {
  const parsed = raw && typeof raw === 'object' ? raw : {};
  const normalized: Partial<HomePageImagesConfig> = {};

  if (typeof parsed.heroImage === 'string') normalized.heroImage = parsed.heroImage;
  if (typeof parsed.donationCtaImage === 'string') {
    normalized.donationCtaImage = parsed.donationCtaImage;
  }
  if (typeof parsed.ctaEquipmentImage === 'string') {
    normalized.ctaEquipmentImage = parsed.ctaEquipmentImage;
  }

  if (parsed.impactStatImages && typeof parsed.impactStatImages === 'object') {
    const impactStatImages: Partial<HomePageImagesConfig['impactStatImages']> = {};
    for (const key of IMPACT_STAT_KEYS) {
      const value = parsed.impactStatImages[key];
      if (typeof value === 'string') {
        impactStatImages[key] = value;
      }
    }
    if (Object.keys(impactStatImages).length > 0) {
      normalized.impactStatImages = impactStatImages as HomePageImagesConfig['impactStatImages'];
    }
  }

  if (Array.isArray(parsed.howToHelpCardImages)) {
    normalized.howToHelpCardImages = parsed.howToHelpCardImages.filter(
      (url): url is string => typeof url === 'string'
    );
  }

  return normalized;
}

export function mergeHomePageConfig(
  raw?: Partial<HomePageImagesConfig> | null
): HomePageImagesConfig {
  const parsed = raw && typeof raw === 'object' ? raw : {};
  return {
    heroImage:
      typeof parsed.heroImage === 'string' ? parsed.heroImage : DEFAULT_HOME_PAGE_IMAGES.heroImage,
    donationCtaImage:
      typeof parsed.donationCtaImage === 'string'
        ? parsed.donationCtaImage
        : DEFAULT_HOME_PAGE_IMAGES.donationCtaImage,
    ctaEquipmentImage:
      typeof parsed.ctaEquipmentImage === 'string'
        ? parsed.ctaEquipmentImage
        : DEFAULT_HOME_PAGE_IMAGES.ctaEquipmentImage,
    impactStatImages: mergeImpactStatImages(parsed.impactStatImages),
    howToHelpCardImages: mergeHowToHelpCardImages(parsed.howToHelpCardImages),
  };
}

/** Copy only explicitly configured home page image fields into the legacy homepage cache. */
export function pickHomePageImagesForStore(
  homePage: Partial<HomePageImagesConfig>
): Partial<Pick<HomepageConfig, 'heroImage' | 'donationCtaImage' | 'ctaEquipmentImage' | 'howToHelpCardImages'>> {
  const picked: Partial<
    Pick<HomepageConfig, 'heroImage' | 'donationCtaImage' | 'ctaEquipmentImage' | 'howToHelpCardImages'>
  > = {};

  if (typeof homePage.heroImage === 'string') {
    picked.heroImage = homePage.heroImage.trim();
  }
  if (typeof homePage.donationCtaImage === 'string') {
    picked.donationCtaImage = homePage.donationCtaImage.trim();
  }
  if (typeof homePage.ctaEquipmentImage === 'string') {
    picked.ctaEquipmentImage = homePage.ctaEquipmentImage.trim();
  }
  if (Array.isArray(homePage.howToHelpCardImages)) {
    picked.howToHelpCardImages = homePage.howToHelpCardImages.map((url) => url.trim());
  }

  return picked;
}
