import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCMS } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';
import MobileSnapRail from '@/components/shared/MobileSnapRail';
import type { Work } from '@/types/content';

gsap.registerPlugin(ScrollTrigger);

function ProgramCard({ program, highlighted = false }: { program: Work; highlighted?: boolean }) {
  return (
    <div
      className={`program-card rounded-3xl p-6 shadow-sm transition-all duration-300 h-full flex flex-col ${
        highlighted ? 'bg-white ring-1 ring-[#F5C400]/30' : 'bg-white'
      }`}
    >
      <div className="mb-4 rounded-2xl overflow-hidden h-52 shrink-0">
        <OptimizedImage src={program.heroImage} alt={program.title} width={800} className="w-full h-full object-cover" />
      </div>
      <span className="inline-block w-fit px-3 py-1 bg-[#F5C400]/10 text-[#F5C400] text-sm font-medium rounded-full mb-4">
        {program.projectType}
      </span>
      <h3 className="text-h3 mb-3">{program.title}</h3>
      <p className="text-body mb-2">{program.town}, {program.region}</p>
      <p className="text-body mb-6 flex-1">{program.summary}</p>
      <div className="flex justify-between mb-6 text-sm">
        <div>
          <div className="text-[#333333]">Screened</div>
          <div className="font-semibold">{program.patientsScreened}</div>
        </div>
        <div className="text-right">
          <div className="text-[#333333]">Consultations</div>
          <div className="font-semibold">{program.consultationsCompleted}</div>
        </div>
      </div>
      <Link
        to={`/our-work/${program.slug}`}
        className="btn-outline border-black text-black hover:bg-black hover:text-white transition-colors inline-flex w-fit"
      >
        Learn More <ArrowRight className="arrow-icon" size={16} />
      </Link>
    </div>
  );
}

export default function Programs() {
  const { data } = useCMS();
  const configuredPrograms = data.homepage.featuredWorkIds
    .map((id) => data.works.find((w) => w.id === id))
    .filter(Boolean) as typeof data.works;
  const programs =
    configuredPrograms.length > 0
      ? configuredPrograms
      : data.works.filter((work) => work.published).slice(0, 6);

  const sectionRef = useRef<HTMLElement>(null);
  const desktopFrameRef = useRef<HTMLDivElement>(null);
  const desktopTrackRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    activeIndexRef.current = 0;
  }, [programs.length]);

  useEffect(() => {
    if (!sectionRef.current || programs.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.from('.programs-header', {
        y: 30,
        opacity: 0,
        duration: 0.6,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
      });

      const isDesktop = window.matchMedia('(min-width: 768px)').matches;
      if (!isDesktop || !desktopFrameRef.current || !desktopTrackRef.current || programs.length <= 1) {
        return;
      }

      const maxIndex = programs.length - 1;
      // yPercent is relative to the FULL track height (all cards stacked),
      // so one card step equals (100 / number of cards) percent.
      const stepPct = 100 / programs.length;
      ScrollTrigger.create({
        trigger: desktopFrameRef.current,
        start: 'top top+=96',
        end: () => {
          // One full internal step per work item transition.
          // This keeps top->bottom and bottom->top behavior symmetric.
          const stepDistance = Math.max(320, window.innerHeight - 200);
          return `+=${Math.max(1, maxIndex) * stepDistance}`;
        },
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => {
          activeIndexRef.current = 0;
          setActiveIndex(0);
          gsap.set(desktopTrackRef.current, { yPercent: 0 });
        },
        onUpdate: (self) => {
          const progress = Math.min(1, Math.max(0, self.progress));
          const yPercent = -progress * maxIndex * stepPct;
          gsap.set(desktopTrackRef.current, { yPercent });

          // Keep text/image perfectly matched in both scroll directions.
          const nextIndex = Math.min(
            maxIndex,
            Math.max(0, Math.round(progress * maxIndex))
          );

          if (nextIndex !== activeIndexRef.current) {
            activeIndexRef.current = nextIndex;
            setActiveIndex(nextIndex);
          }
        },
        onLeave: () => {
          activeIndexRef.current = maxIndex;
          setActiveIndex(maxIndex);
          gsap.set(desktopTrackRef.current, { yPercent: -maxIndex * stepPct });
        },
        onLeaveBack: () => {
          activeIndexRef.current = 0;
          setActiveIndex(0);
          gsap.set(desktopTrackRef.current, { yPercent: 0 });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [programs.length]);

  if (programs.length === 0) return null;

  const activeProgram = programs[activeIndex] || programs[0];

  return (
    <section id="programs" ref={sectionRef} className="py-24 md:py-32 bg-[#F4F4F2]">
      <div className="section-container">
        <div className="programs-header flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <div className="section-label"><span className="dot-indicator"></span>Our Work</div>
            <h2 className="text-h2">Past Outreach Projects</h2>
          </div>
          <p className="text-body max-w-sm">Mobile clinics, screening missions, and surgical camps across African communities.</p>
        </div>
        <MobileSnapRail
          items={programs}
          getKey={(program) => program.id}
          renderItem={(program) => <ProgramCard program={program} />}
          desktopClassName="hidden"
          mobileItemClassName="w-[calc(100vw-3rem)] max-w-[380px]"
        />

        <div ref={desktopFrameRef} className="hidden md:grid md:grid-cols-2 gap-8 md:gap-10">
          <div>
            <div className="h-[calc(100vh-200px)] rounded-3xl overflow-hidden bg-white">
              <OptimizedImage
                key={activeProgram.id}
                src={activeProgram.heroImage}
                alt={activeProgram.title}
                width={1920}
                priority
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div>
            <div className="h-[calc(100vh-200px)] overflow-hidden rounded-3xl">
              <div ref={desktopTrackRef}>
                {programs.map((program, index) => (
                  <div
                    key={program.id}
                    className={`program-card h-[calc(100vh-200px)] rounded-3xl p-6 md:p-8 shadow-sm transition-all duration-300 flex flex-col justify-center ${
                      activeIndex === index
                        ? 'bg-white ring-1 ring-[#F5C400]/30 opacity-100'
                        : 'bg-white/90 opacity-75'
                    }`}
                  >
                    <span className="inline-block w-fit px-3 py-1 bg-[#F5C400]/10 text-[#F5C400] text-sm font-medium rounded-full mb-4">{program.projectType}</span>
                    <h3 className="text-h3 mb-3">{program.title}</h3>
                    <p className="text-body mb-2">{program.town}, {program.region}</p>
                    <p className="text-body mb-6">{program.summary}</p>
                    <div className="flex justify-between mb-6 text-sm">
                      <div><div className="text-[#333333]">Screened</div><div className="font-semibold">{program.patientsScreened}</div></div>
                      <div className="text-right"><div className="text-[#333333]">Consultations</div><div className="font-semibold">{program.consultationsCompleted}</div></div>
                    </div>
                    <Link to={`/our-work/${program.slug}`} className="btn-outline border-black text-black hover:bg-black hover:text-white transition-colors inline-flex w-fit">
                      Learn More <ArrowRight className="arrow-icon" size={16} />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
