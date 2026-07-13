import { queryOne } from '../../config/database.js';

const FALLBACK_RATE = 160;
const CACHE_MS = 60_000;

export type ExchangeRateSource = 'manual' | 'env';

export interface ExchangeRateInfo {
  rate: number;
  source: ExchangeRateSource;
  updatedAt: string | null;
}

let cached: ExchangeRateInfo | null = null;
let cacheTime = 0;

function envFallbackRate(): number {
  const rate = Number(process.env.USD_TO_ETB);
  return Number.isFinite(rate) && rate > 0 ? rate : FALLBACK_RATE;
}

function normalizeRate(rate: unknown): number | null {
  const value = Number(rate);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100) / 100;
}

export function invalidateExchangeRateCache() {
  cached = null;
  cacheTime = 0;
}

export async function getExchangeRateInfo(): Promise<ExchangeRateInfo> {
  if (cached && Date.now() - cacheTime < CACHE_MS) {
    return cached;
  }

  const row = await queryOne<{
    usd_to_etb_rate: string | null;
    usd_to_etb_source: string | null;
    usd_to_etb_updated_at: string | null;
  }>(
    `SELECT usd_to_etb_rate, usd_to_etb_source, usd_to_etb_updated_at
     FROM site_settings WHERE id = $1`,
    ['global']
  );

  const dbRate = normalizeRate(row?.usd_to_etb_rate);
  if (dbRate) {
    cached = {
      rate: dbRate,
      source: 'manual',
      updatedAt: row?.usd_to_etb_updated_at || null,
    };
  } else {
    cached = {
      rate: envFallbackRate(),
      source: 'env',
      updatedAt: null,
    };
  }

  cacheTime = Date.now();
  return cached;
}

export async function getUsdToEtbRate(): Promise<number> {
  const info = await getExchangeRateInfo();
  return info.rate;
}
