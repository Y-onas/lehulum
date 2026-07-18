import type {
  CMSData,
  ContentCollectionKey,
  Article,
  Work,
  Campaign,
  DonationPackage,
  Video,
  TeamMember,
  TeamDepartment,
  Location,
  Topic,
  HomepageConfig,
  SiteSettings,
  ContactSubmission,
} from '@/types/content';
import { emptyCMSData } from './emptyCMSData';
import { mapSectionPost } from '@/lib/sectionPostMapper';
import { mergeSocialLinkRows, socialLinksToRecord } from '@/lib/socialLinks';
import { normalizeVideoGroup } from '@/lib/videoCategories';
import { mergeAboutPageConfig } from '@/lib/aboutPageDefaults';
import { mergeContactPageConfig } from '@/lib/contactPageDefaults';
import {
  DEFAULT_HOME_PAGE_IMAGES,
  normalizeHomePageConfig,
  pickHomePageImagesForStore,
} from '@/lib/homePageImages';
import { mergeFooterLinks, mergeFooterMarqueeWords } from '@/lib/footerDefaults';
import { mapStoryBlock } from '@/lib/storyBlockMapper';

const STORAGE_KEY = 'lehulum_cms_data';
const STORAGE_VERSION = '4.4'; // Footer links + marquee persisted in site_settings
const VERSION_KEY = 'lehulum_cms_version';
const API_BASE = import.meta.env.VITE_API_URL || '/api';

function parseWhatItCovers(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string' && item.trim());
  if (typeof value !== 'string' || !value.trim()) return [];
  return value.split('\n').map((line) => line.trim()).filter(Boolean);
}

type Listener = () => void;

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

/** Replace legacy image paths cached in localStorage or CMS data. */
function migrateLegacyImagePaths<T>(value: T): T {
  const { impactStatImages, heroImage, donationCtaImage, ctaEquipmentImage } = DEFAULT_HOME_PAGE_IMAGES;
  const json = JSON.stringify(value)
    .replace(/\/images\/impact-3\.(jpg|jpeg|png|webp)/gi, impactStatImages.consultationsCompleted)
    .replace(/\/images\/impact-1\.(jpg|jpeg|png|webp)/gi, impactStatImages.patientsScreened)
    .replace(/\/images\/impact-2\.jpg/gi, impactStatImages.communitiesReached)
    .replace(/\/images\/Patients Screened\.jpg/gi, impactStatImages.patientsScreened)
    .replace(/\/images\/Consultations Completed\.jpg/gi, impactStatImages.consultationsCompleted)
    .replace(/\/images\/hero image second choice\.png/gi, heroImage)
    .replace(/\/images\/cta-left\.jpg/gi, donationCtaImage)
    .replace(/\/images\/cta-equipment\.jpg/gi, ctaEquipmentImage)
    .replace(/\/images\/helping\.png/gi, DEFAULT_HOME_PAGE_IMAGES.howToHelpCardImages[0])
    .replace(/\/images\/hero_about_new\.png/gi, DEFAULT_HOME_PAGE_IMAGES.howToHelpCardImages[1])
    .replace(/\/images\/about-clinic\.png/gi, DEFAULT_HOME_PAGE_IMAGES.howToHelpCardImages[2])
    .replace(
      /\/images\/ent_specialists_clinic_new\.png/gi,
      DEFAULT_HOME_PAGE_IMAGES.howToHelpCardImages[3]
    );
  return JSON.parse(json) as T;
}

function responseItems(response: any): any[] {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.items)) return response.data.items;
  return [];
}

