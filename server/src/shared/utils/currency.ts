import {
  getUsdToEtbRate as resolveUsdToEtbRate,
} from '../../modules/payments/exchange-rate.service.js';

export { getExchangeRateInfo } from '../../modules/payments/exchange-rate.service.js';
export type { ExchangeRateInfo } from '../../modules/payments/exchange-rate.service.js';

export async function getUsdToEtbRate(): Promise<number> {
  return resolveUsdToEtbRate();
}

export async function convertUsdToEtb(usdAmount: number, rate?: number): Promise<number> {
  const resolvedRate = rate ?? (await getUsdToEtbRate());
  return Math.round(usdAmount * resolvedRate);
}

export async function convertEtbToUsd(etbAmount: number, rate?: number): Promise<number> {
  const resolvedRate = rate ?? (await getUsdToEtbRate());
  return Number((etbAmount / resolvedRate).toFixed(2));
}
