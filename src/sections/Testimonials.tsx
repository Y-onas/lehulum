import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCMS } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';

gsap.registerPlugin(ScrollTrigger);

export default function Testimonials() {
  const { data } = useCMS();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const testimonials = data.articles
    .filter((a) => a.isPatientStory && a.published && a.pullQuotes.length > 0)
    .map((a) => ({
      quote: a.pullQuotes[0].text,
      author: a.pullQuotes[0].author || '',
      role: a.category,
      avatar: a.heroImage,
    }));

  const items = testimonials.slice(0, 4);

  useEffect(() => {
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.from('.testimonials-header', { y: 30, opacity: 0, duration: 0.6, scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } });
    }, sectionRef);
    return () => ctx.revert();
  }, [items.length]);

  useEffect(() => {
    if (items.length === 0) return;
    const interval = setInterval(() => setActiveIndex((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(interval);
  }, [items.length]);

  if (items.length === 0) return null;

  const current = items[activeIndex];

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-[#050505] relative overflow-hidden">
      <div className="absolute inset-0">
        <OptimizedImage src="/images/testimonial-bg.jpg" alt="" width={1920} className="w-full h-full object-cover opacity-20" />
      </div>
      <div className="section-container relative z-10">
        <div className="testimonials-header mb-12">
          <div className="section-label text-white"><span className="dot-indicator"></span>Voices from the Field</div>
          <h2 className="text-h2 text-white">Patient & Team Stories</h2>
        </div>
        <div className="max-w-3xl">
          <blockquote className="text-2xl md:text-3xl font-medium text-white leading-relaxed mb-8">&ldquo;{current.quote}&rdquo;</blockquote>
          <div className="flex items-center gap-4">
            <OptimizedImage src={current.avatar} alt="" width={128} className="w-14 h-14 rounded-full object-cover" />
            <div>
              <div className="text-white font-semibold">{current.author}</div>
              <div className="text-white/60 text-sm">{current.role}</div>
            </div>
          </div>
          <div className="flex gap-2 mt-8">
            {items.map((_, i) => (
              <button key={i} onClick={() => setActiveIndex(i)} className={`w-2 h-2 rounded-full transition-colors ${i === activeIndex ? 'bg-[#F5C400]' : 'bg-white/30'}`} aria-label={`Testimonial ${i + 1}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
