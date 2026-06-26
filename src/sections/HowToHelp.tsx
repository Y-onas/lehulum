import { Link } from 'react-router';
import { ArrowRight, ChevronLeft, ChevronRight, Ear, Pill, Bus, Heart, Stethoscope, Headphones, Calendar, Flag } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useDonationPackages } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';

gsap.registerPlugin(ScrollTrigger);

const iconMap: Record<string, typeof Ear> = {
  ear: Ear,
  pill: Pill,
  bus: Bus,
  heart: Heart,
  stethoscope: Stethoscope,
  headphones: Headphones,
  calendar: Calendar,
  flag: Flag,
};

const cardImages = [
  '/images/helping.png',
  '/images/hero_about_new.png',
  '/images/about-clinic.png',
  '/images/ent_specialists_clinic_new.png',
];

function animateCinematicText(element: HTMLElement) {
  const text = element.dataset.text || '';
  const textLines = element.querySelectorAll('.cinematic-text');
  const duration = 1;
  const stagger = text.length > 0 ? duration / text.length : duration;

  const setTextWidth = () => {
    element.style.setProperty('--text-width', `${text.length}ch`);
  };
  setTextWidth();
  window.addEventListener('resize', setTextWidth);

  textLines.forEach((line) => (line.innerHTML = ''));

  textLines.forEach((line) => {
    [...text].forEach((char) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = char;
      span.style.opacity = '0';
      line.appendChild(span);
    });
  });

  const chars = element.querySelectorAll('.char');
  const tl = gsap.timeline({
    defaults: { ease: 'back.out(1.2)' },
    scrollTrigger: {
      trigger: element,
      start: 'top 80%',
    },
  });

  tl.set(chars, { opacity: 1 })
    .from(chars, { duration, y: '120%', rotationX: -80, stagger }, 0)
    .from(chars, { duration: duration * 2, letterSpacing: '0.5em', stagger }, 0)
    .to(chars, { duration: duration * 1.5, letterSpacing: '0.05em', ease: 'power2.out' }, `-=${duration * 0.5}`);

  return () => window.removeEventListener('resize', setTextWidth);
}

const fallbackHelpCards = [
  {
    icon: Stethoscope,
    title: 'Fund a Consultation',
    description: 'Support one specialist ENT consultation for a patient who cannot afford care.',
    image: '/images/ent_specialists_clinic_new.png',
  },
  {
    icon: Ear,
    title: 'Sponsor a Hearing Test',
    description: 'Help screen a child or adult for hearing loss during a community outreach visit.',
    image: '/images/helping.png',
  },
  {
    icon: Pill,
    title: 'Provide Medicine',
    description: 'Cover essential medications for ear infections and related ENT conditions.',
    image: '/images/about-clinic.png',
  },
  {
    icon: Bus,
    title: 'Support Patient Transport',
    description: 'Help patients travel to referral centers for follow-up specialist treatment.',
    image: '/images/hero_about_new.png',
  },
];

export default function HowToHelp() {
  const packages = useDonationPackages();
  const helpCards = useMemo(
    () =>
      packages.length > 0
        ? packages.slice(0, 4).map((pkg, index) => ({
            icon: iconMap[pkg.icon] || Heart,
            title: pkg.title,
            description: pkg.description,
            image: cardImages[index % cardImages.length] || cardImages[0],
          }))
        : fallbackHelpCards,
    [packages],
  );

  const sectionRef = useRef<HTMLElement>(null);
  const cinematicRefs = useRef<HTMLElement[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.how-header', {
        y: 30,
        opacity: 0,
        duration: 0.6,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
        },
      });

      if (window.matchMedia('(min-width: 768px)').matches) {
        cinematicRefs.current.forEach((el) => {
          if (el) animateCinematicText(el);
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [helpCards, isDesktop]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % helpCards.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + helpCards.length) % helpCards.length);

  return (
    <section ref={sectionRef} className="py-16 md:py-32 bg-[#F4F4F2] overflow-hidden scroll-mt-24">
      <div className="section-container">
        <div className="how-header flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-6 mb-8 md:mb-12">
          <div>
            <div className="section-label">
              <span className="dot-indicator"></span>
              How you can help
            </div>
            <h2 className="text-h2">Fund Real ENT Care</h2>
          </div>
          <p className="text-body max-w-sm text-sm md:text-base">
            Support consultations, medicine, transport, hearing tests, and full treatment journeys for patients in need.
          </p>
        </div>
      </div>

      <div className="relative">
        <div
          className={`flex gap-4 px-6 md:px-12 md:gap-6 ${
            isDesktop
              ? 'transition-transform duration-500'
              : 'overflow-x-auto snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          }`}
          style={isDesktop ? { transform: `translateX(calc(-${currentSlide * 364}px))` } : undefined}
        >
          {helpCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                className="flex-shrink-0 snap-center w-[calc(100vw-3rem)] max-w-[320px] md:w-[340px] md:max-w-none h-[380px] md:h-[420px] rounded-3xl overflow-hidden relative"
              >
                <div className="absolute inset-0 bg-[#050505]">
                  {card.image && (
                    <OptimizedImage src={card.image} alt={card.title} width={600} className="w-full h-full object-cover" />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(to top, rgba(5,5,5,0.9) 0%, rgba(0,0,0,0.45) 60%)',
                    }}
                  />
                </div>
                <div className="relative z-10 h-full flex flex-col justify-end p-5 md:p-6">
                  <div className="w-11 h-11 md:w-12 md:h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 md:mb-4">
                    <Icon className="text-white" size={22} />
                  </div>
                  <h3 className="text-lg md:text-xl font-bold text-white mb-2 md:hidden leading-snug">{card.title}</h3>
                  <div
                    ref={(el) => {
                      if (el) cinematicRefs.current[index] = el;
                    }}
                    className="cinematic-text-wrapper mb-2 !items-start hidden md:block"
                    data-text={card.title}
                  >
                    <div className="cinematic-text-line">
                      <div className="cinematic-text">{card.title}</div>
                    </div>
                    <div className="cinematic-text-line">
                      <div className="cinematic-text">{card.title}</div>
                    </div>
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed line-clamp-3">{card.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden md:flex items-center justify-center gap-4 mt-8">
          <button
            onClick={prevSlide}
            className="w-10 h-10 rounded-full border border-black/20 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={nextSlide}
            className="w-10 h-10 rounded-full border border-black/20 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="section-container mt-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-8 border-t border-black/10">
          <p className="text-[#333333] text-sm max-w-sm mb-4 sm:mb-0">
            Every package funds verified ENT outreach — from one consultation to a full campaign day.
          </p>
          <Link to="/donate" className="text-[#F5C400] font-medium flex items-center gap-2 hover:gap-3 transition-all">
            View All Packages
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
