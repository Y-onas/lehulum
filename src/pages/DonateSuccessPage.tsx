import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { verifyChapaPayment } from '@/lib/payments/chapa';
import { completeInOpener } from '@/lib/payments/checkoutWindow';
import { getCheckoutCancelPath } from '@/lib/donate/checkoutParams';
import type { PaymentRecord, PaymentStatus } from '@/lib/payments/types';
import PageHero from '@/components/shared/PageHero';

const TERMINAL_PAYMENT_STATUSES: PaymentStatus[] = ['success', 'failed', 'cancelled'];

function isTerminalPaymentStatus(status: PaymentStatus): boolean {
  return TERMINAL_PAYMENT_STATUSES.includes(status);
}

async function verifyWithRetry(
  txRef: string,
  attempts = 8,
  delayMs = 2000
): Promise<PaymentRecord> {
  let lastPayment: PaymentRecord | null = null;
  let lastError: Error | null = null;

  for (let i = 0; i < attempts; i += 1) {
    try {
      const payment = await verifyChapaPayment(txRef);
      lastPayment = payment;

      if (isTerminalPaymentStatus(payment.status)) {
        return payment;
      }

      if (i < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }

      return payment;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Verification failed');
      const retryable =
        lastError.message.toLowerCase().includes('not paid') ||
        lastError.message.toLowerCase().includes('not found');

      if (!retryable || i === attempts - 1) break;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  if (lastPayment) return lastPayment;
  throw lastError || new Error('Could not verify payment');
}

export default function DonateSuccessPage() {
  const [searchParams] = useSearchParams();
  const txRef = searchParams.get('trx_ref') || searchParams.get('tx_ref');
  const returnStatus = searchParams.get('status');
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(
    Boolean(txRef && returnStatus !== 'failed' && returnStatus !== 'cancelled')
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!txRef) return;

    let cancelled = false;

    if (returnStatus === 'failed' || returnStatus === 'cancelled') {
      setLoading(false);
      setPayment({
        id: '',
        tx_ref: txRef,
        provider: 'chapa',
        donor_email: '',
        amount: 0,
        currency: 'ETB',
        donation_type: 'general',
        status: returnStatus === 'cancelled' ? 'cancelled' : 'failed',
        created_at: new Date().toISOString(),
      });
      return;
    }

    verifyWithRetry(txRef)
      .then((p) => {
        if (!cancelled) setPayment(p);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not verify payment');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [txRef, returnStatus]);

  useEffect(() => {
    if (loading || error || !payment) return;

    if (payment.status === 'success') {
      const path = `${window.location.pathname}${window.location.search}`;
      if (completeInOpener(path)) return;
      return;
    }

    if (payment.status === 'cancelled' || payment.status === 'failed') {
      completeInOpener(getCheckoutCancelPath());
    }
  }, [payment, loading, error]);

  const succeeded = payment?.status === 'success';

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHero
        title="Donation"
        subtitle={succeeded ? 'Thank you for your gift' : 'Payment status'}
      />
      <div className="max-w-xl mx-auto px-4 py-12">
        {loading && (
          <div className="bg-white rounded-xl border p-8 text-center text-gray-500">
            Verifying your payment...
          </div>
        )}

        {!loading && error && (
          <div className="bg-white rounded-xl border border-red-100 p-8 text-center">
            <p className="text-red-600 font-medium">Could not verify payment</p>
            <p className="text-sm text-gray-500 mt-2">{error}</p>
            <Link to="/donate" className="inline-block mt-6 text-brand-yellow font-medium">
              Return to donate
            </Link>
          </div>
        )}

        {!loading && !error && payment && (
          <div className="bg-white rounded-xl border p-8 text-center">
            {succeeded ? (
              <>
                <div className="text-4xl mb-4">🙏</div>
                <h1 className="text-2xl font-bold text-gray-900">Thank you!</h1>
                <p className="text-gray-600 mt-2">
                  Your donation of {payment.currency} {payment.amount} was received successfully.
                </p>
                <p className="text-xs text-gray-400 mt-4 font-mono">Ref: {payment.tx_ref}</p>
              </>
            ) : (
              <>
                <h1 className="text-xl font-bold text-gray-900">Payment {payment.status}</h1>
                <p className="text-gray-600 mt-2">
                  {payment.status === 'failed'
                    ? 'Your payment did not complete. Please try again or contact us if you need help.'
                    : `Your payment is ${payment.status}. Contact us if you need help.`}
                </p>
              </>
            )}
            <Link to="/" className="inline-block mt-8 text-brand-yellow font-medium">
              Back to home
            </Link>
          </div>
        )}

        {!loading && !error && !payment && !txRef && (
          <div className="bg-white rounded-xl border p-8 text-center">
            <p className="text-gray-600">No payment reference found.</p>
            <Link to="/donate" className="inline-block mt-6 text-brand-yellow font-medium">
              Make a donation
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