function storyToArticle(story: any): Article {
  const heroImage = story.heroImageUrl || story.cardImageUrl || '';
  const cardImage = story.cardImageUrl || story.heroImageUrl || '';
  const publishedAt = story.publishedDate || story.createdAt || new Date().toISOString();
  const contentBlocks = (story.contentBlocks || [])
    .map((block: any, index: number) => mapStoryBlock(block, index))
    .filter(Boolean) as Article['contentBlocks'];
  const hasInlineImpactNumbers = (story.contentBlocks || []).some(
    (block: any) => block?.type === 'impact_numbers'
  );

  if (contentBlocks.length === 0 && story.excerpt) {
    contentBlocks.push({
      id: 'story-summary',
      type: 'paragraph',
      data: { text: story.excerpt },
    });
  }

  if (!hasInlineImpactNumbers && Array.isArray(story.impactStats) && story.impactStats.length > 0) {
    contentBlocks.push({
      id: 'story-impact-stats',
      type: 'statisticBlock',
      data: {
        stats: story.impactStats.map((stat: any) => ({
          value: stat.number || '',
          label: stat.label || '',
        })),
      },
    });
  }

  return {
    id: story.id,
    title: story.title,
    slug: story.slug,
    excerpt: story.excerpt || '',
    heroImage,
    cardImage,
    heroImageAlt: story.title,
    category: story.storyTypeName || 'Story',
    storyTypeId: story.storyTypeId || story.story_type_id,
    storyTypeSlug: story.storyTypeSlug || story.story_type_slug,
    topicIds: (story.topics || []).map((topic: any) => topic.id),
    locationId: story.locationId,
    country: 'Pan Africa',
    region: story.locationName || '',
    publishDate: publishedAt,
    author: story.authorName || 'Staff Writer',
    authorRole: story.authorRole || 'Editorial Team',
    readingTime: story.readTimeMinutes || 5,
    contentBlocks,
    pullQuotes: [],
    gallery: [],
    relatedVideoIds: [],
    patientConsentConfirmed: Boolean(story.patientConsentConfirmed),
    medicalReviewed: true,
    patientNameHidden: true,
    sensitiveImageWarning: false,
    isPatientStory: story.storyTypeName === 'Patient Story',
    published: story.status === 'published',
    status: 'published',
    featured: Boolean(story.isFeatured),
    createdAt: story.createdAt || publishedAt,
    updatedAt: story.updatedAt || publishedAt,
    seoTitle: story.seoTitle,
    seoDescription: story.seoDescription,
  };
}

function splitQualifications(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function mapTeamDepartment(department: any): TeamDepartment {
  return {
    id: department.id,
    name: department.name,
    slug: department.slug,
    description: department.description || undefined,
    sortOrder: department.sort_order ?? department.sortOrder ?? 0,
  };
}

function mapTeamMember(member: any): TeamMember {
  const image = member.image_url || member.image || '/images/about-clinic.png';
  const socialLinks = Array.isArray(member.social_links)
    ? Object.fromEntries(member.social_links.map((link: any) => [link.platform, link.url]))
    : member.socialLinks || {};

  return {
    id: member.id,
    slug: member.slug,
    name: member.name,
    role: member.role || '',
    specialty: member.specialty || '',
    bio: member.bio || '',
    image,
    email: member.email || undefined,
    phone: member.phone || undefined,
    department: member.department || '',
    departmentId: member.department_id || member.departmentId || undefined,
    qualifications: splitQualifications(member.qualifications),
    yearsExperience: member.years_experience || member.yearsExperience || 0,
    socialLinks,
    featured: Boolean(member.featured),
    published: member.published !== false,
    status: member.published === false ? 'draft' : 'published',
    createdAt: member.created_at || member.createdAt || new Date().toISOString(),
    updatedAt: member.updated_at || member.updatedAt || new Date().toISOString(),
  };
}

const DEFAULT_CAMPAIGN_HERO = '/images/cause-1.jpg';

function mapCampaign(campaign: any): Campaign {
  const rawStatus = campaign.status || 'draft';
  const published = rawStatus === 'active' || rawStatus === 'completed';
  const donationPackages = Array.isArray(campaign.donation_packages) ? campaign.donation_packages : [];
  const createdAt = campaign.created_at || campaign.createdAt || new Date().toISOString();

  return {
    id: campaign.id,
    slug: campaign.slug,
    title: campaign.title || campaign.name || 'Untitled campaign',
    campaignType: campaign.campaign_type || campaign.campaignType || 'Campaign',
    locationId: campaign.location_id || campaign.locationId || '',
    summary: campaign.summary || campaign.description || '',
    description: campaign.description || campaign.summary || '',
    heroImage: campaign.hero_image_url || campaign.heroImage || DEFAULT_CAMPAIGN_HERO,
    goalAmount: Number(campaign.goal_amount ?? campaign.goalAmount ?? campaign.goal ?? 0),
    raisedAmount: Number(
      campaign.raised_amount ??
        campaign.raised_amount_manual ??
        campaign.raisedAmount ??
        campaign.raised ??
        0
    ),
    currency: campaign.currency || 'ETB',
    startDate: campaign.start_date || campaign.startDate || '',
    endDate: campaign.end_date || campaign.endDate || undefined,
    active: rawStatus === 'active',
    completed: rawStatus === 'completed',
    donationPackageIds: donationPackages.map((item: any) => item.id),
    campaignUpdates: Array.isArray(campaign.campaignUpdates) ? campaign.campaignUpdates : [],
    relatedStoryIds: Array.isArray(campaign.relatedStoryIds) ? campaign.relatedStoryIds : [],
    relatedWorkIds: Array.isArray(campaign.relatedWorkIds) ? campaign.relatedWorkIds : [],
    relatedVideoIds: videoIdsFromApi(campaign),
    published,
    status: rawStatus === 'archived' ? 'archived' : published ? 'published' : 'draft',
    featured: Boolean(campaign.featured),
    createdAt,
    updatedAt: campaign.updated_at || campaign.updatedAt || createdAt,
    seoTitle: campaign.seo_title || campaign.seoTitle,
    seoDescription: campaign.seo_description || campaign.seoDescription,
  };
}

function videoIdsFromApi(entity: any): string[] {
  if (Array.isArray(entity.video_ids)) {
    return entity.video_ids.filter(Boolean);
  }
  if (Array.isArray(entity.videos)) {
    return entity.videos.map((v: any) => v.id).filter(Boolean);
  }
  if (Array.isArray(entity.relatedVideoIds)) {
    return entity.relatedVideoIds;
  }
  return [];
}

function servicesToArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (value && typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).flatMap((item) =>
      Array.isArray(item) ? item.map(String) : [String(item)]
    ).filter(Boolean);
  }
  return [];
}

