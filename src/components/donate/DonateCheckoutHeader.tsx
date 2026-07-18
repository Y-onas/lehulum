import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useSiteSettings } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';

export default function DonateCheckoutHeader() {
  const settings = useSiteSettings();

  return (
    <header className="border-b border-gray-200/80 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-gray-200">
            <OptimizedImage
              src={settings.logo || '/images/logo.webp'}
              alt={settings.orgName}
              width={36}
              height={36}
              className="h-full w-full object-contain"
            />
          </div>
          <span className="truncate text-sm font-semibold text-gray-900 sm:text-base">
            {settings.orgName}
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      </div>
    </header>
  );
}
