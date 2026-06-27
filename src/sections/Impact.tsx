import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useHomepage } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';
import AnimatedImpactNumber from '@/components/shared/AnimatedImpactNumber';
import MobileSnapRail from '@/components/shared/MobileSnapRail';

gsap.registerPlugin(ScrollTrigger);

export default function Impact() {
  const hp = useHomepage();
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.impact-heading', { y: 30, opacity: 0, duration: 0.6, scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } });
      const cards = cardsRef.current?.querySelectorAll('.impact-card');
      if (cards) {
        gsap.from(cards, { y: 50, opacity: 0, duration: 0.6, stagger: 0.15, ease: 'power2.out', scrollTrigger: { trigger: cardsRef.current, start: 'top 75%' } });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-[#F4F4F2]">
      <div className="section-container">
        <div className="impact-heading flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <div className="section-label"><span className="dot-indicator"></span>Our Impact</div>
            <h2 className="text-h2">Together for change</h2>
          </div>
          <p className="text-body max-w-sm">Screening patients, reaching towns, and connecting communities to specialist ENT care.</p>
        </div>
        <MobileSnapRail
          items={hp.impactStats}
          getKey={(stat) => stat.id}
          desktopRef={cardsRef}
          mobileItemClassName="w-[calc(100vw-3rem)] max-w-[340px]"
          renderItem={(stat, index) => (
            <div className="impact-card image-card h-[400px] md:h-[450px]">
              <OptimizedImage src={stat.image} alt={stat.label} width={800} className="w-full h-full object-cover" />
              <div className="image-card-content text-white">
                <AnimatedImpactNumber
                  value={stat.number}
                  delayMs={200 + index * 120}
                  className="text-5xl md:text-6xl font-bold mb-2"
                />
                <div className="text-lg font-semibold mb-1">{stat.label}</div>
                <div className="text-sm text-white/70">{stat.description}</div>
              </div>
            </div>
          )}
          desktopClassName="hidden md:grid md:grid-cols-3 gap-6"
        />
      </div>
    </section>
  );
}
