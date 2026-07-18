/** USD → ETB rate for displaying/charging packages stored in USD via Chapa (ETB). */

const FALLBACK_RATE = 160;

export function getEnvUsdToEtbRate(): number {
  const rate = Number(import.meta.env.VITE_USD_TO_ETB);
  return Number.isFinite(rate) && rate > 0 ? rate : FALLBACK_RATE;
}

export function convertUsdToEtb(usdAmount: number, rate: number): number {
  return Math.round(usdAmount * rate);
}

/** Chapa charges in ETB — convert USD package prices for checkout. */
export function toChapaChargeAmount(
  amount: number,
  currency = 'USD',
  rate: number
): { amount: number; currency: 'ETB' } {
  const code = currency.toUpperCase();
  if (code === 'ETB') {
    return { amount: Math.round(amount), currency: 'ETB' };
  }
  return { amount: convertUsdToEtb(amount, rate), currency: 'ETB' };
}

export function formatUsdAndEtb(usdAmount: number, currency = 'USD', rate: number): string {
  if (currency.toUpperCase() === 'ETB') {
    return `${Math.round(usdAmount).toLocaleString()} ETB`;
  }
  const etb = convertUsdToEtb(usdAmount, rate);
  return `${etb.toLocaleString()} ETB ($${usdAmount.toLocaleString()} USD)`;
}
