export type DonationPaymentType = 'general' | 'package' | 'campaign';

export type PaymentStatus = 'pending' | 'success' | 'failed' | 'cancelled';

export interface InitializeCheckoutInput {
  amount: number;
  currency?: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  message?: string;
  anonymous?: boolean;
  donationType?: DonationPaymentType;
  packageId?: string;
  campaignId?: string;
  title?: string;
  description?: string;
  returnUrl?: string;
}

export interface InitializeCheckoutResult {
  id: string;
  txRef: string;
  checkoutUrl: string;
  status: PaymentStatus;
}

export interface PaymentRecord {
  id: string;
  tx_ref: string;
  provider: string;
  donor_email: string;
  donor_first_name?: string | null;
  donor_last_name?: string | null;
  message?: string | null;
  amount: number | string;
  currency: string;
  donation_type: DonationPaymentType;
  package_id?: string;
  campaign_id?: string;
  status: PaymentStatus;
  paid_at?: string;
  created_at: string;
}

export interface PaymentProviderStatus {
  provider: 'chapa';
  enabled: boolean;
  testMode?: boolean;
  publicKey?: string | null;
  webhookConfigured?: boolean;
  testPhone?: string | null;
  testCard?: string | null;
  testInstructions?: string | null;
  usdToEtbRate?: number;
  exchangeRate?: ExchangeRateInfo;
}

export interface ExchangeRateInfo {
  rate: number;
  source: 'manual' | 'env';
  updatedAt: string | null;
}
