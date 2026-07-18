import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import DonateCheckoutHeader from '@/components/donate/DonateCheckoutHeader';
import DonateHero from '@/components/donate/DonateHero';
import DonateSelectionPanel from '@/components/donate/DonateSelectionPanel';
import ChapaCheckoutPanel from '@/components/donate/ChapaCheckoutPanel';
import Footer from '@/sections/Footer';
import {
  getPaymentProviderStatus,
  initializeChapaCheckout,
} from '@/lib/payments/chapa';
import { openChapaCheckoutWindow } from '@/lib/payments/checkoutWindow';
import type { PaymentProviderStatus } from '@/lib/payments/types';
import { rememberCheckoutPath, toPanelSummary } from '@/lib/donate/checkoutParams';
import { useDonateSelection } from '@/lib/donate/useDonateSelection';

const EMPTY_DONOR = {
  firstName: '',
  lastName: '',
  email: '',
  message: '',
};

export default function DonateCheckoutPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const campaignSlugFromUrl = searchParams.get('campaign');
  const selection = useDonateSelection({ syncUrl: true, campaignSlug: campaignSlugFromUrl });

  const [donor, setDonor] = useState({ ...EMPTY_DONOR });
  const [paymentEnabled, setPaymentEnabled] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentProviderStatus | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const checkoutPopupRef = useRef<{ close: () => void } | null>(null);
  const paymentSectionRef = useRef<HTMLDivElement>(null);

  const summary = selection.resolvedSummary;

  const pendingCheckout = (() => {
    if (summary) return null;

    if (selection.activeTab === 'campaign') {
      if (!selection.selectedCampaignId) {
        return {
          title: 'Choose a campaign',
          message: 'Select a campaign on the left to get started.',
        };
      }

      const campaign = selection.campaigns.find((c) => c.id === selection.selectedCampaignId);
      return {
        title: 'Enter your gift amount',
        message: campaign
          ? `You selected "${campaign.title}". Enter an amount in ETB above to continue to payment.`
          : 'Enter an amount in ETB to continue to payment.',
        highlight: true,
      };
    }

    if (selection.activeTab === 'package' && !selection.selectedPackage) {
      return {
        title: 'Choose a package',
        message: 'Select a donation package on the left to continue.',
      };
    }

    return {
      title: 'Select an amount to continue',
      message: 'Choose a donation amount, package, or campaign on the left.',
    };
  })();

  useEffect(() => {
    if (!summary) return;

    if (window.matchMedia('(max-width: 1023px)').matches) {
      paymentSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [summary?.total, summary?.donationType, summary?.campaignId]);

  useEffect(() => {
    rememberCheckoutPath(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  useEffect(() => {
    return () => checkoutPopupRef.current?.close();
  }, []);

  useEffect(() => {
    if (searchParams.get('payment') !== 'cancelled') return;

    setPayError('Payment was cancelled. You can try again when you are ready.');
    setPaying(false);

    const next = new URLSearchParams(searchParams);
    next.delete('payment');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    getPaymentProviderStatus()
      .then((status) => {
        setPaymentStatus(status);
        setPaymentEnabled(status.enabled);
      })
      .catch(() => {
        setPaymentEnabled(false);
        setPaymentStatus(null);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError(null);

    if (!summary) {
      setPayError('Please select a donation amount, package, or campaign amount first.');
      return;
    }

    if (summary.frequency === 'Monthly') {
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
        currency: summary.chargeCurrency || 'ETB',
        email: donor.email.trim(),
        firstName: donor.firstName.trim(),
        lastName: donor.lastName.trim(),
        message: donor.message.trim() || undefined,
        donationType: summary.donationType,
        packageId: summary.packageId,
        campaignId: summary.campaignId,
        title: summary.title || summary.type,
        description: summary.description || summary.type,
        returnUrl: `${window.location.origin}/donate/callback`,
      });

      const checkout = openChapaCheckoutWindow(result.checkoutUrl, {
        onClosed: () => {
          checkoutPopupRef.current = null;
          setPaying(false);
        },
      });

      if (checkout.openedInPopup) {
        checkoutPopupRef.current = checkout;
        return;
      }

      window.location.href = result.checkoutUrl;
    } catch (error: unknown) {
      setPayError(error instanceof Error ? error.message : 'Could not start payment. Please try again.');
      setPaying(false);
    }
  };

  return (
    <>
      <DonateCheckoutHeader />

      <div className="bg-[#ececea] px-4 py-6 sm:py-8">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_rgba(15,23,42,0.12)]">
          <div className="grid lg:grid-cols-2 lg:items-start">
            <div className="border-b border-gray-100 lg:border-b-0 lg:border-r">
              <DonateHero compact />
              <div className="p-5 sm:p-6">
                <DonateSelectionPanel selection={selection} />
              </div>
            </div>

            <div ref={paymentSectionRef} className="bg-white p-5 sm:p-6 lg:sticky lg:top-6 lg:self-start lg:p-8">
              {summary ? (
                <ChapaCheckoutPanel
                  embedded
                  summary={toPanelSummary(summary)}
                  donor={donor}
                  onDonorChange={setDonor}
                  payError={payError}
                  paying={paying}
                  paymentEnabled={paymentEnabled}
                  testMode={paymentStatus?.testMode}
                  testInstructions={paymentStatus?.testInstructions}
                  onSubmit={handleSubmit}
                />
              ) : (
                <div
                  className={`flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border px-6 py-12 text-center ${
                    pendingCheckout?.highlight
                      ? 'border-[#00A651]/30 bg-[#00A651]/5'
                      : 'border-dashed border-gray-200 bg-gray-50'
                  }`}
                >
                  <p
                    className={`text-sm font-semibold ${
                      pendingCheckout?.highlight ? 'text-[#00A651]' : 'text-gray-700'
                    }`}
                  >
                    {pendingCheckout?.title || 'Select an amount to continue'}
                  </p>
                  <p className="mt-2 max-w-sm text-sm text-gray-500">
                    {pendingCheckout?.message ||
                      'Choose a donation amount, package, or campaign on the left.'}
                  </p>
                  {pendingCheckout?.highlight && (
                    <p className="mt-4 text-xs font-medium text-gray-600 lg:hidden">
                      Scroll up to enter your amount
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
