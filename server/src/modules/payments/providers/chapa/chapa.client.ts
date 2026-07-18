import { ApiError } from '../../../../shared/middleware/error.middleware.js';
import { getChapaConfig } from './chapa.config.js';
import type {
  ChapaInitializeRequest,
  ChapaInitializeResponse,
  ChapaVerifyResponse,
} from './chapa.types.js';

const CHAPA_REQUEST_TIMEOUT_MS = 15_000;

async function chapaRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const config = getChapaConfig();
  if (!config) {
    throw new ApiError(503, 'Chapa payment is not configured');
  }

  let response: Response;
  let rawText: string;
  try {
    response = await fetch(`${config.baseUrl}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> | undefined),
      },
      signal: AbortSignal.timeout(CHAPA_REQUEST_TIMEOUT_MS),
    });
    rawText = await response.text();
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError')
    ) {
      throw new ApiError(504, 'Chapa request timed out');
    }
    throw error;
  }
  let body: {
    message?: string | Record<string, string[]>;
    status?: string;
    errors?: Record<string, string[]>;
  } = {};

  try {
    body = rawText ? JSON.parse(rawText) : {};
  } catch {
    body = { message: rawText.slice(0, 200) };
  }

  if (!response.ok) {
    const nested =
      body.message && typeof body.message === 'object'
        ? Object.entries(body.message as Record<string, string[]>)
            .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
            .join('; ')
        : '';
    const detail =
      typeof body.message === 'string'
        ? body.message
        : nested ||
          (body.errors
            ? Object.entries(body.errors)
                .map(([field, msgs]) => `${field}: ${msgs.join(', ')}`)
                .join('; ')
            : rawText
              ? rawText.slice(0, 200)
              : '');
    const message = detail || `Chapa request failed (${response.status})`;
    throw new ApiError(response.status >= 500 ? 502 : 400, message);
  }

  return body as T;
}

export function generateTxRef(prefix = 'LPH'): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${stamp}-${random}`;
}

export async function initializePayment(
  payload: ChapaInitializeRequest
): Promise<ChapaInitializeResponse> {
  return chapaRequest<ChapaInitializeResponse>('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyPayment(txRef: string): Promise<ChapaVerifyResponse> {
  return chapaRequest<ChapaVerifyResponse>(`/transaction/verify/${encodeURIComponent(txRef)}`);
}
