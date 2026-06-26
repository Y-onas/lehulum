import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import { useCampaigns, useDonationPackages } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const USD_TO_ETB = 58; // Approximate exchange rate
const PRESET_AMOUNTS_ETB = [500, 1000, 2500, 5000];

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
  const [submitted, setSubmitted] = useState(false);

  // Auto-select campaign if coming from campaign detail page
  useEffect(() => {
    if (campaignSlugFromUrl) {
      const campaign = campaigns.find((c) => c.slug === campaignSlugFromUrl);
      if (campaign) {
        setSelectedCampaignId(campaign.id);
      }
    }
  }, [campaignSlugFromUrl, campaigns]);

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  const getCheckoutSummary = () => {
    if (activeTab === 'donation') {
      const finalAmount = customAmount ? Number(customAmount) : amount;
      return {
        type: 'General donation',
        frequency: donationType === 'one-time' ? 'One-time' : 'Monthly',
        total: finalAmount,
      };
    }
    
    if (activeTab === 'package' && selectedPackage) {
      const pkg = packages.find((p) => p.id === selectedPackage);
      if (pkg) {
        return {
          type: 'Package',
          description: pkg.title,
          total: Math.round(pkg.amount * USD_TO_ETB),
        };
      }
    }
    
    if (activeTab === 'campaign' && selectedCampaignId) {
      const campaign = campaigns.find((c) => c.id === selectedCampaignId);
      const campaignAmount = customCampaignAmount ? Number(customCampaignAmount) : 0;
      if (campaign) {
        return {
          type: 'Campaign',
          description: campaign.title,
          total: campaignAmount,
        };
      }
    }
    
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const summary = getCheckoutSummary();

  if (submitted) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-[#1a1d2e] flex items-center justify-center px-4">
          <div className="max-w-lg mx-auto text-center py-20 text-white">
            <div className="text-6xl mb-4">✓</div>
            <h2 className="text-4xl font-bold mb-4">Thank You</h2>
            <p className="text-lg mb-8 text-white/80">
              Your donation of {summary?.total?.toLocaleString() || '0'} ETB has been recorded. 
              Payment integration will process this securely once connected.
            </p>
            <Link to="/" className="inline-flex px-8 py-3 bg-[#F5C400] hover:bg-[#E0B000] text-[#050505] rounded-full font-medium transition-colors">
              Return Home
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navigation />
      
      {/* Hero Section */}
      <div className="bg-[#1a1d2e] text-white py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="inline-block px-4 py-1 bg-white/10 rounded-full text-sm mb-6">
            • DONATE
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            Give once. Give monthly.<br />
            <span className="text-[#F5C400]">Sponsor a patient.</span>
          </h1>
          <p className="text-lg text-white/70 max-w-2xl">
            Your support helps fund ENT screenings, treatment support, hearing care,
            transport, medicine and future free outreach campaigns.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-[#f5f5f5] min-h-screen py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Side - Tabs */}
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

                    {/* Frequency Toggle */}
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
                          📅 One-time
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
                          🔄 Monthly
                        </button>
                      </div>
                    </div>

                    {/* Amount Selection */}
                    <div className="mb-6">
                      <label className="text-sm font-medium mb-3 block">Choose amount (ETB)</label>
                      <div className="grid grid-cols-4 gap-3 mb-4">
                        {PRESET_AMOUNTS_ETB.map((a) => (
                          <button
                            key={a}
                            type="button"
                            onClick={() => { setAmount(a); setCustomAmount(''); }}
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
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-2xl">{selectedPackage === p.id ? '🔴' : '⚪'}</span>
                          </div>
                          <div className="font-bold text-base mb-2">{p.title}</div>
                          <div className="text-xs text-[#333333] mb-3">{p.description}</div>
                          <div className="text-xl font-bold text-[#F5C400]">
                            {Math.round(p.amount * USD_TO_ETB).toLocaleString()} ETB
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
                        const pct = Math.min(100, Math.round((c.raisedAmount / c.goalAmount) * 100));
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
                                {Math.round((c.raisedAmount || 0) * USD_TO_ETB).toLocaleString()} ETB of {Math.round((c.goalAmount || 0) * USD_TO_ETB).toLocaleString()} ETB
                              </p>
                            </div>
                            <span className="text-xl">{isSelected ? '🔴' : '⚪'}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedCampaignId && (
                      <div>
                        <label className="text-sm font-medium mb-2 block">Amount (ETB)</label>
                        <input
                          type="number"
                          placeholder="67,545"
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

            {/* Right Side - Checkout Summary */}
            <div className="lg:w-96">
              <div className="bg-[#1a1d2e] text-white rounded-3xl p-8 sticky top-8">
                <h3 className="text-xl font-bold mb-6">Checkout summary</h3>
                
                {summary ? (
                  <>
                    <div className="space-y-4 mb-6 pb-6 border-b border-white/10">
                      <div className="flex justify-between text-sm">
                        <span className="text-white/60">Type</span>
                        <span className="font-medium">{summary.type}</span>
                      </div>
                      {summary.frequency && (
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Frequency</span>
                          <span className="font-medium">{summary.frequency}</span>
                        </div>
                      )}
                      {summary.description && (
                        <div className="flex justify-between text-sm">
                          <span className="text-white/60">Package</span>
                          <span className="font-medium text-right">{summary.description}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="mb-6">
                      <div className="flex justify-between items-baseline mb-4">
                        <span className="text-white/60 text-sm">Total</span>
                        <span className="text-4xl font-bold text-[#F5C400]">
                          {(summary?.total || 0).toLocaleString()} ETB
                        </span>
                      </div>
                    </div>
                    
                    <button
                      onClick={handleSubmit}
                      className="w-full bg-[#F5C400] hover:bg-[#E0B000] text-[#050505] py-4 rounded-full font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <span>♥</span> Continue to payment
                    </button>
                    
                    <p className="text-xs text-white/40 text-center mt-4">
                      ⓘ Payment integration will be connected later.
                    </p>
                  </>
                ) : (
                  <div className="text-white/60 text-sm text-center py-8">
                    Select an option to continue
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
}
