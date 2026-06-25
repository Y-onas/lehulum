import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useHomepage } from '@/contexts/CMSContext';

gsap.registerPlugin(ScrollTrigger);

export default function Supporters() {
  const hp = useHomepage();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(sectionRef.current, { opacity: 0, y: 20, duration: 0.6, scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const partners = hp.partners;

  if (partners.length === 0) return null;

  return (
    <section ref={sectionRef} className="py-16 bg-[#F4F4F2] overflow-hidden">
      <div className="section-container mb-8">
        <div className="section-label">
          <span className="dot-indicator"></span>
          Our Healthcare Partners
        </div>
      </div>
      <div className="relative w-full overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...partners, ...partners, ...partners, ...partners].map((partner, i) => (
            <div key={i} className="flex items-center justify-center mx-12 opacity-40 hover:opacity-70 transition-opacity">
              <span className="text-xl font-bold tracking-wide text-black">{partner.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
