import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

/**
 * Chapa callback URL — redirects to success page with tx_ref for verification.
 */
export default function DonateCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const txRef = searchParams.get('trx_ref') || searchParams.get('tx_ref');
    if (txRef) {
      navigate(`/donate/success?tx_ref=${encodeURIComponent(txRef)}`, { replace: true });
      return;
    }
    navigate('/donate', { replace: true });
  }, [navigate, searchParams]);

  return (
    <div className="min-h-[40vh] flex items-center justify-center text-gray-500 text-sm">
      Processing payment...
    </div>
  );
}
