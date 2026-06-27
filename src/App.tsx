import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Navigation from './sections/Navigation';
import Hero from './sections/Hero';
import About from './sections/About';
import Supporters from './sections/Supporters';
import Impact from './sections/Impact';
import Causes from './sections/Causes';
import Programs from './sections/Programs';
import HowToHelp from './sections/HowToHelp';
import Blogs from './sections/Blogs';
import Testimonials from './sections/Testimonials';
import FAQ from './sections/FAQ';
import FinalCTA from './sections/FinalCTA';
import Footer from './sections/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    const desktopMq = window.matchMedia('(min-width: 768px)');
    let lenis: Lenis | null = null;

    const connectLenis = () => {
      if (!desktopMq.matches || lenis) return;

      lenis = new Lenis({
        lerp: 0.15,
        smoothWheel: true,
      });

      lenis.on('scroll', ScrollTrigger.update);

      gsap.ticker.add((time) => {
        lenis?.raf(time * 1000);
      });

      gsap.ticker.lagSmoothing(0);
    };

    const disconnectLenis = () => {
      if (!lenis) return;
      gsap.ticker.remove(lenis.raf);
      lenis.destroy();
      lenis = null;
      ScrollTrigger.refresh();
    };

    const onBreakpointChange = () => {
      if (desktopMq.matches) connectLenis();
      else disconnectLenis();
    };

    onBreakpointChange();
    desktopMq.addEventListener('change', onBreakpointChange);

    return () => {
      desktopMq.removeEventListener('change', onBreakpointChange);
      disconnectLenis();
    };
  }, []);

  return (
    <div className="relative">
      <Navigation />
      <Hero />
      <About />
      <Supporters />
      <Impact />
      <Causes />
      <Programs />
      <HowToHelp />
      <Blogs />
      <Testimonials />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}
