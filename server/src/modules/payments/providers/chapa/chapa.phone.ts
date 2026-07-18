import { ApiError } from '../../../../shared/middleware/error.middleware.js';
import { isChapaTestMode } from './chapa.config.js';

/** Chapa docs example test mobile — required for sandbox Telebirr/mobile payments */
export const DEFAULT_CHAPA_TEST_PHONE = '0912345678';

export function getChapaTestPhone(): string {
  return process.env.CHAPA_TEST_PHONE?.trim() || DEFAULT_CHAPA_TEST_PHONE;
}

export function normalizeEthiopianPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');

  if (digits.startsWith('251') && digits.length === 12) {
    return `0${digits.slice(3)}`;
  }

  if (digits.length === 9 && /^[79]/.test(digits)) {
    return `0${digits}`;
  }

  if (/^0[79]\d{8}$/.test(digits)) {
    return digits;
  }

  return null;
}

export function resolveChapaPhone(phone: string | undefined): string {
  if (isChapaTestMode()) {
    return getChapaTestPhone();
  }

  const normalized = phone ? normalizeEthiopianPhone(phone) : null;
  if (!normalized) {
    throw new ApiError(
      400,
      'Phone is required and must be 10 digits starting with 09 or 07 (e.g. 0912345678)'
    );
  }

  return normalized;
}
