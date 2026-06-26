import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useHomepage } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const hp = useHomepage();
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(textRef.current, { y: 40, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } });
      gsap.from(imageRef.current, { y: 60, opacity: 0, duration: 0.8, delay: 0.2, ease: 'power2.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="py-24 md:py-32 bg-white">
      <div className="section-container">
        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div ref={textRef}>
            <div className="section-label"><span className="dot-indicator"></span>About Us</div>
            <h2 className="text-h2 mb-6">{hp.aboutHeading}</h2>
            <p className="text-body mb-8 max-w-md">{hp.aboutBody}</p>
            <Link to="/about" className="btn-outline border-black text-black hover:bg-black hover:text-white transition-colors inline-flex">
              Learn More <ArrowRight className="arrow-icon" size={18} />
            </Link>
          </div>
          <div ref={imageRef} className="card-rounded">
            <OptimizedImage src={hp.aboutImage} alt="ENT outreach clinic" width={1200} className="w-full h-[400px] md:h-[500px] object-cover rounded-2xl" />
          </div>
        </div>
      </div>
    </section>
  );
}
