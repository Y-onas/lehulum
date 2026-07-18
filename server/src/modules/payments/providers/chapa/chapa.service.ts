import { getChapaConfig, isChapaTestMode } from './chapa.config.js';
import { resolveChapaPhone } from './chapa.phone.js';
import { generateTxRef, initializePayment, verifyPayment } from './chapa.client.js';
import type { ChapaInitializeResponse, ChapaVerifyResponse } from './chapa.types.js';
import { formatMoneyAmount } from '../../../../shared/utils/money.js';

/** Chapa limits customization.title to 16 characters on checkout modal */
const CHAPA_TITLE_MAX = 16;
const CHAPA_DESCRIPTION_MAX = 50;

function chapaCustomization(title?: string, description?: string) {
  const rawTitle = (title || 'Lehulum').trim();
  const rawDescription = (description || 'Donation').trim();

  return {
    title: rawTitle.slice(0, CHAPA_TITLE_MAX),
    description: rawDescription.slice(0, CHAPA_DESCRIPTION_MAX),
  };
}

/** Chapa expects a decimal string; round via minor units to avoid float drift (e.g. 1.005 → 1.01). */
function formatChapaAmount(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Invalid payment amount');
  }
  return formatMoneyAmount(amount, 2);
}

export interface StartChapaCheckoutInput {
  amount: number;
  currency: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  title?: string;
  description?: string;
  txRef?: string;
  returnUrl?: string;
  meta?: Record<string, string>;
}

export async function startChapaCheckout(
  input: StartChapaCheckoutInput
): Promise<{ txRef: string; checkoutUrl: string; raw: ChapaInitializeResponse }> {
  const config = getChapaConfig();
  if (!config) {
    throw new Error('Chapa is not configured');
  }

  const txRef = input.txRef || generateTxRef();
  const phoneNumber = resolveChapaPhone(input.phoneNumber);
  const returnBase = (input.returnUrl || config.returnUrl).replace(/\/$/, '');

  const response = await initializePayment({
    amount: formatChapaAmount(input.amount),
    currency: input.currency,
    email: input.email,
    first_name: input.firstName,
    last_name: input.lastName,
    phone_number: phoneNumber,
    tx_ref: txRef,
    callback_url: config.callbackUrl,
    return_url: `${returnBase}?trx_ref=${encodeURIComponent(txRef)}`,
    customization: chapaCustomization(input.title, input.description),
  });

  const checkoutUrl = response.data?.checkout_url;
  if (!checkoutUrl) {
    throw new Error(response.message || 'Chapa did not return a checkout URL');
  }

  return { txRef, checkoutUrl, raw: response };
}

export async function verifyChapaPayment(txRef: string): Promise<ChapaVerifyResponse> {
  return verifyPayment(txRef);
}
