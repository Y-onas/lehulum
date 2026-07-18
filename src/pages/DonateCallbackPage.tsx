import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { completeInOpener } from '@/lib/payments/checkoutWindow';
import { getCheckoutCancelPath } from '@/lib/donate/checkoutParams';

/**
 * Chapa return URL — routes success to verification and cancel/close back to donate.
 */
export default function DonateCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const txRef = searchParams.get('trx_ref') || searchParams.get('tx_ref');
    const status = (searchParams.get('status') || '').toLowerCase();

    const returnToCheckout = () => {
      const path = getCheckoutCancelPath();
      if (completeInOpener(path)) return;
      navigate(path, { replace: true });
    };

    if (!txRef) {
      returnToCheckout();
      return;
    }

    if (status === 'cancelled' || status === 'failed') {
      returnToCheckout();
      return;
    }

    const query = new URLSearchParams({ tx_ref: txRef });
    if (status) query.set('status', status);
    const successPath = `/donate/success?${query.toString()}`;

    if (completeInOpener(successPath)) return;
    navigate(successPath, { replace: true });
  }, [navigate, searchParams]);

  return (
    <div className="min-h-[40vh] flex items-center justify-center text-gray-500 text-sm">
      Processing payment...
    </div>
  );
}
