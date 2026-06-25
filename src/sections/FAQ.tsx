import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus, Minus } from 'lucide-react';
import { useHomepage } from '@/contexts/CMSContext';

gsap.registerPlugin(ScrollTrigger);

export default function FAQ() {
  const hp = useHomepage();
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.faq-content', { y: 40, opacity: 0, duration: 0.6, scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-white">
      <div className="section-container">
        <div className="faq-content grid md:grid-cols-2 gap-12 md:gap-16">
          <div>
            <div className="section-label"><span className="dot-indicator"></span>FAQ</div>
            <h2 className="text-h2 mb-4">What You're Thinking,<br />We've Answered.</h2>
            <p className="text-body">Common questions about ENT outreach, donations, and how we protect patient dignity.</p>
          </div>
          <div className="flex flex-col gap-3">
            {hp.faqItems.map((faq, index) => (
              <div key={faq.id} className="rounded-2xl bg-[#F4F4F2] overflow-hidden">
                <button onClick={() => setOpenIndex(openIndex === index ? null : index)} className="w-full flex items-center justify-between p-5 text-left">
                  <span className="font-medium text-base pr-4">{faq.question}</span>
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-white flex items-center justify-center">
                    {openIndex === index ? <Minus size={16} /> : <Plus size={16} />}
                  </span>
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-96' : 'max-h-0'}`}>
                  <div className="px-5 pb-5 text-[#333333] leading-relaxed">{faq.answer}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
