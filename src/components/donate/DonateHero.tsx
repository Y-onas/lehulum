import { useSiteSettings } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';

type DonateHeroProps = {
  compact?: boolean;
};

export default function DonateHero({ compact = false }: DonateHeroProps) {
  const settings = useSiteSettings();

  return (
    <div
      className={`relative overflow-hidden ${
        compact ? 'min-h-[180px] sm:min-h-[220px]' : 'min-h-[220px] sm:min-h-[260px]'
      }`}
    >
      <OptimizedImage
        src="/images/donate-side.webp"
        alt="Supporting ENT care across Africa"
        width={960}
        height={640}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1a1d2e]/90 via-[#1a1d2e]/40 to-[#1a1d2e]/20" />
      <div className={`relative flex h-full flex-col justify-end ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F5C400]">
          {settings.orgName}
        </p>
        <h1
          className={`mt-2 font-bold leading-tight text-white ${
            compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          Give once. Give monthly.
          <span className="block text-[#F5C400]">Sponsor a patient.</span>
        </h1>
        {!compact && (
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
            Your support helps fund ENT screenings, treatment support, hearing care, transport,
            and outreach campaigns across Africa.
          </p>
        )}
      </div>
    </div>
  );
}
