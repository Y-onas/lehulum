import type { DonationPaymentType, PaymentStatus } from './types';

export interface AdminPaymentRow {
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
  campaign_id?: string | null;
  package_id?: string | null;
  campaign_title?: string | null;
  package_title?: string | null;
  status: PaymentStatus;
  created_at: string;
  paid_at?: string | null;
}

export function paymentDonorName(row: AdminPaymentRow): string {
  const name = [row.donor_first_name, row.donor_last_name].filter(Boolean).join(' ').trim();
  return name || row.donor_email;
}

export function formatPaymentAmount(row: AdminPaymentRow): string {
  return `${Number(row.amount).toLocaleString()} ${row.currency}`;
}

export function paymentTargetLabel(row: AdminPaymentRow): string {
  if (row.donation_type === 'campaign') return row.campaign_title || 'Campaign';
  if (row.donation_type === 'package') return row.package_title || 'Package';
  return 'General donation';
}

export function formatPaymentDate(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleString();
}

export function donationTypeLabel(type: DonationPaymentType): string {
  if (type === 'campaign') return 'Campaign';
  if (type === 'package') return 'Package';
  return 'General';
}
