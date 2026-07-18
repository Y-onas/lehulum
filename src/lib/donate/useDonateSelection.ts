import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useCampaigns, useDonationPackages } from '@/contexts/CMSContext';
import { getEnvUsdToEtbRate, toChapaChargeAmount } from '@/lib/currency';
import {
  buildCheckoutSearchParams,
  resolveCheckoutSummary,
  type DonateCheckoutTab,
} from '@/lib/donate/checkoutParams';

const PRESET_AMOUNTS_ETB = [500, 1000, 2500, 5000];

export function useDonateSelection(options?: { syncUrl?: boolean; campaignSlug?: string | null }) {
  const syncUrl = options?.syncUrl ?? false;
  const campaignSlugFromUrl = options?.campaignSlug ?? null;

  const [searchParams, setSearchParams] = useSearchParams();
  const allCampaigns = useCampaigns();
  const campaigns = useMemo(
    () => allCampaigns.filter((c) => c.active && !c.completed),
    [allCampaigns]
  );
  const campaignIds = useMemo(() => campaigns.map((c) => c.id).join(','), [campaigns]);
  const packages = useDonationPackages();
  const appliedSlugRef = useRef<string | null>(null);
  const usdToEtbRate = getEnvUsdToEtbRate();

  const activeTab = (searchParams.get('tab') ||
    (campaignSlugFromUrl ? 'campaign' : 'donation')) as DonateCheckoutTab;

  const [donationType, setDonationType] = useState<'one-time' | 'monthly'>(() =>
    searchParams.get('frequency') === 'monthly' ? 'monthly' : 'one-time'
  );
  const [amount, setAmount] = useState(() => Number(searchParams.get('amount')) || 1000);
  const [customAmount, setCustomAmount] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<string | null>(
    () => searchParams.get('packageId')
  );
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    () => searchParams.get('campaignId')
  );
  const [customCampaignAmount, setCustomCampaignAmount] = useState(
    () => searchParams.get('campaignAmount') || ''
  );

  useEffect(() => {
    if (!campaignSlugFromUrl) {
      appliedSlugRef.current = null;
      return;
    }

    if (appliedSlugRef.current === campaignSlugFromUrl) return;

    const campaign = campaigns.find((c) => c.slug === campaignSlugFromUrl);
    if (!campaign) return;

    setSelectedCampaignId(campaign.id);
    appliedSlugRef.current = campaignSlugFromUrl;
  }, [campaignSlugFromUrl, campaignIds, campaigns]);

  useEffect(() => {
    if (campaignSlugFromUrl || activeTab !== 'campaign' || campaigns.length === 0) return;

    setSelectedCampaignId((current) => {
      if (current && campaigns.some((c) => c.id === current)) return current;
      return campaigns[0].id;
    });
  }, [campaignSlugFromUrl, activeTab, campaignIds, campaigns]);

  const summary = useMemo(() => {
    if (activeTab === 'donation') {
      const finalAmount = customAmount ? Number(customAmount) : amount;
      if (!finalAmount || finalAmount <= 0) return null;
      return { total: finalAmount };
    }

    if (activeTab === 'package' && selectedPackage) {
      const pkg = packages.find((p) => p.id === selectedPackage);
      if (pkg) {
        const charge = toChapaChargeAmount(pkg.amount, pkg.currency, usdToEtbRate);
        return { total: charge.amount };
      }
    }

    if (activeTab === 'campaign' && selectedCampaignId) {
      const campaignAmount = customCampaignAmount ? Number(customCampaignAmount) : 0;
      if (campaignAmount > 0) return { total: campaignAmount };
    }

    return null;
  }, [
    activeTab,
    amount,
    customAmount,
    customCampaignAmount,
    packages,
    selectedCampaignId,
    selectedPackage,
    usdToEtbRate,
  ]);

  const resolvedSummary = useMemo(
    () =>
      resolveCheckoutSummary(
        buildCheckoutSearchParams({
          tab: activeTab,
          amount:
            activeTab === 'donation'
              ? customAmount
                ? Number(customAmount)
                : amount
              : undefined,
          frequency: donationType,
          packageId: selectedPackage || undefined,
          campaignId: selectedCampaignId || undefined,
          campaignAmount: customCampaignAmount ? Number(customCampaignAmount) : undefined,
        }),
        { packages, campaigns, usdToEtbRate }
      ),
    [
      activeTab,
      amount,
      campaigns,
      customAmount,
      customCampaignAmount,
      donationType,
      packages,
      selectedCampaignId,
      selectedPackage,
      usdToEtbRate,
    ]
  );

  useEffect(() => {
    if (!syncUrl) return;

    setSearchParams(
      (prev) => {
        const params = buildCheckoutSearchParams({
          tab: activeTab,
          amount:
            activeTab === 'donation' ? (customAmount ? Number(customAmount) : amount) : undefined,
          frequency: donationType,
          packageId: selectedPackage || undefined,
          campaignId: selectedCampaignId || undefined,
          campaignAmount: customCampaignAmount ? Number(customCampaignAmount) : undefined,
        });

        const payment = prev.get('payment');
        if (payment) params.set('payment', payment);

        const campaign = prev.get('campaign');
        if (campaign) params.set('campaign', campaign);

        return params;
      },
      { replace: true }
    );
  }, [
    activeTab,
    amount,
    customAmount,
    customCampaignAmount,
    donationType,
    selectedCampaignId,
    selectedPackage,
    setSearchParams,
    syncUrl,
  ]);

  const handleTabChange = (value: string) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.set('tab', value);
        params.delete('payment');
        return params;
      },
      { replace: syncUrl }
    );
  };

  return {
    PRESET_AMOUNTS_ETB,
    activeTab,
    amount,
    setAmount,
    customAmount,
    setCustomAmount,
    donationType,
    setDonationType,
    selectedPackage,
    setSelectedPackage,
    selectedCampaignId,
    setSelectedCampaignId,
    customCampaignAmount,
    setCustomCampaignAmount,
    usdToEtbRate,
    campaigns,
    packages,
    summary,
    resolvedSummary,
    handleTabChange,
  };
}
