export type UserRole =
  | 'SuperAdmin'
  | 'ContentManager'
  | 'MedicalReviewer'
  | 'CampaignManager'
  | 'MediaManager'
  | 'Viewer';

export type ContentStatus = 'draft' | 'published' | 'archived';

export type ContentBlockType =
  | 'richText'
  | 'heading'
  | 'paragraph'
  | 'image'
  | 'imageWithCaption'
  | 'videoEmbed'
  | 'pullQuote'
  | 'statisticBlock'
  | 'ctaBlock'
  | 'donationCta'
  | 'relatedStoryCard'
  | 'twoColumnContent'
  | 'timelineBlock'
  | 'faqBlock'
  | 'documentDownload';

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  data: Record<string, unknown>;
}

export interface PullQuote {
  text: string;
  author?: string;
  role?: string;
}

export interface SeoFields {
  seoTitle?: string;
  seoDescription?: string;
  openGraphImage?: string;
  canonicalUrl?: string;
}

export interface BaseContent extends SeoFields {
  id: string;
  slug: string;
  published: boolean;
  status: ContentStatus;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  scheduledAt?: string;
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
}

export interface Location {
  id: string;
  name: string;
  slug: string;
  region: string;
  description: string;
  mapCoordinates?: { lat: number; lng: number };
  relatedWorkIds: string[];
  relatedCampaignIds: string[];
  relatedStoryIds: string[];
}

export interface Article extends BaseContent {
  title: string;
  excerpt: string;
  heroImage: string;
  cardImage?: string;
  heroImageAlt: string;
  category: string;
  topicIds: string[];
  locationId?: string;
  country: string;
  region: string;
  publishDate: string;
  author: string;
  authorRole: string;
  readingTime: number;
  contentBlocks: ContentBlock[];
  pullQuotes: PullQuote[];
  gallery: string[];
  relatedVideoIds: string[];
  relatedCampaignId?: string;
  relatedWorkId?: string;
  patientConsentConfirmed: boolean;
  medicalReviewed: boolean;
  patientNameHidden: boolean;
  sensitiveImageWarning: boolean;
  isPatientStory: boolean;
  storyTypeId?: string;
  storyTypeSlug?: string;
}

export interface Work extends BaseContent {
  title: string;
  locationId: string;
  town: string;
  region: string;
  dateStarted: string;
  dateCompleted?: string;
  projectType: string;
  summary: string;
  description: string;
  heroImage: string;
  gallery: string[];
  servicesProvided: string[];
  patientsScreened: number;
  consultationsCompleted: number;
  referralsMade: number;
  proceduresSupported: number;
  partners: string[];
  doctorsInvolved: string[];
  relatedStoryIds: string[];
  relatedVideoIds: string[];
  relatedCampaignId?: string;
}

export interface CampaignUpdate {
  id: string;
  date: string;
  title: string;
  content: string;
}

export interface Campaign extends BaseContent {
  title: string;
  campaignType: string;
  locationId: string;
  summary: string;
  description: string;
  heroImage: string;
  goalAmount: number;
  raisedAmount: number;
  currency: string;
  startDate: string;
  endDate?: string;
  active: boolean;
  completed: boolean;
  donationPackageIds: string[];
  campaignUpdates: CampaignUpdate[];
  relatedStoryIds: string[];
  relatedWorkIds: string[];
  relatedVideoIds?: string[];
}

export type DonationType =
  | 'one-time'
  | 'monthly'
  | 'custom'
  | 'consultation'
  | 'medicine'
  | 'transport'
  | 'hearing-test'
  | 'hearing-aid'
  | 'full-treatment'
  | 'campaign-day'
  | 'full-campaign';

export interface DonationPackage {
  id: string;
  title: string;
  slug: string;
  amount: number;
  currency: string;
  donationType: DonationType;
  description: string;
  whatItCovers: string[];
  icon: string;
  linkedCampaignId?: string;
  active: boolean;
}

export interface Video extends BaseContent {
  title: string;
  youtubeUrl: string;
  platform?: 'youtube' | 'tiktok';
  thumbnail: string;
  description: string;
  locationId?: string;
  date: string;
  category: string;
  videoGroup?: 'work' | 'story' | 'campaign' | 'other';
  relatedPatientStoryId?: string;
  relatedCampaignId?: string;
  consentConfirmed: boolean;
}

export interface TeamDepartment {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
}

export interface TeamMember extends BaseContent {
  name: string;
  role: string;
  specialty: string;
  bio: string;
  image: string;
  email?: string;
  phone?: string;
  socialLinks: Record<string, string>;
  qualifications: string[];
  yearsExperience: number;
  department: string;
  departmentId?: string;
}

