export interface ValidationDetail {
  path: string;
  message: string;
}

export class ApiValidationError extends Error {
  status: number;
  details: ValidationDetail[];

  constructor(message: string, status: number, details: ValidationDetail[] = []) {
    super(message);
    this.name = 'ApiValidationError';
    this.status = status;
    this.details = details;
  }
}

/** Turn API paths like `socialLinks.0.url` into readable labels. */
function camelToLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

const FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  slug: 'URL slug',
  excerpt: 'Short description',
  summary: 'Summary',
  description: 'Description',
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  role: 'Role',
  specialty: 'Specialty',
  bio: 'Bio',
  url: 'URL',
  platform: 'Platform',
  region: 'Region',
  latitude: 'Latitude',
  longitude: 'Longitude',
  storyTypeId: 'Story type',
  locationId: 'Location',
  authorName: 'Author name',
  authorRole: 'Author role',
  publishedDate: 'Published date',
  readTimeMinutes: 'Read time',
  heroImageId: 'Hero image',
  cardImageId: 'Card image',
  goalAmount: 'Goal amount',
  raisedAmountManual: 'Raised amount',
  currency: 'Currency',
  startDate: 'Start date',
  endDate: 'End date',
  dateStarted: 'Start date',
  dateCompleted: 'End date',
  projectType: 'Program type',
  patientsScreened: 'Patients screened',
  consultationsCompleted: 'Consultations completed',
  referralsMade: 'Referrals made',
  proceduresSupported: 'Procedures supported',
  seoTitle: 'SEO title',
  seoDescription: 'SEO description',
  organizationName: 'Organization name',
  tagline: 'Tagline',
  motto: 'Motto',
  address: 'Address',
  contactEmail: 'Contact email',
  methodology: 'Methodology',
  findingsSummary: 'Findings summary',
  publicationUrl: 'Publication URL',
  accessInfo: 'Access info',
  imageId: 'Image',
  imageUrl: 'Image URL',
  caption: 'Caption',
  credit: 'Photo credit',
  content: 'Content',
  heading: 'Heading',
  departmentId: 'Department',
  qualifications: 'Qualifications',
  yearsExperience: 'Years of experience',
  sortOrder: 'Sort order',
};

export function humanizeValidationPath(path: string): string {
  const parts = path.split('.');

  if (parts[0] === 'socialLinks' && parts.length >= 3) {
    const index = Number(parts[1]) + 1;
    const field = FIELD_LABELS[parts[2]] || camelToLabel(parts[2]);
    return `Social link ${index} — ${field}`;
  }

  if (parts[0] === 'contentBlocks' && parts.length >= 2) {
    const blockNum = Number(parts[1]) + 1;
    const field = parts[2] ? FIELD_LABELS[parts[2]] || camelToLabel(parts[2]) : '';
    return field ? `Content block ${blockNum} — ${field}` : `Content block ${blockNum}`;
  }

  if (parts[0] === 'linkedVideos' && parts.length >= 2) {
    const videoNum = Number(parts[1]) + 1;
    const field = parts[2] ? FIELD_LABELS[parts[2]] || camelToLabel(parts[2]) : 'URL';
    return `Video link ${videoNum} — ${field}`;
  }

  if (parts[0] === 'impactStats' && parts.length >= 2) {
    const statNum = Number(parts[1]) + 1;
    const field = parts[2] ? FIELD_LABELS[parts[2]] || camelToLabel(parts[2]) : 'Value';
    return `Impact stat ${statNum} — ${field}`;
  }

  const last = parts[parts.length - 1];
  return FIELD_LABELS[last] || camelToLabel(last);
}

export function formatApiValidationDetails(details: ValidationDetail[]): string {
  return details
    .map((item) => `${humanizeValidationPath(item.path)}: ${item.message}`)
    .join(' · ');
}

export function formatApiError(error: unknown): string {
  if (error instanceof ApiValidationError) {
    if (error.details.length > 0) {
      return formatApiValidationDetails(error.details);
    }
    return error.message || 'Please check the highlighted fields and try again.';
  }
  if (error instanceof Error) {
    const msg = error.message || '';
    if (/internal server error/i.test(msg) || /request failed with status 500/i.test(msg)) {
      return 'Something went wrong while saving. Please review required fields and try again.';
    }
    if (/request failed with status 4\d\d/i.test(msg) && !msg.includes(':')) {
      return 'The server rejected this form. Please check required fields and try again.';
    }
    return msg || 'Request failed. Please try again.';
  }
  return 'Request failed. Please try again.';
}

export function mapValidationDetailsToFields(details: ValidationDetail[]): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const item of details) {
    mapped[item.path] = item.message;
  }
  return mapped;
}

export function normalizeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidHttpUrl(raw: string): boolean {
  const value = normalizeHttpUrl(raw);
  if (!value) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    // Reject placeholder-only values like "#"
    if (!parsed.hostname || parsed.hostname === '#') return false;
    return true;
  } catch {
    return false;
  }
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export interface SocialLinkInput {
  platform: string;
  url: string;
}

export function validateSocialLinks(
  links: SocialLinkInput[],
  options?: { allowEmptyUrls?: boolean }
): Record<string, string> {
  const errors: Record<string, string> = {};
  const allowEmptyUrls = options?.allowEmptyUrls ?? false;

  links.forEach((link, index) => {
    const platform = link.platform.trim();
    const url = link.url.trim();

    if (!platform && !url) return;

    if (!url) {
      if (allowEmptyUrls) return;
      if (platform) {
        errors[`socialLinks.${index}.url`] = 'Enter a URL for this platform or clear the row.';
      }
      return;
    }

    if (!platform) {
      errors[`socialLinks.${index}.platform`] = 'Enter a platform name (e.g. LinkedIn).';
      return;
    }

    if (!isValidHttpUrl(url)) {
      errors[`socialLinks.${index}.url`] =
        'Enter a valid web link (paste the URL from the platform as-is). Placeholder values like "#" are not accepted.';
    }
  });

  return errors;
}
