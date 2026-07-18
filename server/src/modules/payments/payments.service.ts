import { query, queryOne, transaction } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import type { InitializePaymentInput } from './payments.validation.js';
import { startChapaCheckout, verifyChapaPayment } from './providers/chapa/chapa.service.js';
import { resolveChapaPhone } from './providers/chapa/chapa.phone.js';

type PaymentTransitionRow = {
  id: string;
  campaign_id: string | null;
  donation_type: string;
  amount: string;
  currency: string;
};

interface ApplyPaymentTransitionInput {
  txRef: string;
  status: string;
  isSuccess: boolean;
  providerPayload: unknown;
  providerReference?: string | null;
}

async function applyCampaignDonationSuccess(
  client: { query: (text: string, params?: unknown[]) => Promise<{ rows: unknown[] }> },
  row: PaymentTransitionRow
) {
  if (!row.campaign_id || row.donation_type !== 'campaign') return;

  // Campaign raised totals are derived from successful payment_transactions.
  // Touch the campaign row in the same transaction so downstream caches refresh exactly once.
  await client.query(
    `UPDATE campaigns
     SET updated_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [row.campaign_id]
  );
}

async function applyPaymentStatusTransition(input: ApplyPaymentTransitionInput) {
  return transaction(async (client) => {
    const updated = await client.query(
      `UPDATE payment_transactions
       SET status = $1,
           provider_reference = COALESCE($2, provider_reference),
           provider_payload = $3::jsonb,
           paid_at = CASE WHEN $4 THEN CURRENT_TIMESTAMP ELSE paid_at END,
           updated_at = CURRENT_TIMESTAMP
       WHERE tx_ref = $5 AND status != 'success'
       RETURNING id, campaign_id, donation_type, amount::text, currency`,
      [
        input.status,
        input.providerReference ?? null,
        JSON.stringify(input.providerPayload) ?? null,
        input.isSuccess,
        input.txRef,
      ]
    );

    const row = updated.rows[0] as PaymentTransitionRow | undefined;
    if (!row) {
      return { transitioned: false as const };
    }

    if (input.isSuccess) {
      await applyCampaignDonationSuccess(client, row);
    }

    return { transitioned: true as const, row };
  });
}

export async function createPaymentIntent(input: InitializePaymentInput) {
  const id = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const txRef = id.replace('pay-', 'LPH-');
  const phoneNumber = resolveChapaPhone(input.phoneNumber);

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
      null,
    ]
  );

  try {
    const { checkoutUrl } = await startChapaCheckout({
      amount: input.amount,
      currency: input.currency,
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      phoneNumber,
      title: input.title,
      description: input.description,
      returnUrl: input.returnUrl,
      txRef,
      meta: {
        donation_type: input.donationType,
        package_id: input.packageId || '',
        campaign_id: input.campaignId || '',
        anonymous: input.anonymous ? 'true' : 'false',
      },
    });

    await query(
      'UPDATE payment_transactions SET checkout_url = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [checkoutUrl, id]
    );

    const record = await getPaymentById(id);
    return { ...record, checkoutUrl };
  } catch (error) {
    await query(
      'UPDATE payment_transactions SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['failed', id]
    );
    throw error;
  }
}

export async function verifyAndUpdatePayment(txRef: string) {
  const record = await queryOne<any>(
    'SELECT * FROM payment_transactions WHERE tx_ref = $1',
    [txRef]
  );

  if (!record) {
    throw new ApiError(404, 'Payment record not found');
  }

  if (record.status === 'success') {
    return record;
  }

  const verification = await verifyChapaPayment(txRef);
  const chapaStatus = verification.data?.status?.toLowerCase();
  const status =
    chapaStatus === 'success' ? 'success' : chapaStatus === 'failed' ? 'failed' : 'pending';

  const isSuccess = status === 'success';

  await applyPaymentStatusTransition({
    txRef,
    status,
    isSuccess,
    providerPayload: verification.data || verification,
    providerReference: verification.data?.reference || null,
  });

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

  await applyPaymentStatusTransition({
    txRef,
    status: normalized,
    isSuccess,
    providerPayload: payload,
  });

  return getPaymentByTxRef(txRef);
}

export async function listPayments(filters?: {
  status?: string;
  donationType?: string;
  limit?: number;
  offset?: number;
}) {
  const params: unknown[] = [];
  let index = 1;
  let where = 'WHERE 1=1';

  if (filters?.status) {
    where += ` AND pt.status = $${index++}`;
    params.push(filters.status);
  }

  if (filters?.donationType) {
    where += ` AND pt.donation_type = $${index++}`;
    params.push(filters.donationType);
  }

  const countRow = await queryOne<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM payment_transactions pt ${where}`,
    params
  );

  let sql = `
    SELECT
      pt.*,
      c.title AS campaign_title,
      dp.title AS package_title
    FROM payment_transactions pt
    LEFT JOIN campaigns c ON pt.campaign_id = c.id
    LEFT JOIN donation_packages dp ON pt.package_id = dp.id
    ${where}
    ORDER BY pt.created_at DESC
  `;

  const listParams = [...params];

  if (filters?.limit) {
    sql += ` LIMIT $${index++}`;
    listParams.push(filters.limit);
  }
  if (filters?.offset) {
    sql += ` OFFSET $${index++}`;
    listParams.push(filters.offset);
  }

  const items = await query(sql, listParams);

  return {
    items,
    total: Number(countRow?.count ?? items.length),
  };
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
