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
export function humanizeValidationPath(path: string): string {
  const parts = path.split('.');
  if (parts[0] === 'socialLinks' && parts.length >= 3) {
    const index = Number(parts[1]) + 1;
    const field = parts[2] === 'url' ? 'URL' : 'Platform';
    return `Social link ${index} ${field}`;
  }

  const labels: Record<string, string> = {
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    role: 'Role',
    specialty: 'Specialty',
    bio: 'Bio',
    url: 'URL',
    platform: 'Platform',
  };

  return labels[parts[parts.length - 1]] || path;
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
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Request failed';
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

export function validateSocialLinks(links: SocialLinkInput[]): Record<string, string> {
  const errors: Record<string, string> = {};

  links.forEach((link, index) => {
    const platform = link.platform.trim();
    const url = link.url.trim();

    if (!platform && !url) return;

    if (platform && !url) {
      errors[`socialLinks.${index}.url`] = 'Enter the full profile URL for this platform.';
      return;
    }

    if (url && !platform) {
      errors[`socialLinks.${index}.platform`] = 'Enter a platform name (e.g. LinkedIn).';
      return;
    }

    if (!isValidHttpUrl(url)) {
      errors[`socialLinks.${index}.url`] =
        'Use a full URL starting with https:// — for example https://linkedin.com/in/username. Values like "#" are not accepted.';
    }
  });

  return errors;
}
