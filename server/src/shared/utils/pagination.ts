import { ApiError } from '../middleware/error.middleware.js';

export interface PaginationParams {
  page?: number;
  limit?: number;
}

function parseQueryInt(
  value: unknown,
  field: string,
  options: { min: number; max?: number; defaultValue: number }
): number {
  if (value === undefined || value === null || value === '') {
    return options.defaultValue;
  }

  const raw = String(value).trim();
  if (!/^\d+$/.test(raw)) {
    throw new ApiError(400, `${field} must be a positive integer`);
  }

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(parsed)) {
    throw new ApiError(400, `${field} must be a safe integer`);
  }
  if (parsed < options.min) {
    throw new ApiError(400, `${field} must be at least ${options.min}`);
  }

  if (options.max !== undefined) {
    return Math.min(options.max, parsed);
  }

  return parsed;
}

export function getPaginationParams(query: any): { page: number; limit: number; offset: number } {
  const page = parseQueryInt(query.page, 'page', { min: 1, defaultValue: 1 });
  const limit = parseQueryInt(query.limit, 'limit', { min: 1, max: 100, defaultValue: 20 });
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

export function getLimitOffsetParams(query: any): { limit: number; offset: number } {
  const limit = parseQueryInt(query.limit, 'limit', { min: 1, max: 100, defaultValue: 20 });
  const offset = parseQueryInt(query.offset, 'offset', { min: 0, defaultValue: 0 });

  return { limit, offset };
}

export function buildPaginationResponse(page: number, limit: number, total: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
