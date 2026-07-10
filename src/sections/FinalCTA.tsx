import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useHomepage } from '@/contexts/CMSContext';
import { CONSULTATIONS_COMPLETED_IMAGE } from '@/lib/homepageDefaults';
import OptimizedImage from '@/components/shared/OptimizedImage';
import AnimatedImpactNumber from '@/components/shared/AnimatedImpactNumber';

gsap.registerPlugin(ScrollTrigger);

function splitDonationHeadline(headline: string) {
  const words = headline.trim().split(' ');
  if (words.length <= 3) return { line1: headline, accent: '' };
  const accent = words.slice(-2).join(' ');
  const line1 = words.slice(0, -2).join(' ');
  return { line1, accent };
}

export default function FinalCTA() {
  const hp = useHomepage();
  const sectionRef = useRef<HTMLElement>(null);
  const { line1, accent } = splitDonationHeadline(hp.donationCtaHeadline);
  const primaryStat = hp.impactStats[0];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.cta-grid > *', {
        y: 50,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="cta-section" ref={sectionRef} className="py-24 md:py-32 bg-[#F4F4F2]">
      <div className="section-container">
        <div className="cta-grid grid md:grid-cols-2 gap-6">
          <div className="relative rounded-3xl overflow-hidden h-[400px] md:h-[500px]">
            <OptimizedImage src={hp.donationCtaImage} alt="ENT outreach impact" width={1200} className="w-full h-full object-cover" />
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
              }}
            />
            <div className="absolute bottom-0 left-0 p-8">
              <h3 className="text-white text-3xl md:text-4xl font-bold leading-tight">
                {line1}
                {accent && (
                  <>
                    <br />
                    <span className="text-[#F5C400]">{accent}.</span>
                  </>
                )}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="rounded-3xl overflow-hidden h-[180px] md:h-[230px]">
              <OptimizedImage src="/images/cta-equipment.jpg" alt="ENT medical equipment" width={600} className="w-full h-full object-cover" />
            </div>
            <div className="rounded-3xl overflow-hidden h-[180px] md:h-[230px]">
              <OptimizedImage src={CONSULTATIONS_COMPLETED_IMAGE} alt="Consultations completed at ENT clinic" width={600} className="w-full h-full object-cover" />
            </div>

            <div className="col-span-2 bg-[#050505] rounded-3xl p-6 md:p-8 flex flex-col justify-between h-[200px] md:h-[230px]">
              <p className="text-white/70 text-sm">{hp.donationCtaBody}</p>
              <div>
                <AnimatedImpactNumber
                  value={primaryStat?.number ?? '1,200+'}
                  delayMs={250}
                  className="text-[#F5C400] text-4xl md:text-5xl font-bold mb-1"
                />
                <div className="text-white/50 text-sm mb-4">{primaryStat?.label ?? 'Patients Screened'}</div>
                <Link to="/donate" className="btn-primary w-full md:w-auto inline-flex">
                  Donate Now
                  <ArrowRight className="arrow-icon" size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
