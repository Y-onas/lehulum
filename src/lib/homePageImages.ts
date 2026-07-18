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

/** Copy admin-managed home_page_config fields into the local homepage cache. */
export function pickHomePageImagesForStore(
  homePage: HomePageImagesConfig
): Pick<HomepageConfig, 'heroImage' | 'donationCtaImage' | 'ctaEquipmentImage' | 'howToHelpCardImages'> {
  return {
    heroImage: homePage.heroImage.trim(),
    donationCtaImage: homePage.donationCtaImage.trim(),
    ctaEquipmentImage: homePage.ctaEquipmentImage.trim(),
    howToHelpCardImages: [...homePage.howToHelpCardImages],
  };
}
