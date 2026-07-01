import { isValidEmail } from '@/lib/api-errors';

export type FieldCheck = { field: string; message: string; valid: boolean };

export function collectFieldChecks(
  checks: Array<{ field: string; error: string | null | undefined }>
): FieldCheck[] {
  return checks
    .filter((check) => check.error)
    .map((check) => ({
      field: check.field,
      message: check.error as string,
      valid: false,
    }));
}

export function requiredField(value: string, label: string): string | null {
  return value.trim() ? null : `${label} is required.`;
}

export function slugField(value: string): string | null {
  const slug = value.trim();
  if (!slug) return 'URL slug is required.';
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return 'Slug must use lowercase letters, numbers, and hyphens only.';
  }
  if (!/[a-z0-9]/.test(slug)) {
    return 'Slug must contain at least one letter or number.';
  }
  return null;
}

export function emailField(value: string, required = false): string | null {
  const trimmed = value.trim();
  if (!trimmed) return required ? 'Email is required.' : null;
  if (!isValidEmail(trimmed)) return 'Enter a valid email address, e.g. name@example.org';
  return null;
}

export function positiveNumberField(
  value: string | number | undefined | null,
  label: string,
  required = false
): string | null {
  if (value === '' || value === undefined || value === null) {
    return required ? `${label} is required.` : null;
  }
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return `${label} must be a valid number.`;
  if (n <= 0) return `${label} must be greater than zero.`;
  return null;
}

export function nonNegativeNumberField(
  value: string | number | undefined | null,
  label: string
): string | null {
  if (value === '' || value === undefined || value === null) return null;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return `${label} must be a valid number.`;
  if (n < 0) return `${label} cannot be negative.`;
  return null;
}

export function coordinateField(value: string, label: string): string | null {
  if (!value.trim()) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return `${label} must be a valid number.`;
  return null;
}

export interface LinkedVideoInput {
  url: string;
  caption?: string;
  category?: string;
}

export function validateLinkedVideos(links: LinkedVideoInput[]): Record<string, string> {
  const errors: Record<string, string> = {};

  links.forEach((link, index) => {
    const url = link.url.trim();
    if (!url) return;

    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors[`linkedVideos.${index}.url`] = 'Video URL must start with http:// or https://';
      }
    } catch {
      errors[`linkedVideos.${index}.url`] =
        'Enter a full YouTube or TikTok URL starting with https://';
    }
  });

  return errors;
}
