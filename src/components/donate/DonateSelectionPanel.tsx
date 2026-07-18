import { useEffect, useRef } from 'react';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatUsdAndEtb, toChapaChargeAmount } from '@/lib/currency';
import type { useDonateSelection } from '@/lib/donate/useDonateSelection';

type SelectionState = ReturnType<typeof useDonateSelection>;

type DonateSelectionPanelProps = {
  selection: SelectionState;
};

const PACKAGE_LIST_MAX_HEIGHT =
  'max-h-[min(340px,calc(100dvh-24rem))] lg:max-h-[min(420px,calc(100dvh-20rem))]';

const CAMPAIGN_LIST_MAX_HEIGHT =
  'max-h-[min(240px,calc(100dvh-28rem))] lg:max-h-[min(300px,calc(100dvh-24rem))]';

export default function DonateSelectionPanel({ selection }: DonateSelectionPanelProps) {
  const {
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
    handleTabChange,
  } = selection;

  const campaignAmountRef = useRef<HTMLDivElement>(null);
  const campaignAmountInputRef = useRef<HTMLInputElement>(null);
  const selectedCampaign = campaigns.find((c) => c.id === selectedCampaignId);
  const selectedPackageDetails = packages.find((p) => p.id === selectedPackage);

  useEffect(() => {
    if (activeTab !== 'campaign' || !selectedCampaignId) return;

    campaignAmountRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    campaignAmountInputRef.current?.focus({ preventScroll: true });
  }, [activeTab, selectedCampaignId]);

  const selectCampaign = (campaignId: string) => {
    setSelectedCampaignId(campaignId);
  };

  const setCampaignPreset = (value: number) => {
    setCustomCampaignAmount(String(value));
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <TabsList className="mb-4 grid h-auto w-full grid-cols-3 gap-1.5 rounded-2xl bg-gray-100 p-1">
        <TabsTrigger
          value="donation"
          className="rounded-xl py-2.5 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm"
        >
          Donation
        </TabsTrigger>
        <TabsTrigger
          value="package"
          className="rounded-xl py-2.5 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm"
        >
          Package
        </TabsTrigger>
        <TabsTrigger
          value="campaign"
          className="rounded-xl py-2.5 text-sm data-[state=active]:bg-white data-[state=active]:shadow-sm"
        >
          Campaign
        </TabsTrigger>
      </TabsList>

      <TabsContent value="donation" className="mt-0">
        <h3 className="text-lg font-bold text-gray-900">General donation</h3>
        <p className="mt-1 text-sm text-gray-600">
          Covers transport, medical supplies, screening logistics, patient follow-up and awareness materials.
        </p>

        <div className="mb-5 mt-5">
          <label className="mb-2 block text-sm font-medium text-gray-800">Frequency</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDonationType('one-time')}
              className={`flex-1 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                donationType === 'one-time'
                  ? 'border-2 border-[#F5C400] bg-[#F5C400]/10 text-[#B89600]'
                  : 'border-2 border-gray-200 bg-white text-gray-700 hover:border-[#F5C400]/30'
              }`}
            >
              One-time
            </button>
            <button
              type="button"
              onClick={() => setDonationType('monthly')}
              className={`flex-1 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                donationType === 'monthly'
                  ? 'border-2 border-[#F5C400] bg-[#F5C400]/10 text-[#B89600]'
                  : 'border-2 border-gray-200 bg-white text-gray-700 hover:border-[#F5C400]/30'
              }`}
            >
              Monthly
            </button>
          </div>
          {donationType === 'monthly' && (
            <p className="mt-2 text-xs text-amber-700">Monthly giving will be available soon.</p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-800">Choose amount (ETB)</label>
          <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PRESET_AMOUNTS_ETB.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setAmount(a);
                  setCustomAmount('');
                }}
                className={`rounded-xl py-3 text-sm font-bold transition-all sm:text-base ${
                  amount === a && !customAmount
                    ? 'bg-[#F5C400] text-[#050505]'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {a.toLocaleString()}
              </button>
            ))}
          </div>
          <label className="mb-2 block text-sm text-gray-600">Custom amount</label>
          <input
            type="number"
            min="1"
            placeholder="Enter amount"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 transition-colors focus:border-[#F5C400] focus:outline-none"
          />
        </div>
      </TabsContent>

      <TabsContent value="package" className="mt-0">
        <h3 className="text-lg font-bold text-gray-900">Package donation</h3>
        <p className="mt-1 text-sm text-gray-600">
          Pick a package below — payment details will appear on the right once you choose one.
        </p>

        {selectedPackageDetails && (
          <div className="mt-3 rounded-2xl border-2 border-[#00A651] bg-[#00A651]/5 p-3 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#00A651]">
              Selected package
            </p>
            <p className="mt-1 text-sm font-semibold text-gray-900">{selectedPackageDetails.title}</p>
            <p className="mt-1 text-base font-bold text-[#00A651]">
              {formatUsdAndEtb(
                selectedPackageDetails.amount,
                selectedPackageDetails.currency,
                usdToEtbRate
              )}
            </p>
          </div>
        )}

        <div className="mt-4">
          <label className="mb-2 block text-sm font-medium text-gray-800">
            {selectedPackageDetails ? 'Change package' : 'Choose a package'}
          </label>
          <div
            className={`overflow-y-auto overscroll-contain rounded-2xl border border-gray-100 bg-gray-50/70 p-3 pr-2 ${PACKAGE_LIST_MAX_HEIGHT}`}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {packages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPackage(p.id)}
                  className={`rounded-2xl border-2 bg-white p-4 text-left transition-all ${
                    selectedPackage === p.id
                      ? 'border-[#00A651] bg-[#00A651]/5 ring-2 ring-[#00A651]/20'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="mb-2 font-bold">{p.title}</div>
                  <div className="mb-2 text-xs text-gray-600">{p.description}</div>
                  <div className="text-lg font-bold text-[#00A651]">
                    {formatUsdAndEtb(p.amount, p.currency, usdToEtbRate)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="campaign" className="mt-0">
        <h3 className="text-lg font-bold text-gray-900">Campaign donation</h3>
        <p className="mt-1 text-sm text-gray-600">
          Pick a campaign, then enter how much you want to give.
        </p>

        {selectedCampaign && (
          <div
            ref={campaignAmountRef}
            className="mt-4 rounded-2xl border-2 border-[#00A651] bg-[#00A651]/5 p-4 shadow-sm"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#00A651]">
              Step 2 — Enter your gift amount
            </p>
            <p className="mt-2 text-sm font-semibold text-gray-900">
              Supporting: {selectedCampaign.title}
            </p>
            <p className="mt-1 text-xs text-gray-600">
              Choose a quick amount or type your own in ETB.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PRESET_AMOUNTS_ETB.map((preset) => {
                const isSelected = customCampaignAmount === String(preset);
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCampaignPreset(preset)}
                    className={`rounded-xl py-2.5 text-sm font-bold transition-all ${
                      isSelected
                        ? 'bg-[#F5C400] text-[#050505]'
                        : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:ring-[#00A651]/30'
                    }`}
                  >
                    {preset.toLocaleString()}
                  </button>
                );
              })}
            </div>

            <label htmlFor="campaign-amount" className="mb-2 mt-4 block text-sm font-medium text-gray-800">
              Amount (ETB)
            </label>
            <input
              id="campaign-amount"
              ref={campaignAmountInputRef}
              type="number"
              min="1"
              placeholder="Enter amount in ETB"
              value={customCampaignAmount}
              onChange={(e) => setCustomCampaignAmount(e.target.value)}
              className="w-full rounded-xl border-2 border-[#00A651]/30 bg-white px-4 py-3 text-base focus:border-[#00A651] focus:outline-none focus:ring-2 focus:ring-[#00A651]/15"
            />

            {!customCampaignAmount && (
              <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#00A651]">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#00A651] text-xs text-white">
                  →
                </span>
                Enter an amount to unlock payment on the right
              </p>
            )}
          </div>
        )}

        <div className="mt-4">
          <label className="mb-2 block text-sm font-medium text-gray-800">
            {selectedCampaign ? 'Change campaign' : 'Step 1 — Choose a campaign'}
          </label>
          <div
            className={`overflow-y-auto overscroll-contain rounded-2xl border border-gray-100 bg-gray-50/70 p-3 pr-2 ${CAMPAIGN_LIST_MAX_HEIGHT}`}
          >
            <div className="space-y-3">
              {campaigns.map((c) => {
                const isSelected = selectedCampaignId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectCampaign(c.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#00A651] bg-[#00A651]/5 ring-2 ring-[#00A651]/20'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <OptimizedImage
                      src={c.heroImage || '/images/cause-1.jpg'}
                      alt={c.title}
                      width={128}
                      height={128}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-bold">{c.title}</h4>
                      <p className="text-xs text-gray-600">
                        {toChapaChargeAmount(c.raisedAmount || 0, c.currency, usdToEtbRate).amount.toLocaleString()} ETB of{' '}
                        {toChapaChargeAmount(c.goalAmount || 0, c.currency, usdToEtbRate).amount.toLocaleString()} ETB
                      </p>
                      {isSelected && !customCampaignAmount && (
                        <p className="mt-1 text-xs font-medium text-[#00A651]">Selected — enter amount above</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
