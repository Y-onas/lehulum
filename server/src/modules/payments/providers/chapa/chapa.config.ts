export interface ChapaConfig {
  secretKey: string;
  webhookSecret?: string;
  baseUrl: string;
  callbackUrl: string;
  returnUrl: string;
}

export function getChapaConfig(): ChapaConfig | null {
  const secretKey = process.env.CHAPA_SECRET_KEY?.trim();
  if (!secretKey) return null;

  const appUrl = (
    process.env.APP_URL ||
    process.env.VITE_APP_URL ||
    'http://localhost:3000'
  ).replace(/\/$/, '');

  const apiUrl = (
    process.env.API_URL ||
    process.env.VITE_API_URL?.replace(/\/api\/?$/, '') ||
    'http://localhost:3001'
  ).replace(/\/$/, '');

  return {
    secretKey,
    webhookSecret: process.env.CHAPA_WEBHOOK_SECRET?.trim(),
    baseUrl: process.env.CHAPA_BASE_URL?.trim() || 'https://api.chapa.co/v1',
    callbackUrl:
      process.env.CHAPA_CALLBACK_URL?.trim() || `${apiUrl}/api/payments/chapa/callback`,
    returnUrl: process.env.CHAPA_RETURN_URL?.trim() || `${appUrl}/donate/callback`,
  };
}

export function isChapaEnabled(): boolean {
  return Boolean(process.env.CHAPA_SECRET_KEY?.trim());
}

export function isChapaTestMode(): boolean {
  const key = process.env.CHAPA_SECRET_KEY?.trim() || '';
  return key.startsWith('CHASECK_TEST');
}

export function getChapaPublicKey(): string | null {
  return process.env.CHAPA_PUBLIC_KEY?.trim() || null;
}