function mapWork(work: any): Work {
  const rawStatus = work.status || 'active';
  const createdAt = work.created_at || work.createdAt || new Date().toISOString();

  return {
    id: work.id,
    slug: work.slug,
    title: work.title || work.name || 'Untitled work',
    locationId: work.location_id || work.locationId || '',
    town: work.location_name || work.town || '',
    region: work.location_region || work.region || '',
    dateStarted: work.date_started || work.dateStarted || '',
    dateCompleted: work.date_completed || work.dateCompleted || undefined,
    projectType: work.project_type || work.projectType || 'Mission',
    summary: work.summary || work.description || '',
    description: work.description || work.summary || '',
    heroImage: work.hero_image_url || work.heroImage || '',
    gallery: Array.isArray(work.gallery) ? work.gallery : [],
    servicesProvided: servicesToArray(work.services_provided || work.servicesProvided),
    patientsScreened: Number(work.patients_screened ?? work.patientsScreened ?? 0),
    consultationsCompleted: Number(work.consultations_completed ?? work.consultationsCompleted ?? 0),
    referralsMade: Number(work.referrals_made ?? work.referralsMade ?? 0),
    proceduresSupported: Number(work.procedures_supported ?? work.proceduresSupported ?? 0),
    partners: Array.isArray(work.partners) ? work.partners : [],
    doctorsInvolved: Array.isArray(work.doctorsInvolved) ? work.doctorsInvolved : [],
    relatedStoryIds: Array.isArray(work.relatedStoryIds) ? work.relatedStoryIds : [],
    relatedVideoIds: videoIdsFromApi(work),
    relatedCampaignId: work.related_campaign_id || work.relatedCampaignId,
    published: rawStatus !== 'archived',
    status: rawStatus === 'archived' ? 'archived' : 'published',
    featured: Boolean(work.featured),
    createdAt,
    updatedAt: work.updated_at || work.updatedAt || createdAt,
    seoTitle: work.seo_title || work.seoTitle,
    seoDescription: work.seo_description || work.seoDescription,
  };
}

