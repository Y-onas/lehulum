import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { useHomepage, useSiteSettings } from '@/contexts/CMSContext';

export default function Hero() {
  const hp = useHomepage();
  const settings = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-content > *', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power2.out',
        delay: 0.15,
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[100dvh] flex flex-col justify-end overflow-hidden bg-[#050505]"
    >
      <div className="absolute inset-0">
        <OptimizedImage
          src={hp.heroImage}
          alt=""
          width={1920}
          priority
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/45 to-[#050505]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/25 to-[#050505]/35" />
      </div>

      <div className="relative z-10 w-full section-container pt-28 md:pt-32 pb-8 md:pb-10">
        <div className="hero-content max-w-2xl lg:max-w-3xl">
          {hp.heroCaption && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm mb-5">
              <span className="w-2 h-2 rounded-full bg-[#F5C400]" />
              <span className="text-white text-sm font-medium">{hp.heroCaption}</span>
            </div>
          )}

          {(settings.motto || settings.tagline) && (
            <p className="text-sm md:text-base font-semibold tracking-wide mb-3">
              {settings.motto && <span className="text-[#F5C400]">{settings.motto}</span>}
              {settings.tagline && (
                <span className="text-white/80">{settings.motto ? ' · ' : ''}{settings.tagline}</span>
              )}
            </p>
          )}

          <h1 className="text-4xl sm:text-5xl md:text-[3.25rem] lg:text-[3.75rem] font-bold text-white leading-[1.08] tracking-tight mb-5">
            {hp.heroHeadline}
          </h1>

          <p className="text-base md:text-lg text-white/75 mb-8 max-w-xl leading-relaxed">
            {hp.heroSubtitle}
          </p>

          <div className="flex flex-wrap gap-3 md:gap-4">
            <Link to={hp.primaryCtaLink || '/donate'} className="btn-primary">
              {hp.primaryCtaLabel}
              <ArrowRight className="arrow-icon" size={18} />
            </Link>
            <Link
              to={hp.secondaryCtaLink || '/our-work'}
              className="btn-outline text-white border-white/50 hover:bg-white/10 hover:border-white"
            >
              {hp.secondaryCtaLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
