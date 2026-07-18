import { resolveCmsImageFromSources } from '@/lib/cmsImage';
import {
  DEFAULT_HOME_PAGE_IMAGES,
  mergeHomePageConfig,
  normalizeHomePageConfig,
} from '@/lib/homePageImages';
import type {
  Article,
  FaqItem,
  HomePageImagesConfig,
  HomepageConfig,
  ImpactStat,
  Partner,
  SiteSettings,
  Work,
} from '@/types/content';

export {
  DEFAULT_HOME_PAGE_IMAGES,
  mergeHomePageConfig,
  normalizeHomePageConfig,
  pickHomePageImagesForStore,
} from '@/lib/homePageImages';

export const PATIENTS_SCREENED_IMAGE = DEFAULT_HOME_PAGE_IMAGES.impactStatImages.patientsScreened;
export const CONSULTATIONS_COMPLETED_IMAGE =
  DEFAULT_HOME_PAGE_IMAGES.impactStatImages.consultationsCompleted;

export const DEFAULT_IMPACT_STATS: ImpactStat[] = [
  {
    id: 'default-s1',
    number: '2,400+',
    label: 'Patients Screened',
    description: 'Across mobile clinics and screening missions.',
    image: DEFAULT_HOME_PAGE_IMAGES.impactStatImages.patientsScreened,
  },
  {
    id: 'default-s2',
    number: '25+',
    label: 'Communities Reached',
    description: 'Towns and regions served across Africa.',
    image: DEFAULT_HOME_PAGE_IMAGES.impactStatImages.communitiesReached,
  },
  {
    id: 'default-s3',
    number: '680+',
    label: 'Consultations Completed',
    description: 'Specialist ENT consultations delivered.',
    image: DEFAULT_HOME_PAGE_IMAGES.impactStatImages.consultationsCompleted,
  },
];

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'default-f1',
    question: 'What is ENT care?',
    answer:
      'ENT (Ear, Nose, and Throat) care covers conditions affecting hearing, balance, sinuses, throat, and related areas. Our outreach brings specialist ENT services to communities without local access.',
  },
  {
    id: 'default-f2',
    question: 'How are donations used?',
    answer:
      'Donations directly fund mobile clinics, hearing tests, medicine, transport for patients, hearing aids, and full outreach campaign days.',
  },
  {
    id: 'default-f3',
    question: 'Can I request an outreach visit to my town?',
    answer:
      'Yes. Use our Contact page to submit an outreach request. We prioritize communities with demonstrated need and local health partner support.',
  },
  {
    id: 'default-f4',
    question: 'How do you protect patient privacy?',
    answer:
      'All patient stories require confirmed consent. Names are anonymized unless explicitly approved. Medical content is reviewed before publication.',
  },
  {
    id: 'default-f5',
    question: 'Do you work with local hospitals?',
    answer:
      'Yes. Every mission partners with local health facilities and regional health bureaus for sustainability and referral pathways.',
  },
];

export const DEFAULT_PARTNERS: Partner[] = [
  { id: 'p1', name: 'Sunrise Africa' },
  { id: 'p2', name: 'Mezantip University' },
  { id: 'p3', name: 'Arba Minch University' },
  { id: 'p4', name: 'Nekemte' },
  { id: 'p5', name: 'Shashemene' },
  { id: 'p6', name: 'MTU University' },
];

const HERO_IMAGE = DEFAULT_HOME_PAGE_IMAGES.heroImage;
const ABOUT_IMAGE = '/images/hero_about_new.webp';
const CTA_IMAGE = DEFAULT_HOME_PAGE_IMAGES.donationCtaImage;

function formatStat(value: number): string {
  if (value <= 0) return '0';
  return `${value.toLocaleString()}+`;
}

