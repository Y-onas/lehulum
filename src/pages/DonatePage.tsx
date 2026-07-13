import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import { useCampaigns, useDonationPackages } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  getPaymentProviderStatus,
  initializeChapaCheckout,
} from '@/lib/payments/chapa';
import type { DonationPaymentType } from '@/lib/payments/types';
import {
  convertUsdToEtb,
  formatUsdAndEtb,
  getEnvUsdToEtbRate,
  toChapaChargeAmount,
} from '@/lib/currency';

const PRESET_AMOUNTS_ETB = [500, 1000, 2500, 5000];

const EMPTY_DONOR = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  message: '',
};

export default function DonatePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const campaignSlugFromUrl = searchParams.get('campaign');
  const activeTab = searchParams.get('tab') || (campaignSlugFromUrl ? 'campaign' : 'donation');

  const campaigns = useCampaigns().filter((c) => c.active && !c.completed);
  const packages = useDonationPackages();

  const [donationType, setDonationType] = useState<'one-time' | 'monthly'>('one-time');
  const [amount, setAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    campaigns.find((c) => c.slug === campaignSlugFromUrl)?.id || null
  );
  const [customCampaignAmount, setCustomCampaignAmount] = useState('');
  const [donor, setDonor] = useState({ ...EMPTY_DONOR });
  const [paymentEnabled, setPaymentEnabled] = useState(false);
  const [usdToEtbRate, setUsdToEtbRate] = useState(getEnvUsdToEtbRate());
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    if (campaignSlugFromUrl) {
      const campaign = campaigns.find((c) => c.slug === campaignSlugFromUrl);
      if (campaign) setSelectedCampaignId(campaign.id);
    }
  }, [campaignSlugFromUrl, campaigns]);

  useEffect(() => {
    getPaymentProviderStatus()
      .then((status) => {
        setPaymentEnabled(status.enabled);
        if (status.usdToEtbRate && status.usdToEtbRate > 0) {
          setUsdToEtbRate(status.usdToEtbRate);
        }
      })
      .catch(() => setPaymentEnabled(false));
  }, []);

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
    setPayError(null);
  };

  const getCheckoutSummary = () => {
    if (activeTab === 'donation') {
      const finalAmount = customAmount ? Number(customAmount) : amount;
      if (!finalAmount || finalAmount <= 0) return null;
      return {
        type: 'General donation',
        frequency: donationType === 'one-time' ? 'One-time' : 'Monthly',
        total: finalAmount,
        donationType: 'general' as DonationPaymentType,
      };
    }

    if (activeTab === 'package' && selectedPackage) {
      const pkg = packages.find((p) => p.id === selectedPackage);
      if (pkg) {
        const charge = toChapaChargeAmount(pkg.amount, pkg.currency, usdToEtbRate);
        return {
          type: 'Package',
          description: pkg.title,
          total: charge.amount,
          chargeCurrency: charge.currency,
          donationType: 'package' as DonationPaymentType,
          packageId: pkg.id,
          title: pkg.title,
        };
      }
    }

    if (activeTab === 'campaign' && selectedCampaignId) {
      const campaign = campaigns.find((c) => c.id === selectedCampaignId);
      const campaignAmount = customCampaignAmount ? Number(customCampaignAmount) : 0;
      if (campaign && campaignAmount > 0) {
        return {
          type: 'Campaign',
          description: campaign.title,
          total: campaignAmount,
          donationType: 'campaign' as DonationPaymentType,
          campaignId: campaign.id,
          title: campaign.title,
        };
      }
    }

    return null;
  };

  const summary = getCheckoutSummary();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError(null);

    if (!summary) {
      setPayError('Please select a donation amount or package.');
      return;
    }

    if (donationType === 'monthly') {
      setPayError('Monthly donations are not available yet. Please choose one-time for now.');
      return;
    }

    if (!donor.firstName.trim() || !donor.lastName.trim() || !donor.email.trim()) {
      setPayError('Please enter your first name, last name, and email.');
      return;
    }

    if (!paymentEnabled) {
      setPayError('Online payments are not configured yet. Please try again later.');
      return;
    }

    try {
      setPaying(true);
      const result = await initializeChapaCheckout({
        amount: summary.total,
        currency: 'chargeCurrency' in summary ? summary.chargeCurrency : 'ETB',
        email: donor.email.trim(),
        firstName: donor.firstName.trim(),
        lastName: donor.lastName.trim(),
        phoneNumber: donor.phone.trim() || undefined,
        message: donor.message.trim() || undefined,
        donationType: summary.donationType,
        packageId: 'packageId' in summary ? summary.packageId : undefined,
        campaignId: 'campaignId' in summary ? summary.campaignId : undefined,
        title: summary.title || summary.type,
        description: summary.description || summary.type,
        returnUrl: `${window.location.origin}/donate/success`,
      });

      window.location.href = result.checkoutUrl;
    } catch (error: unknown) {
      setPayError(error instanceof Error ? error.message : 'Could not start payment. Please try again.');
      setPaying(false);
    }
  };

  return (
    <>
      <Navigation />

      <div className="bg-[#1a1d2e] text-white py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="inline-block px-4 py-1 bg-white/10 rounded-full text-sm mb-6">
            • DONATE
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            Give once. Give monthly.
            <br />
            <span className="text-[#F5C400]">Sponsor a patient.</span>
          </h1>
          <p className="text-lg text-white/70 max-w-2xl">
            Your support helps fund ENT screenings, treatment support, hearing care,
            transport, medicine and future free outreach campaigns.
          </p>
        </div>
      </div>

      <div className="bg-[#f5f5f5] min-h-screen py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1">
              <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-8 bg-transparent gap-2">
                  <TabsTrigger
                    value="donation"
                    className="data-[state=active]:bg-[#1a1d2e] data-[state=active]:text-white bg-white rounded-full py-3"
                  >
                    Donation
                  </TabsTrigger>
                  <TabsTrigger
                    value="package"
                    className="data-[state=active]:bg-[#1a1d2e] data-[state=active]:text-white bg-white rounded-full py-3"
                  >
                    Package
                  </TabsTrigger>
                  <TabsTrigger
                    value="campaign"
                    className="data-[state=active]:bg-[#1a1d2e] data-[state=active]:text-white bg-white rounded-full py-3"
                  >
                    Campaign
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="donation" className="mt-0">
                  <div className="bg-white rounded-3xl p-8 shadow-sm">
                    <h3 className="text-2xl font-bold mb-2">General donation</h3>
                    <p className="text-[#333333] text-sm mb-6">
                      Covers transport, medical supplies, screening logistics, patient follow-up and awareness materials.
                    </p>

                    <div className="mb-6">
                      <label className="text-sm font-medium mb-3 block">Frequency</label>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setDonationType('one-time')}
                          className={`flex-1 py-3 px-6 rounded-full font-medium transition-all ${
                            donationType === 'one-time'
                              ? 'bg-[#F5C400]/10 text-[#F5C400] border-2 border-[#F5C400]'
                              : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-[#F5C400]/30'
                          }`}
                        >
                          One-time
                        </button>
                        <button
                          type="button"
                          onClick={() => setDonationType('monthly')}
                          className={`flex-1 py-3 px-6 rounded-full font-medium transition-all ${
                            donationType === 'monthly'
                              ? 'bg-[#F5C400]/10 text-[#F5C400] border-2 border-[#F5C400]'
                              : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-[#F5C400]/30'
                          }`}
                        >
                          Monthly
                        </button>
                      </div>
                      {donationType === 'monthly' && (
                        <p className="text-xs text-amber-700 mt-2">Monthly giving will be available soon.</p>
                      )}
                    </div>

                    <div className="mb-6">
                      <label className="text-sm font-medium mb-3 block">Choose amount (ETB)</label>
                      <div className="grid grid-cols-4 gap-3 mb-4">
                        {PRESET_AMOUNTS_ETB.map((a) => (
                          <button
                            key={a}
                            type="button"
                            onClick={() => {
                              setAmount(a);
                              setCustomAmount('');
                            }}
                            className={`py-4 rounded-2xl font-bold text-lg transition-all ${
                              amount === a && !customAmount
                                ? 'bg-[#F5C400] text-[#050505]'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {a.toLocaleString()}
                          </button>
                        ))}
                      </div>

                      <div>
                        <label className="text-sm text-gray-600 mb-2 block">Custom amount</label>
                        <input
                          type="number"
                          min="1"
                          placeholder="Enter amount"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#F5C400] transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="package" className="mt-0">
                  <div className="bg-white rounded-3xl p-8 shadow-sm">
                    <h3 className="text-2xl font-bold mb-2">Package donation</h3>
                    <p className="text-[#333333] text-sm mb-6">
                      Select a focused package — each one funds something specific.
                    </p>

                    <div className="grid sm:grid-cols-2 gap-4">
                      {packages.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedPackage(p.id)}
                          className={`text-left p-6 rounded-2xl border-2 transition-all ${
                            selectedPackage === p.id
                              ? 'border-[#F5C400] bg-[#F5C400]/5'
                              : 'border-gray-200 hover:border-[#F5C400]/30 bg-white'
                          }`}
                        >
                          <div className="font-bold text-base mb-2">{p.title}</div>
                          <div className="text-xs text-[#333333] mb-3">{p.description}</div>
                          <div className="text-xl font-bold text-[#F5C400]">
                            {formatUsdAndEtb(p.amount, p.currency, usdToEtbRate)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="campaign" className="mt-0">
                  <div className="bg-white rounded-3xl p-8 shadow-sm">
                    <h3 className="text-2xl font-bold mb-2">Campaign donation</h3>
                    <p className="text-[#333333] text-sm mb-6">
                      Direct your gift to an active campaign.
                    </p>

                    <div className="space-y-4 mb-6">
                      {campaigns.map((c) => {
                        const isSelected = selectedCampaignId === c.id;

                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setSelectedCampaignId(c.id)}
                            className={`w-full text-left flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                              isSelected
                                ? 'border-[#F5C400] bg-[#F5C400]/5'
                                : 'border-gray-200 hover:border-[#F5C400]/30 bg-white'
                            }`}
                          >
                            <OptimizedImage
                              src={c.heroImage}
                              alt={c.title}
                              width={128}
                              className="w-16 h-16 rounded-xl object-cover"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-sm mb-1 truncate">{c.title}</h4>
                              <p className="text-xs text-[#333333]">
                                {convertUsdToEtb(c.raisedAmount || 0, usdToEtbRate).toLocaleString()} ETB of{' '}
                                {convertUsdToEtb(c.goalAmount || 0, usdToEtbRate).toLocaleString()} ETB
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {selectedCampaignId && (
                      <div>
                        <label className="text-sm font-medium mb-2 block">Amount (ETB)</label>
                        <input
                          type="number"
                          min="1"
                          placeholder="Enter amount in ETB"
                          value={customCampaignAmount}
                          onChange={(e) => setCustomCampaignAmount(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#F5C400]"
                        />
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            <div className="lg:w-96">
              <form onSubmit={handleSubmit} className="bg-[#1a1d2e] text-white rounded-3xl p-8 sticky top-8">
                <h3 className="text-xl font-bold mb-6">Checkout</h3>

                {summary ? (
                  <>
                    <div className="space-y-3 mb-6 pb-6 border-b border-white/10 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/60">Type</span>
                        <span className="font-medium">{summary.type}</span>
                      </div>
                      {summary.frequency && (
                        <div className="flex justify-between">
                          <span className="text-white/60">Frequency</span>
                          <span className="font-medium">{summary.frequency}</span>
                        </div>
                      )}
                      {summary.description && (
                        <div className="flex justify-between gap-4">
                          <span className="text-white/60 shrink-0">Item</span>
                          <span className="font-medium text-right">{summary.description}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-baseline pt-2">
                        <span className="text-white/60">Total</span>
                        <span className="text-3xl font-bold text-[#F5C400]">
                          {summary.total.toLocaleString()} ETB
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <input
                        required
                        type="text"
                        placeholder="First name"
                        value={donor.firstName}
                        onChange={(e) => setDonor((d) => ({ ...d, firstName: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#F5C400]"
                      />
                      <input
                        required
                        type="text"
                        placeholder="Last name"
                        value={donor.lastName}
                        onChange={(e) => setDonor((d) => ({ ...d, lastName: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#F5C400]"
                      />
                      <input
                        required
                        type="email"
                        placeholder="Email"
                        value={donor.email}
                        onChange={(e) => setDonor((d) => ({ ...d, email: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#F5C400]"
                      />
                      <input
                        required
                        type="tel"
                        placeholder="Phone (09xxxxxxxx)"
                        value={donor.phone}
                        onChange={(e) => setDonor((d) => ({ ...d, phone: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#F5C400]"
                      />
                      <textarea
                        placeholder="Message (optional)"
                        rows={2}
                        value={donor.message}
                        onChange={(e) => setDonor((d) => ({ ...d, message: e.target.value }))}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#F5C400] resize-none"
                      />
                    </div>

                    {payError && (
                      <p className="text-sm text-red-300 mb-4">{payError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={paying || !paymentEnabled}
                      className="w-full bg-[#F5C400] hover:bg-[#E0B000] disabled:opacity-50 disabled:cursor-not-allowed text-[#050505] py-4 rounded-full font-medium transition-colors"
                    >
                      {paying ? 'Redirecting to Chapa...' : 'Pay with Chapa'}
                    </button>

                    <p className="text-xs text-white/40 text-center mt-4">
                      {paymentEnabled
                        ? 'Secure payment via Chapa.'
                        : 'Restart the API server after adding Chapa keys to .env.'}
                    </p>
                  </>
                ) : (
                  <div className="text-white/60 text-sm text-center py-8">
                    Select an amount or package to continue
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
