import crypto from 'crypto';
import { getChapaConfig } from './chapa.config.js';
import type { ChapaWebhookPayload } from './chapa.types.js';

export function verifyChapaWebhookSignature(
  rawBody: string,
  signatureHeader: string | undefined
): boolean {
  const config = getChapaConfig();
  if (!config?.webhookSecret || !signatureHeader) return false;

  const expected = crypto
    .createHmac('sha256', config.webhookSecret)
    .update(rawBody, 'utf8')
    .digest('hex');

  const received = signatureHeader.replace(/^sha256=/, '');
  const a = Buffer.from(expected);
  const b = Buffer.from(received);

  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function parseChapaWebhookPayload(rawBody: string): ChapaWebhookPayload {
  return JSON.parse(rawBody) as ChapaWebhookPayload;
}
