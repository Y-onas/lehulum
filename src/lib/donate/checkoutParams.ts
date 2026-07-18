import type { DonationPaymentType } from '@/lib/payments/types';
import { toChapaChargeAmount } from '@/lib/currency';

export type DonateCheckoutTab = 'donation' | 'package' | 'campaign';

export type DonateCheckoutSelection = {
  tab: DonateCheckoutTab;
  amount?: number;
  frequency?: 'one-time' | 'monthly';
  packageId?: string;
  campaignId?: string;
  campaignAmount?: number;
};

export type ResolvedCheckoutSummary = {
  type: string;
  frequency?: string;
  description?: string;
  total: number;
  chargeCurrency?: 'ETB';
  donationType: DonationPaymentType;
  packageId?: string;
  campaignId?: string;
  title?: string;
};

const STORAGE_KEY = 'donate_checkout_path';

export function buildCheckoutSearchParams(selection: DonateCheckoutSelection): URLSearchParams {
  const params = new URLSearchParams();
  params.set('tab', selection.tab);

  if (selection.tab === 'donation') {
    if (selection.amount) params.set('amount', String(selection.amount));
    if (selection.frequency) params.set('frequency', selection.frequency);
  }

  if (selection.tab === 'package' && selection.packageId) {
    params.set('packageId', selection.packageId);
  }

  if (selection.tab === 'campaign') {
    if (selection.campaignId) params.set('campaignId', selection.campaignId);
    if (selection.campaignAmount) params.set('campaignAmount', String(selection.campaignAmount));
  }

  return params;
}

export function buildCheckoutPath(selection: DonateCheckoutSelection): string {
  const params = buildCheckoutSearchParams(selection);
  return `/donate?${params.toString()}`;
}

export function rememberCheckoutPath(path: string) {
  sessionStorage.setItem(STORAGE_KEY, path);
}

export function getCheckoutCancelPath(): string {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (!saved) return '/donate?payment=cancelled';

  const url = new URL(saved, window.location.origin);
  url.searchParams.set('payment', 'cancelled');
  return `${url.pathname}${url.search}`;
}

type ResolveContext = {
  packages: Array<{ id: string; title: string; amount: number; currency: string; description?: string }>;
  campaigns: Array<{ id: string; title: string }>;
  usdToEtbRate: number;
};

export function resolveCheckoutSummary(
  searchParams: URLSearchParams,
  ctx: ResolveContext
): ResolvedCheckoutSummary | null {
  const tab = (searchParams.get('tab') || 'donation') as DonateCheckoutTab;

  if (tab === 'donation') {
    const amount = Number(searchParams.get('amount'));
    const frequency = searchParams.get('frequency') === 'monthly' ? 'monthly' : 'one-time';
    if (!Number.isFinite(amount) || amount <= 0) return null;

    return {
      type: 'General donation',
      frequency: frequency === 'one-time' ? 'One-time' : 'Monthly',
      total: amount,
      donationType: 'general',
    };
  }

  if (tab === 'package') {
    const packageId = searchParams.get('packageId');
    if (!packageId) return null;

    const pkg = ctx.packages.find((p) => p.id === packageId);
    if (!pkg) return null;

    const charge = toChapaChargeAmount(pkg.amount, pkg.currency, ctx.usdToEtbRate);
    return {
      type: 'Package',
      description: pkg.title,
      total: charge.amount,
      chargeCurrency: charge.currency,
      donationType: 'package',
      packageId: pkg.id,
      title: pkg.title,
    };
  }

  if (tab === 'campaign') {
    const campaignId = searchParams.get('campaignId');
    const campaignAmount = Number(searchParams.get('campaignAmount'));
    if (!campaignId || !Number.isFinite(campaignAmount) || campaignAmount <= 0) return null;

    const campaign = ctx.campaigns.find((c) => c.id === campaignId);
    if (!campaign) return null;

    return {
      type: 'Campaign',
      description: campaign.title,
      total: campaignAmount,
      donationType: 'campaign',
      campaignId: campaign.id,
      title: campaign.title,
    };
  }

  return null;
}

export function toPanelSummary(summary: ResolvedCheckoutSummary | null) {
  if (!summary) return null;

  return {
    type: summary.type,
    frequency: summary.frequency,
    description: summary.description,
    total: summary.total,
  };
}