function parseStatNumber(value: string | number | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  const cleaned = String(value).replace(/[^0-9.]/g, '');
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

type ImpactCategory = 'patients' | 'consultations' | 'communities';

function categorizeImpactLabel(label: string): ImpactCategory | null {
  const normalized = label.toLowerCase();
  if (/patient|screened|screening/.test(normalized)) return 'patients';
  if (/consultation|consult/.test(normalized)) return 'consultations';
  if (/communit|town|region|reached|served|location/.test(normalized)) return 'communities';
  return null;
}

function isStoryArticle(article: Article): boolean {
  return Boolean(article.storyTypeSlug || article.storyTypeId || article.isPatientStory);
}

function extractImpactFromArticle(article: Article): { patients: number; consultations: number } {
  let patients = 0;
  let consultations = 0;

  for (const block of article.contentBlocks) {
    if (block.type !== 'statisticBlock') continue;

    const stats = (block.data.stats as Array<{ value?: string; label?: string }> | undefined) || [];
    for (const stat of stats) {
      const category = categorizeImpactLabel(String(stat.label || ''));
      const amount = parseStatNumber(stat.value);
      if (category === 'patients') patients += amount;
      if (category === 'consultations') consultations += amount;
    }
  }

  return { patients, consultations };
}

function addCommunityKey(keys: Set<string>, value?: string) {
  const normalized = value?.trim().toLowerCase();
  if (normalized) keys.add(normalized);
}

export function buildImpactStatsFromContent(works: Work[], articles: Article[]): ImpactStat[] {
  const publishedWorks = works.filter((work) => work.published);
  const publishedStories = articles.filter((article) => article.published && isStoryArticle(article));

  if (publishedWorks.length === 0 && publishedStories.length === 0) return [];

  let patientsScreened = publishedWorks.reduce((sum, work) => sum + (work.patientsScreened || 0), 0);
  let consultations = publishedWorks.reduce((sum, work) => sum + (work.consultationsCompleted || 0), 0);

  const communityKeys = new Set<string>();
  for (const work of publishedWorks) {
    addCommunityKey(communityKeys, work.town);
    addCommunityKey(communityKeys, work.region);
    if (work.locationId) communityKeys.add(`loc:${work.locationId}`);
  }

  for (const story of publishedStories) {
    const extracted = extractImpactFromArticle(story);
    patientsScreened += extracted.patients;
    consultations += extracted.consultations;
    addCommunityKey(communityKeys, story.region);
    if (story.locationId) communityKeys.add(`loc:${story.locationId}`);
  }

  const communities = communityKeys.size;
  const stats: ImpactStat[] = [];

  if (patientsScreened > 0) {
    stats.push({
      id: 'computed-patients',
      number: formatStat(patientsScreened),
      label: 'Patients Screened',
      description: 'Across mobile clinics and screening missions.',
      image: DEFAULT_HOME_PAGE_IMAGES.impactStatImages.patientsScreened,
    });
  }

  if (communities > 0) {
    stats.push({
      id: 'computed-communities',
      number: formatStat(communities),
      label: 'Communities Reached',
      description: 'Towns and regions served across Africa.',
      image: DEFAULT_HOME_PAGE_IMAGES.impactStatImages.communitiesReached,
    });
  }

  if (consultations > 0) {
    stats.push({
      id: 'computed-consultations',
      number: formatStat(consultations),
      label: 'Consultations Completed',
      description: 'Specialist ENT consultations delivered.',
      image: DEFAULT_HOME_PAGE_IMAGES.impactStatImages.consultationsCompleted,
    });
  }

  return stats.slice(0, 3);
}

/** @deprecated Use buildImpactStatsFromContent */
export function buildImpactStatsFromWorks(works: Work[]): ImpactStat[] {
  return buildImpactStatsFromContent(works, []);
}

function applyHomeImpactImages(
  stats: ImpactStat[],
  overrides: Partial<HomePageImagesConfig>,
  defaults: HomePageImagesConfig
): ImpactStat[] {
  return stats.map((stat) => {
    const category = categorizeImpactLabel(stat.label);
    if (category === 'patients') {
      return {
        ...stat,
        image: resolveCmsImageFromSources(
          overrides.impactStatImages?.patientsScreened,
          stat.image,
          defaults.impactStatImages.patientsScreened
        ),
      };
    }
    if (category === 'communities') {
      return {
        ...stat,
        image: resolveCmsImageFromSources(
          overrides.impactStatImages?.communitiesReached,
          stat.image,
          defaults.impactStatImages.communitiesReached
        ),
      };
    }
    if (category === 'consultations') {
      return {
        ...stat,
        image: resolveCmsImageFromSources(
          overrides.impactStatImages?.consultationsCompleted,
          stat.image,
          defaults.impactStatImages.consultationsCompleted
        ),
      };
    }
    return stat;
  });
}

function resolveHowToHelpCardImages(
  overrides: Partial<HomePageImagesConfig>,
  homepage: HomepageConfig,
  defaults: HomePageImagesConfig
): string[] {
  return DEFAULT_HOME_PAGE_IMAGES.howToHelpCardImages.map((fallback, index) =>
    resolveCmsImageFromSources(
      overrides.howToHelpCardImages?.[index],
      homepage.howToHelpCardImages?.[index],
      fallback
    )
  );
}

export function resolveHomepage(
  homepage: HomepageConfig,
  siteSettings: SiteSettings,
  works: Work[],
  articles: Article[] = []
): HomepageConfig {
  const computedStats = buildImpactStatsFromContent(works, articles);
  const homePageOverrides = normalizeHomePageConfig(siteSettings.homePage);
  const homePageDefaults = mergeHomePageConfig(siteSettings.homePage);
  const impactStats = applyHomeImpactImages(
    computedStats.length > 0 ? computedStats : DEFAULT_IMPACT_STATS,
    homePageOverrides,
    homePageDefaults
  );

  const aboutBody =
    homepage.aboutBody ||
    siteSettings.aboutHistory ||
    siteSettings.mission ||
    'Lehulum Pan-African Health Support brings ear, nose, and throat specialist care to African communities where the nearest ENT doctor may be hours — or days — away.';

  return {
    ...homepage,
    heroHeadline: homepage.heroHeadline || siteSettings.tagline || 'Access to Excellence',
    heroSubtitle:
      homepage.heroSubtitle ||
      siteSettings.mission ||
      'Your support powers life-changing outreach, screening, consultations, and specialist care in underserved communities.',
    heroImage: resolveCmsImageFromSources(
      homePageOverrides.heroImage,
      homepage.heroImage,
      HERO_IMAGE
    ),
    heroCaption: homepage.heroCaption || siteSettings.motto || 'African for African',
    primaryCtaLabel: homepage.primaryCtaLabel || 'Support Our Mission',
    primaryCtaLink: homepage.primaryCtaLink || '/donate',
    secondaryCtaLabel: homepage.secondaryCtaLabel || 'Learn About Our Work',
    secondaryCtaLink: homepage.secondaryCtaLink || '/our-work',
    aboutHeading: homepage.aboutHeading || 'Specialized Care Where Access Is Limited',
    aboutBody,
    aboutImage: resolveCmsImageFromSources(
      siteSettings.aboutPage?.aboutImage,
      homepage.aboutImage,
      ABOUT_IMAGE,
    ),
    impactStats,
    donationCtaHeadline:
      homepage.donationCtaHeadline ||
      [siteSettings.motto, siteSettings.tagline].filter(Boolean).join(' ') ||
      'African for African Access to Excellence',
    donationCtaBody:
      homepage.donationCtaBody ||
      'Every donation funds real ENT care — consultations, medicine, hearing tests, and outreach days in communities that need it most.',
    donationCtaImage: resolveCmsImageFromSources(
      homePageOverrides.donationCtaImage,
      homepage.donationCtaImage,
      CTA_IMAGE
    ),
    ctaEquipmentImage: resolveCmsImageFromSources(
      homePageOverrides.ctaEquipmentImage,
      homepage.ctaEquipmentImage,
      DEFAULT_HOME_PAGE_IMAGES.ctaEquipmentImage
    ),
    howToHelpCardImages: resolveHowToHelpCardImages(homePageOverrides, homepage, homePageDefaults),
    faqItems: homepage.faqItems.length > 0 ? homepage.faqItems : DEFAULT_FAQ_ITEMS,
    partners: homepage.partners.length > 0 ? homepage.partners : DEFAULT_PARTNERS,
  };
}