export interface ImpactStat {
  id: string;
  number: string;
  label: string;
  description: string;
  image: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface Partner {
  id: string;
  name: string;
  logo?: string;
}

export interface HomepageConfig {
  heroHeadline: string;
  heroSubtitle: string;
  heroImage: string;
  heroCaption: string;
  primaryCtaLabel: string;
  primaryCtaLink: string;
  secondaryCtaLabel: string;
  secondaryCtaLink: string;
  aboutHeading: string;
  aboutBody: string;
  aboutImage: string;
  impactStats: ImpactStat[];
  featuredCampaignIds: string[];
  featuredStoryIds: string[];
  featuredVideoIds: string[];
  featuredWorkIds: string[];
  featuredTeamIds: string[];
  featuredStoryHighlightId?: string;
  donationCtaHeadline: string;
  donationCtaBody: string;
  donationCtaImage: string;
  ctaEquipmentImage: string;
  howToHelpCardImages: string[];
  faqItems: FaqItem[];
  partners: Partner[];
}

export interface HomePageImpactStatImages {
  patientsScreened: string;
  communitiesReached: string;
  consultationsCompleted: string;
}

export interface HomePageImagesConfig {
  heroImage: string;
  donationCtaImage: string;
  ctaEquipmentImage: string;
  impactStatImages: HomePageImpactStatImages;
  howToHelpCardImages: string[];
}

export interface ContactPageConfig {
  heroImage: string;
  heroTitle: string;
  heroHighlight: string;
  sectionLabel: string;
  heading: string;
  intro: string;
  infoNote: string;
}

export interface AboutPageConfig {
  heroLabel: string;
  heroTitle: string;
  heroIntro: string;
  missionTitle: string;
  visionTitle: string;
  storySectionLabel: string;
  storyHeading: string;
  aboutBody: string;
  aboutImage: string;
  impactSectionTitle: string;
  valuesSectionLabel: string;
  valuesHeading: string;
  ctaTeamLabel: string;
  ctaTeamLink: string;
  ctaSupportLabel: string;
  ctaSupportLink: string;
}

export interface SiteSettings {
  orgName: string;
  tagline: string;
  motto: string;
  logo: string;
  primaryColor: string;
  contactEmail: string;
  donationEmail?: string;
  phone: string;
  address: string;
  socialLinks: Record<string, string>;
  youtubeChannel: string;
  footerMarqueeWords: string[];
  footerLinks: { label: string; href: string }[];
  footerText: string;
  mission: string;
  vision: string;
  aboutHistory: string;
  values: string[];
  aboutPage: AboutPageConfig;
  contactPage: ContactPageConfig;
  homePage: Partial<HomePageImagesConfig>;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface ContactSubmission {
  id: string;
  type: 'contact' | 'outreach' | 'partnership';
  name: string;
  email: string;
  phone?: string;
  message: string;
  createdAt: string;
}

export interface SectionPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  summary?: string;
  heroImage: string;
  cardImage?: string;
  authorName: string;
  authorRole: string;
  locationId?: string;
  locationName?: string;
  publishedDate: string;
  readTimeMinutes: number;
  status: ContentStatus;
  published: boolean;
  featured: boolean;
  seoTitle?: string;
  seoDescription?: string;
  contentBlocks: ContentBlock[];
  accessInfo?: string;
  contactEmail?: string;
  methodology?: string;
  findingsSummary?: string;
  publicationUrl?: string;
  publicationSource?: string;
  previewImageUrl?: string;
  previewDescription?: string;
  teamMemberIds?: string[];
  teamMembers?: Array<{ id: string; name: string; slug: string }>;
  createdAt: string;
  updatedAt: string;
}

export interface CMSData {
  articles: Article[];
  teleHealthPosts: SectionPost[];
  researchPosts: SectionPost[];
  works: Work[];
  campaigns: Campaign[];
  donationPackages: DonationPackage[];
  videos: Video[];
  teamMembers: TeamMember[];
  teamDepartments: TeamDepartment[];
  locations: Location[];
  topics: Topic[];
  homepage: HomepageConfig;
  siteSettings: SiteSettings;
  contactSubmissions: ContactSubmission[];
}

export type ContentCollectionKey =
  | 'articles'
  | 'works'
  | 'campaigns'
  | 'donationPackages'
  | 'videos'
  | 'teamMembers'
  | 'teamDepartments'
  | 'locations'
  | 'topics';
