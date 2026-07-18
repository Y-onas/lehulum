export const DEFAULT_HOME_PAGE_IMPACT_IMAGES = {
  patientsScreened: '/images/Patients Screened.webp',
  communitiesReached: '/images/impact-2.webp',
  consultationsCompleted: '/images/Consultations Completed.webp',
} as const;

export const DEFAULT_HOME_PAGE_HOW_TO_HELP_IMAGES = [
  '/images/helping.webp',
  '/images/hero_about_new.webp',
  '/images/about-clinic.webp',
  '/images/ent_specialists_clinic_new.webp',
] as const;

export const DEFAULT_HOME_PAGE_CONFIG = {
  heroImage: '/images/hero image second choice.webp',
  donationCtaImage: '/images/cta-left.webp',
  ctaEquipmentImage: '/images/cta-equipment.webp',
  impactStatImages: { ...DEFAULT_HOME_PAGE_IMPACT_IMAGES },
  howToHelpCardImages: [...DEFAULT_HOME_PAGE_HOW_TO_HELP_IMAGES],
} as const;

export type HomePageConfigData = {
  heroImage: string;
  donationCtaImage: string;
  ctaEquipmentImage: string;
  impactStatImages: {
    patientsScreened: string;
    communitiesReached: string;
    consultationsCompleted: string;
  };
  howToHelpCardImages: string[];
};

function mergeImpactStatImages(raw: unknown) {
  const parsed =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  return {
    patientsScreened:
      typeof parsed.patientsScreened === 'string'
        ? parsed.patientsScreened
        : DEFAULT_HOME_PAGE_IMPACT_IMAGES.patientsScreened,
    communitiesReached:
      typeof parsed.communitiesReached === 'string'
        ? parsed.communitiesReached
        : DEFAULT_HOME_PAGE_IMPACT_IMAGES.communitiesReached,
    consultationsCompleted:
      typeof parsed.consultationsCompleted === 'string'
        ? parsed.consultationsCompleted
        : DEFAULT_HOME_PAGE_IMPACT_IMAGES.consultationsCompleted,
  };
}

function mergeHowToHelpCardImages(raw: unknown): string[] {
  const parsed = Array.isArray(raw) ? raw : [];
  return DEFAULT_HOME_PAGE_HOW_TO_HELP_IMAGES.map((fallback, index) =>
    typeof parsed[index] === 'string' ? parsed[index] : fallback
  );
}

export function mergeHomePageConfig(raw: unknown): HomePageConfigData {
  const parsed =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  const merged: HomePageConfigData = {
    heroImage: DEFAULT_HOME_PAGE_CONFIG.heroImage,
    donationCtaImage: DEFAULT_HOME_PAGE_CONFIG.donationCtaImage,
    ctaEquipmentImage: DEFAULT_HOME_PAGE_CONFIG.ctaEquipmentImage,
    impactStatImages: mergeImpactStatImages(parsed.impactStatImages),
    howToHelpCardImages: mergeHowToHelpCardImages(parsed.howToHelpCardImages),
  };

  for (const key of ['heroImage', 'donationCtaImage', 'ctaEquipmentImage'] as const) {
    const value = parsed[key];
    if (typeof value === 'string') {
      merged[key] = value;
    }
  }

  return merged;
}
