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
      gsap.from(sectionRef.current, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 85%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const partners = hp.partners;

  if (partners.length === 0) return null;

  const marqueeItems = [...partners, ...partners, ...partners, ...partners];

  return (
    <section
      ref={sectionRef}
      className="relative -mt-10 md:-mt-14 pt-10 pb-14 md:pt-12 md:pb-20 bg-[#F4F4F2] overflow-hidden"
    >
      <div className="section-container mb-6 md:mb-8">
        <div className="section-label mb-0">
          <span className="dot-indicator" />
          Partners & Collaborators
        </div>
      </div>

      <div className="relative">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 md:w-40 bg-gradient-to-r from-[#F4F4F2] to-transparent"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 md:w-40 bg-gradient-to-l from-[#F4F4F2] to-transparent"
          aria-hidden
        />

        <div className="flex w-max animate-marquee whitespace-nowrap [animation-duration:55s]">
          {marqueeItems.map((partner, i) => (
            <span
              key={`${partner.id}-${i}`}
              className="flex shrink-0 items-center text-2xl md:text-4xl font-bold tracking-wide text-black/35 select-none"
            >
              {partner.name}
              <span className="mx-10 md:mx-16 text-[#F5C400]/50 text-xl md:text-2xl" aria-hidden>
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
