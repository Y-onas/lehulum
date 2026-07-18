import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCMS } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';
import MobileSnapRail from '@/components/shared/MobileSnapRail';

gsap.registerPlugin(ScrollTrigger);

export default function Causes() {
  const { data } = useCMS();
  const featuredCampaigns = data.homepage.featuredCampaignIds
    .map((id) => data.campaigns.find((c) => c.id === id))
    .filter(Boolean) as typeof data.campaigns;
  const campaigns =
    featuredCampaigns.length > 0
      ? featuredCampaigns
      : data.campaigns
          .filter((c) => c.published && c.active && !c.completed)
          .slice(0, 3);

  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.causes-header', { y: 30, opacity: 0, duration: 0.6, scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } });
      const cards = cardsRef.current?.querySelectorAll('.cause-card');
      if (cards) gsap.from(cards, { y: 60, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'power2.out', scrollTrigger: { trigger: cardsRef.current, start: 'top 75%' } });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="causes" ref={sectionRef} className="py-24 md:py-32 bg-[#050505]">
      <div className="section-container">
        <div className="causes-header flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <div className="section-label text-white"><span className="dot-indicator"></span>Active Campaigns</div>
            <h2 className="text-h2 text-white">Campaigns That Heal</h2>
          </div>
          <p className="text-white/60 max-w-sm text-lg">Support hearing aid drives, mobile clinics, and pediatric screening across African communities.</p>
        </div>
        {campaigns.length > 0 ? (
          <MobileSnapRail
            items={campaigns}
            getKey={(cause) => cause.id}
            desktopRef={cardsRef}
            renderItem={(cause) => (
              <div className="cause-card bg-[#141414] rounded-3xl overflow-hidden border border-white/10 h-full">
                <div className="h-48 overflow-hidden">
                  <OptimizedImage src={cause.heroImage} alt={cause.title} width={800} className="w-full h-full object-cover md:hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-6 text-white">
                  <h3 className="text-h3 mb-4 leading-snug">{cause.title}</h3>
                  <div className="flex justify-between mb-6">
                    <div>
                      <div className="text-white/50 text-sm mb-1">Raised</div>
                      <div className="text-white font-semibold text-lg">
                        {cause.currency} {(cause.raisedAmount || 0).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white/50 text-sm mb-1">Goal</div>
                      <div className="text-white font-semibold text-lg">
                        {cause.currency} {(cause.goalAmount || 0).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <Link to={`/campaigns/${cause.slug}`} className="btn-white inline-flex">
                    Learn More <ArrowRight className="arrow-icon" size={16} />
                  </Link>
                </div>
              </div>
            )}
            desktopClassName="hidden md:grid md:grid-cols-3 gap-6"
            dotsTheme="dark"
          />
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#141414] p-8 text-center text-white/70">
            No active campaigns yet. Create and activate campaigns from the admin dashboard.
          </div>
        )}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-12 pt-8 border-t border-white/10">
          <p className="text-white/50 text-sm max-w-sm mb-4 sm:mb-0">Every campaign funds real ENT outreach in communities across Africa.</p>
          <Link to="/campaigns" className="text-[#F5C400] font-medium flex items-center gap-2 hover:gap-3 transition-all">
            View All Campaigns <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
