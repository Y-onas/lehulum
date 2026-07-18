import { Link } from 'react-router';
import { ArrowRight, ChevronLeft, ChevronRight, Ear, Pill, Bus, Heart, Stethoscope, Headphones, Calendar, Flag } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useDonationPackages, useHomepage } from '@/contexts/CMSContext';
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

const CARD_GAP = 16;

export default function HowToHelp() {
  const packages = useDonationPackages();
  const hp = useHomepage();
  const cardImages = hp.howToHelpCardImages;

  const fallbackHelpCards = useMemo(
    () =>
      cardImages.map((image, index) => {
        const defaults = [
          {
            icon: Stethoscope,
            title: 'Fund a Consultation',
            description: 'Support one specialist ENT consultation for a patient who cannot afford care.',
          },
          {
            icon: Ear,
            title: 'Sponsor a Hearing Test',
            description: 'Help screen a child or adult for hearing loss during a community outreach visit.',
          },
          {
            icon: Pill,
            title: 'Provide Medicine',
            description: 'Cover essential medications for ear infections and related ENT conditions.',
          },
          {
            icon: Bus,
            title: 'Support Patient Transport',
            description: 'Help patients travel to referral centers for follow-up specialist treatment.',
          },
        ];
        const fallback = defaults[index] ?? defaults[0];
        return { ...fallback, image };
      }),
    [cardImages]
  );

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
    [packages, cardImages, fallbackHelpCards]
  );

  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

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
    }, sectionRef);

    return () => ctx.revert();
  }, [helpCards]);

  const scrollByCard = (direction: 'prev' | 'next') => {
    const rail = scrollRef.current;
    if (!rail) return;

    const card = rail.querySelector<HTMLElement>('[data-help-card]');
    if (!card) return;

    const gap = Number.parseFloat(getComputedStyle(rail).columnGap || getComputedStyle(rail).gap) || CARD_GAP;
    const step = card.offsetWidth + gap;
    rail.scrollBy({ left: direction === 'next' ? step : -step, behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} className="py-16 md:py-28 bg-[#F4F4F2] overflow-x-clip scroll-mt-24">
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

      <div className="relative py-1 md:py-4">
        <div
          ref={scrollRef}
          className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pl-6 md:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] pr-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {helpCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                data-help-card
                className="flex-shrink-0 snap-start w-[calc(100vw-3rem)] max-w-[300px] sm:max-w-[320px] md:w-[340px] md:max-w-none h-[380px] sm:h-[440px] md:h-[500px] rounded-3xl overflow-hidden relative shadow-[0_16px_40px_rgba(0,0,0,0.12)]"
              >
                <div className="absolute inset-0 bg-[#050505]">
                  {card.image && (
                    <OptimizedImage src={card.image} alt={card.title} width={600} className="w-full h-full object-cover" />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(5,5,5,0.92) 0%, rgba(5,5,5,0.35) 45%, rgba(0,0,0,0.15) 100%)',
                    }}
                  />
                </div>

                <div className="absolute left-5 md:left-6 top-[42%] -translate-y-1/2 z-10 w-11 h-11 md:w-12 md:h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Icon className="text-white" size={22} />
                </div>

                <div className="absolute inset-x-0 bottom-0 z-10 p-5 md:p-6">
                  <h3 className="text-xl md:text-2xl font-bold text-white mb-2 leading-tight">{card.title}</h3>
                  <p className="text-white/80 text-sm leading-relaxed line-clamp-3">{card.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            type="button"
            onClick={() => scrollByCard('prev')}
            aria-label="Previous help option"
            className="w-10 h-10 rounded-full border border-black/20 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard('next')}
            aria-label="Next help option"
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
