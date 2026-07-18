import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import type { InitializePaymentInput } from './payments.validation.js';
import { startChapaCheckout, verifyChapaPayment } from './providers/chapa/chapa.service.js';
import { resolveChapaPhone } from './providers/chapa/chapa.phone.js';

import { convertEtbToUsd, convertUsdToEtb } from '../../shared/utils/currency.js';

async function amountForCampaignLedger(
  paymentAmount: number,
  paymentCurrency: string,
  campaignCurrency: string
) {
  if (paymentCurrency === campaignCurrency) return paymentAmount;
  if (paymentCurrency === 'ETB' && campaignCurrency === 'USD') {
    return convertEtbToUsd(paymentAmount);
  }
  if (paymentCurrency === 'USD' && campaignCurrency === 'ETB') {
    return convertUsdToEtb(paymentAmount);
  }
  return paymentAmount;
}

async function updateCampaignRaisedAmount(campaignId: string, paymentAmount: number, paymentCurrency: string) {
  const campaign = await queryOne<{ currency: string }>(
    'SELECT currency FROM campaigns WHERE id = $1',
    [campaignId]
  );
  if (!campaign) return;

  const amountToAdd = await amountForCampaignLedger(
    paymentAmount,
    paymentCurrency,
    campaign.currency || 'USD'
  );

  await query(
    `UPDATE campaigns
     SET raised_amount = COALESCE(raised_amount, 0) + $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [amountToAdd, campaignId]
  );
}

export async function createPaymentIntent(input: InitializePaymentInput) {
  const id = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  const phoneNumber = resolveChapaPhone(input.phoneNumber);

  const { txRef, checkoutUrl } = await startChapaCheckout({
    amount: input.amount,
    currency: input.currency,
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    phoneNumber,
    title: input.title,
    description: input.description,
    returnUrl: input.returnUrl,
    txRef: id.replace('pay-', 'LPH-'),
    meta: {
      donation_type: input.donationType,
      package_id: input.packageId || '',
      campaign_id: input.campaignId || '',
      anonymous: input.anonymous ? 'true' : 'false',
    },
  });

  await query(
    `INSERT INTO payment_transactions (
      id, tx_ref, provider, donor_email, donor_first_name, donor_last_name,
      donor_phone, amount, currency, donation_type, package_id, campaign_id,
      message, anonymous, status, checkout_url
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
    [
      id,
      txRef,
      'chapa',
      input.email,
      input.firstName,
      input.lastName,
      phoneNumber,
      input.amount,
      input.currency,
      input.donationType,
      input.packageId || null,
      input.campaignId || null,
      input.message || null,
      input.anonymous === true,
      'pending',
      checkoutUrl,
    ]
  );

  const record = await getPaymentById(id);
  return { ...record, checkoutUrl };
}

export async function verifyAndUpdatePayment(txRef: string) {
  const record = await queryOne<any>(
    'SELECT * FROM payment_transactions WHERE tx_ref = $1',
    [txRef]
  );

  if (!record) {
    throw new ApiError(404, 'Payment record not found');
  }

  const verification = await verifyChapaPayment(txRef);
  const chapaStatus = verification.data?.status?.toLowerCase();
  const status =
    chapaStatus === 'success' ? 'success' : chapaStatus === 'failed' ? 'failed' : 'pending';

  const isSuccess = status === 'success';

  await query(
    `UPDATE payment_transactions
     SET status = $1,
         provider_reference = $2,
         provider_payload = $3::jsonb,
         paid_at = CASE WHEN $4 THEN CURRENT_TIMESTAMP ELSE paid_at END,
         updated_at = CURRENT_TIMESTAMP
     WHERE tx_ref = $5`,
    [
      status,
      verification.data?.reference || null,
      JSON.stringify(verification.data || verification),
      isSuccess,
      txRef,
    ]
  );

  if (status === 'success' && record.campaign_id) {
    await updateCampaignRaisedAmount(
      record.campaign_id,
      Number(record.amount),
      record.currency || 'ETB'
    );
  }

  return getPaymentByTxRef(txRef);
}

export async function handleChapaWebhook(txRef: string, status: string, payload: unknown) {
  const normalized =
    status.toLowerCase() === 'success'
      ? 'success'
      : status.toLowerCase() === 'failed'
        ? 'failed'
        : 'pending';

  const record = await queryOne<any>(
    'SELECT * FROM payment_transactions WHERE tx_ref = $1',
    [txRef]
  );

  if (!record) return null;

  if (record.status === 'success') return record;

  const isSuccess = normalized === 'success';

  await query(
    `UPDATE payment_transactions
     SET status = $1,
         provider_payload = $2::jsonb,
         paid_at = CASE WHEN $3 THEN CURRENT_TIMESTAMP ELSE paid_at END,
         updated_at = CURRENT_TIMESTAMP
     WHERE tx_ref = $4`,
    [normalized, JSON.stringify(payload), isSuccess, txRef]
  );

  if (normalized === 'success' && record.campaign_id) {
    await updateCampaignRaisedAmount(
      record.campaign_id,
      Number(record.amount),
      record.currency || 'ETB'
    );
  }

  return getPaymentByTxRef(txRef);
}

export async function listPayments(filters?: {
  status?: string;
  limit?: number;
  offset?: number;
}) {
  let sql = 'SELECT * FROM payment_transactions WHERE 1=1';
  const params: unknown[] = [];
  let index = 1;

  if (filters?.status) {
    sql += ` AND status = $${index++}`;
    params.push(filters.status);
  }

  sql += ' ORDER BY created_at DESC';

  if (filters?.limit) {
    sql += ` LIMIT $${index++}`;
    params.push(filters.limit);
  }
  if (filters?.offset) {
    sql += ` OFFSET $${index++}`;
    params.push(filters.offset);
  }

  return query(sql, params);
}

export async function getPaymentById(id: string) {
  const record = await queryOne('SELECT * FROM payment_transactions WHERE id = $1', [id]);
  if (!record) throw new ApiError(404, 'Payment not found');
  return record;
}

export async function getPaymentByTxRef(txRef: string) {
  const record = await queryOne('SELECT * FROM payment_transactions WHERE tx_ref = $1', [txRef]);
  if (!record) throw new ApiError(404, 'Payment not found');
  return record;
}