export class ContentStore {
  private data: CMSData;
  private listeners = new Set<Listener>();
  private syncTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.data = this.loadLocal();
  }

  private loadLocal(): CMSData {
    try {
      // Check version and clear cache if outdated
      const storedVersion = localStorage.getItem(VERSION_KEY);
      if (storedVersion !== STORAGE_VERSION) {
        console.log('Cache version mismatch. Clearing old data...');
        localStorage.removeItem(STORAGE_KEY);
        localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
      }
      
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return migrateLegacyImagePaths(JSON.parse(raw) as CMSData);
    } catch {
      /* use seed */
    }
    const empty = clone(emptyCMSData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
    localStorage.setItem(VERSION_KEY, STORAGE_VERSION);
    return empty;
  }

  private persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    this.notify();
    this.scheduleSync();
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  private scheduleSync() {
    if (this.syncTimer) clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => this.syncToApi(), 1500);
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getData(): CMSData {
    return clone(this.data);
  }

  async fetchFromApi(): Promise<boolean> {
    try {
      // Import the public API client
      const { publicAPI } = await import('@/lib/api');
      
      // Fetch all data from backend in parallel
      const [
        settingsRes,
        campaignsRes,
        articlesRes,
        storiesRes,
        teleHealthRes,
        researchRes,
        worksRes,
        teamRes,
        teamDepartmentsRes,
        videosRes,
        topicsRes,
        locationsRes,
        packagesRes,
        faqRes,
        partnersRes,
      ] = await Promise.all([
        publicAPI.getSiteSettings(),
        publicAPI.getCampaigns(),
        publicAPI.getArticles({ status: 'published' }),
        publicAPI.getStories({ page: 1, limit: 100 }),
        publicAPI.getTeleHealthPosts({ page: 1, limit: 100 }),
        publicAPI.getResearchPosts({ page: 1, limit: 100 }),
        publicAPI.getWorks(),
        publicAPI.getTeam(),
        publicAPI.getTeamDepartments(),
        publicAPI.getVideos(),
        publicAPI.getTopics(),
        publicAPI.getLocations(),
        publicAPI.getDonationPackages(),
        publicAPI.getFaqItems(),
        publicAPI.getPartners(),
      ]);

      const campaigns = responseItems(campaignsRes);
      const articles = responseItems(articlesRes);
      const stories = responseItems(storiesRes);
      const teleHealthItems = responseItems(teleHealthRes);
      const researchItems = responseItems(researchRes);
      const works = responseItems(worksRes);
      const teamMembers = responseItems(teamRes);
      const teamDepartments = responseItems(teamDepartmentsRes);
      const videos = responseItems(videosRes);
      const topics = responseItems(topicsRes);
      const locations = responseItems(locationsRes);
      const donationPackages = responseItems(packagesRes);
      const faqItems = responseItems(faqRes).map((item: any) => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
      }));
      const partners = responseItems(partnersRes).map((item: any) => ({
        id: item.id,
        name: item.name,
      }));
      const storyDetails = await Promise.all(
        stories.map(async (story: any) => {
          if (!story.slug) return story;

          try {
            const storyRes = await publicAPI.getStoryBySlug(story.slug);
            return storyRes.data || story;
          } catch {
            return story;
          }
        })
      );
      const mappedDonationPackages = donationPackages.map((p: any) => ({
        ...p,
        id: p.id,
        title: p.title || p.name || 'Donation package',
        slug: p.slug || p.id,
        amount: Number(p.amount ?? 0),
        currency: p.currency || 'ETB',
        donationType: p.donation_type || p.donationType || 'one-time',
        description: p.description || '',
        whatItCovers: parseWhatItCovers(p.what_it_covers ?? p.whatItCovers),
        icon: p.icon || '',
        linkedCampaignId: p.linked_campaign_id || p.linkedCampaignId,
        active: p.active !== false,
      }));

      const storyArticles = storyDetails.map(storyToArticle);
      const teleHealthPosts = teleHealthItems.map(mapSectionPost);
      const researchPosts = researchItems.map(mapSectionPost);

      // Transform backend data to match frontend structure
      const defaults = emptyCMSData.siteSettings;
      const aboutPage = mergeAboutPageConfig(settingsRes.data.about_page_config);
      const contactPage = mergeContactPageConfig(settingsRes.data.contact_page_config);
      const homePageOverrides = normalizeHomePageConfig(settingsRes.data.home_page_config);
      this.data = migrateLegacyImagePaths({
        siteSettings: {
          orgName: settingsRes.data.organization_name || defaults.orgName,
          tagline: settingsRes.data.tagline || '',
          motto: settingsRes.data.motto || '',
          mission: settingsRes.data.mission_statement || '',
          vision: settingsRes.data.vision || '',
          values: Array.isArray(settingsRes.data.values) ? settingsRes.data.values : [],
          contactEmail: settingsRes.data.email || settingsRes.data.contact_email || '',
          donationEmail: settingsRes.data.donation_email || '',
          aboutHistory: settingsRes.data.about_history || '',
          logo: settingsRes.data.logo || defaults.logo,
          primaryColor: settingsRes.data.primary_color || defaults.primaryColor,
          phone: settingsRes.data.phone || '',
          address: settingsRes.data.address || '',
          socialLinks: socialLinksToRecord(
            mergeSocialLinkRows(
              (() => {
                const raw = settingsRes.data.social_links;
                if (!raw) return null;
                if (typeof raw === 'string') {
                  try {
                    return JSON.parse(raw) as Record<string, string>;
                  } catch {
                    return null;
                  }
                }
                return raw as Record<string, string>;
              })()
            )
          ),
          youtubeChannel: settingsRes.data.youtube_channel || '',
          footerMarqueeWords: mergeFooterMarqueeWords(settingsRes.data.footer_marquee_words),
          footerLinks: mergeFooterLinks(settingsRes.data.footer_links),
          footerText: settingsRes.data.footer_text || '',
          aboutPage,
          contactPage,
          homePage: homePageOverrides,
        },
        campaigns: campaigns.map((campaign: any) => ({
          ...mapCampaign(campaign),
          donationPackageIds: mappedDonationPackages
            .filter((pkg: DonationPackage) => pkg.linkedCampaignId === campaign.id)
            .map((pkg: DonationPackage) => pkg.id),
        })),
        articles: [
          ...articles.map((a: any) => ({
            id: a.id,
            title: a.title,
            slug: a.slug,
            excerpt: a.excerpt,
            published: a.status === 'published',
            status: a.status,
            updatedAt: a.updated_at,
            ...a,
          })),
          ...storyArticles,
        ],
        teleHealthPosts,
        researchPosts,
        works: works.map(mapWork),
        teamMembers: teamMembers.map(mapTeamMember),
        teamDepartments: teamDepartments.map(mapTeamDepartment),
        videos: videos.map((v: any) => ({
          id: v.id,
          title: v.title || '',
          slug: v.slug || v.youtube_video_id || v.youtube_id || v.id,
          description: v.description || v.caption || '',
          published: Boolean(v.published),
          featured: Boolean(v.featured),
          youtubeUrl: v.youtube_url || v.youtubeUrl || '',
          platform:
            v.platform ||
            (String(v.youtube_url || v.youtubeUrl || '').includes('tiktok.com') ? 'tiktok' : 'youtube'),
          thumbnail: v.thumbnail_url || v.thumbnail || '',
          category: v.category || '',
          videoGroup: normalizeVideoGroup(v.video_group || v.videoGroup, v.category),
          date: v.created_at || v.date || new Date().toISOString(),
          locationId: v.location_id || v.locationId,
          consentConfirmed: Boolean(v.consent_confirmed ?? v.consentConfirmed),
          status: v.published ? 'published' : 'draft',
          createdAt: v.created_at,
          updatedAt: v.updated_at,
        })),
        topics: topics.map((t: any) => ({
          id: t.id,
          name: t.name,
          slug: t.slug,
          description: t.description || '',
          ...t,
        })),
        locations: locations.map((l: any) => ({
          id: l.id,
          name: l.name,
          slug: l.slug,
          region: l.region || '',
          ...l,
        })),
        donationPackages: mappedDonationPackages,
        homepage: {
          ...this.data.homepage,
          aboutHeading: aboutPage.storyHeading || this.data.homepage.aboutHeading,
          aboutBody: aboutPage.aboutBody || this.data.homepage.aboutBody,
          aboutImage: aboutPage.aboutImage?.trim() || '',
          ...pickHomePageImagesForStore(homePageOverrides),
          faqItems,
          partners,
        },
        contactSubmissions: this.data.contactSubmissions, // Keep local submissions
      }) as CMSData;

      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      this.notify();
      return true;
    } catch (error) {
      console.error('Failed to fetch from API:', error);
      return false;
    }
  }

  async syncToApi(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/cms`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.data),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  resetToSeed() {
    this.data = clone(emptyCMSData);
    this.persist();
  }

  exportJson(): string {
    return JSON.stringify(this.data, null, 2);
  }

  importJson(json: string) {
    this.data = JSON.parse(json) as CMSData;
    this.persist();
  }

  // --- Site settings & homepage ---
  getSiteSettings(): SiteSettings {
    return clone(this.data.siteSettings);
  }

  updateSiteSettings(settings: Partial<SiteSettings>) {
    this.data.siteSettings = { ...this.data.siteSettings, ...settings };
    if (settings.homePage) {
      const homePageOverrides = normalizeHomePageConfig(settings.homePage);
      this.data.siteSettings.homePage = {
        ...this.data.siteSettings.homePage,
        ...homePageOverrides,
      };
      this.data.homepage = {
        ...this.data.homepage,
        ...pickHomePageImagesForStore(homePageOverrides),
      };
    }
    this.persist();
  }

  getHomepage(): HomepageConfig {
    return clone(this.data.homepage);
  }

  updateHomepage(config: Partial<HomepageConfig>) {
    this.data.homepage = { ...this.data.homepage, ...config };
    this.persist();
  }

  // --- Generic CRUD helpers ---
  private crud<T extends { id: string }>(
    collection: ContentCollectionKey,
    item: T,
    isNew: boolean,
  ) {
    const arr = this.data[collection] as unknown as T[];
    if (isNew) {
      arr.push(item);
    } else {
      const idx = arr.findIndex((x) => x.id === item.id);
      if (idx >= 0) arr[idx] = item;
      else arr.push(item);
    }
    this.persist();
  }

  private deleteItem(collection: ContentCollectionKey, id: string) {
    const arr = this.data[collection] as unknown as { id: string }[];
    this.data[collection] = arr.filter((x) => x.id !== id) as never;
    this.persist();
  }

  // Articles
  getArticles(publishedOnly = false) {
    const items = this.data.articles;
    return clone(publishedOnly ? items.filter((a) => a.published) : items);
  }

  getArticleBySlug(slug: string) {
    return clone(this.data.articles.find((a) => a.slug === slug) ?? null);
  }

  saveArticle(article: Article, isNew = false) {
    this.crud('articles', { ...article, updatedAt: new Date().toISOString() }, isNew);
  }

  deleteArticle(id: string) {
    this.deleteItem('articles', id);
  }

  // Works
  getWorks(publishedOnly = false) {
    const items = this.data.works;
    return clone(publishedOnly ? items.filter((w) => w.published) : items);
  }

  getWorkBySlug(slug: string) {
    return clone(this.data.works.find((w) => w.slug === slug) ?? null);
  }

  saveWork(work: Work, isNew = false) {
    this.crud('works', { ...work, updatedAt: new Date().toISOString() }, isNew);
  }

  deleteWork(id: string) {
    this.deleteItem('works', id);
  }

  // Campaigns
  getCampaigns(publishedOnly = false) {
    const items = this.data.campaigns;
    return clone(publishedOnly ? items.filter((c) => c.published) : items);
  }

  getCampaignBySlug(slug: string) {
    return clone(this.data.campaigns.find((c) => c.slug === slug) ?? null);
  }

  saveCampaign(campaign: Campaign, isNew = false) {
    this.crud('campaigns', { ...campaign, updatedAt: new Date().toISOString() }, isNew);
  }

  deleteCampaign(id: string) {
    this.deleteItem('campaigns', id);
  }

  // Donation packages
  getDonationPackages(activeOnly = false) {
    const items = this.data.donationPackages;
    return clone(activeOnly ? items.filter((d) => d.active) : items);
  }

  saveDonationPackage(pkg: DonationPackage, isNew = false) {
    this.crud('donationPackages', pkg, isNew);
  }

  deleteDonationPackage(id: string) {
    this.deleteItem('donationPackages', id);
  }

  // Videos
  getVideos(publishedOnly = false) {
    const items = this.data.videos;
    return clone(publishedOnly ? items.filter((v) => v.published) : items);
  }

  getVideoBySlug(slug: string) {
    return clone(this.data.videos.find((v) => v.slug === slug) ?? null);
  }

  saveVideo(video: Video, isNew = false) {
    this.crud('videos', { ...video, updatedAt: new Date().toISOString() }, isNew);
  }

  deleteVideo(id: string) {
    this.deleteItem('videos', id);
  }

  // Team
  getTeamMembers(publishedOnly = false) {
    const items = this.data.teamMembers;
    return clone(publishedOnly ? items.filter((t) => t.published) : items);
  }

  getTeamMemberBySlug(slug: string) {
    return clone(this.data.teamMembers.find((t) => t.slug === slug) ?? null);
  }

  saveTeamMember(member: TeamMember, isNew = false) {
    this.crud('teamMembers', { ...member, updatedAt: new Date().toISOString() }, isNew);
  }

  deleteTeamMember(id: string) {
    this.deleteItem('teamMembers', id);
  }

  // Locations & Topics
  getLocations() {
    return clone(this.data.locations);
  }

  getLocationBySlug(slug: string) {
    return clone(this.data.locations.find((l) => l.slug === slug) ?? null);
  }

  saveLocation(loc: Location, isNew = false) {
    this.crud('locations', loc, isNew);
  }

  deleteLocation(id: string) {
    this.deleteItem('locations', id);
  }

  getTopics() {
    return clone(this.data.topics);
  }

  getTopicBySlug(slug: string) {
    return clone(this.data.topics.find((t) => t.slug === slug) ?? null);
  }

  saveTopic(topic: Topic, isNew = false) {
    this.crud('topics', topic, isNew);
  }

  deleteTopic(id: string) {
    this.deleteItem('topics', id);
  }

  // Contact
  addContactSubmission(sub: Omit<ContactSubmission, 'id' | 'createdAt'>) {
    const entry: ContactSubmission = {
      ...sub,
      id: `cs_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.data.contactSubmissions.push(entry);
    this.persist();
    return entry;
  }

  getContactSubmissions() {
    return clone(this.data.contactSubmissions);
  }

  // Search
  search(query: string) {
    const q = query.toLowerCase().trim();
    if (!q) return { articles: [], works: [], campaigns: [], videos: [], team: [], locations: [], topics: [] };

    const match = (text: string) => text.toLowerCase().includes(q);

    return {
      articles: this.getArticles(true).filter((a) => match(a.title) || match(a.excerpt)),
      works: this.getWorks(true).filter((w) => match(w.title) || match(w.summary)),
      campaigns: this.getCampaigns(true).filter((c) => match(c.title) || match(c.summary)),
      videos: this.getVideos(true).filter((v) => match(v.title) || match(v.description)),
      team: this.getTeamMembers(true).filter((t) => match(t.name) || match(t.role)),
      locations: this.getLocations().filter((l) => match(l.name) || match(l.region)),
      topics: this.getTopics().filter((t) => match(t.name) || match(t.description)),
    };
  }

  // Dashboard stats
  getDashboardStats() {
    return {
      publishedArticles: this.data.articles.filter((a) => a.published).length,
      draftArticles: this.data.articles.filter((a) => a.status === 'draft').length,
      activeCampaigns: this.data.campaigns.filter((c) => c.active && !c.completed).length,
      totalRaised: this.data.campaigns.reduce((s, c) => s + c.raisedAmount, 0),
      worksCount: this.data.works.filter((w) => w.published).length,
      patientStories: this.data.articles.filter((a) => a.isPatientStory && a.published).length,
      videosCount: this.data.videos.filter((v) => v.published).length,
      teamCount: this.data.teamMembers.filter((t) => t.published).length,
      pendingReview: this.data.articles.filter((a) => a.isPatientStory && !a.medicalReviewed).length,
    };
  }
}

export const contentStore = new ContentStore();
