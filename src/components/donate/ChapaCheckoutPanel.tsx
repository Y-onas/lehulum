import { useState } from 'react';
import { CreditCard, Lock, Smartphone } from 'lucide-react';

type DonorFields = {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
};

type CheckoutSummary = {
  type: string;
  frequency?: string;
  description?: string;
  total: number;
};

type PaymentMethod = 'mobile' | 'card';

interface ChapaCheckoutPanelProps {
  summary: CheckoutSummary | null;
  donor: DonorFields;
  onDonorChange: (donor: DonorFields) => void;
  payError: string | null;
  paying: boolean;
  paymentEnabled: boolean;
  testMode?: boolean;
  testInstructions?: string | null;
  onSubmit: (e: React.FormEvent) => void;
  embedded?: boolean;
}

function ChapaMark({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold text-[#00A651] ${className}`}
      aria-label="Chapa"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#00A651" />
        <path
          d="M7 12.5 10.2 15.7 17 8.9"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Chapa
    </span>
  );
}

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[#00A651] focus:ring-2 focus:ring-[#00A651]/15';

export default function ChapaCheckoutPanel({
  summary,
  donor,
  onDonorChange,
  payError,
  paying,
  paymentEnabled,
  testMode,
  testInstructions,
  onSubmit,
  embedded = false,
}: ChapaCheckoutPanelProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mobile');

  if (!summary) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-6 py-12 text-center">
        <p className="text-sm font-medium text-gray-700">Select an amount to continue</p>
        <p className="mt-2 max-w-xs text-sm text-gray-500">
          Choose a donation amount, package, or campaign on the left.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {!embedded && (
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gray-400">Secure checkout</p>
          <h2 className="mt-1 text-xl font-semibold text-gray-900">Choose a payment method</h2>
        </div>
      )}

      <div className={`rounded-2xl border border-gray-100 bg-gray-50 ${embedded ? 'px-3 py-3' : 'px-4 py-4'}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wide text-gray-400">Your gift</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">{summary.type}</p>
            {summary.description && (
              <p className="mt-1 text-sm text-gray-600">{summary.description}</p>
            )}
            {summary.frequency && <p className="mt-1 text-xs text-gray-500">{summary.frequency}</p>}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs text-gray-400">Total</p>
            <p className="text-2xl font-bold text-gray-900">{summary.total.toLocaleString()} ETB</p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <label className="block text-sm font-medium text-gray-800">Payment method</label>
        <button
          type="button"
          onClick={() => setPaymentMethod('mobile')}
          className={`flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left transition-all ${
            paymentMethod === 'mobile'
              ? 'border-[#00A651] bg-[#00A651]/5 shadow-sm'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00A651]/10 text-[#00A651]">
            <Smartphone size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900">Mobile money & bank transfer</p>
            <p className="text-xs text-gray-500">Telebirr, CBE Birr, Ebirr, M-Pesa via Chapa</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setPaymentMethod('card')}
          className={`flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left transition-all ${
            paymentMethod === 'card'
              ? 'border-[#00A651] bg-[#00A651]/5 shadow-sm'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00A651]/10 text-[#00A651]">
            <CreditCard size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900">Debit or credit card</p>
            <p className="text-xs text-gray-500">Local and international cards</p>
          </div>
        </button>
      </div>

      <div className="space-y-2.5">
        <label className="block text-sm font-medium text-gray-800">Your information</label>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="donor-first-name" className="mb-1.5 block text-xs font-medium text-gray-600">
              First name
            </label>
            <input
              id="donor-first-name"
              required
              type="text"
              autoComplete="given-name"
              value={donor.firstName}
              onChange={(e) => onDonorChange({ ...donor, firstName: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="donor-last-name" className="mb-1.5 block text-xs font-medium text-gray-600">
              Last name
            </label>
            <input
              id="donor-last-name"
              required
              type="text"
              autoComplete="family-name"
              value={donor.lastName}
              onChange={(e) => onDonorChange({ ...donor, lastName: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="donor-email" className="mb-1.5 block text-xs font-medium text-gray-600">
            Email
          </label>
          <input
            id="donor-email"
            required
            type="email"
            autoComplete="email"
            value={donor.email}
            onChange={(e) => onDonorChange({ ...donor, email: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {testMode && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <p className="font-semibold">Chapa test mode</p>
          <p className="mt-1 text-amber-800">
            {testInstructions ||
              'Use test phone 0912345678 or card 4200000000000000 with any future expiry and CVV.'}
          </p>
        </div>
      )}

      {payError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {payError}
        </div>
      )}

      <div className="border-t border-gray-100 pt-4">
        <div className="mb-4 flex items-center justify-between text-sm">
          <span className="text-gray-500">Total due today</span>
          <span className="text-lg font-bold text-gray-900">{summary.total.toLocaleString()} ETB</span>
        </div>

        <button
          type="submit"
          disabled={paying || !paymentEnabled}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00A651] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#008F46] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {paying ? 'Opening secure checkout...' : `Donate ${summary.total.toLocaleString()} ETB`}
        </button>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
          <Lock size={13} className="text-[#00A651]" />
          <span>Secured by</span>
          <ChapaMark className="text-xs" />
        </div>

        {!paymentEnabled && (
          <p className="mt-3 text-center text-xs text-gray-400">
            Online payments are not configured yet. Add Chapa keys and restart the API server.
          </p>
        )}
      </div>
    </form>
  );
}
