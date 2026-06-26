import { Link, useLocation } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useSiteSettings } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';

export default function Footer() {
  const settings = useSiteSettings();
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const marqueeWords =
    settings.footerMarqueeWords.length > 0
      ? settings.footerMarqueeWords
      : ['Hearing', 'Care', 'Outreach', 'Community', 'Hope', 'Health'];
  const footerLinks =
    settings.footerLinks.length > 0
      ? settings.footerLinks
      : [
          { label: 'Our Work', href: '/our-work' },
          { label: 'Stories', href: '/stories' },
          { label: 'Videos', href: '/videos' },
          { label: 'Contact', href: '/contact' },
        ];

  const scrollTo = (id: string) => {
    if (isHomePage) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer id="footer" className="bg-[#050505] pt-16 pb-8">
      <div className="section-container">
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-12 w-12 overflow-hidden rounded-full bg-white flex items-center justify-center">
              <OptimizedImage src={settings.logo} alt={settings.orgName} width={128} className="h-16 w-16 object-cover" />
            </div>
            <div>
              <h3 className="text-[#F5C400] text-xl font-bold">{settings.orgName}</h3>
              <p className="text-white/90 text-xs font-medium">{settings.motto}</p>
              <p className="text-white/60 text-xs">{settings.tagline}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          <div>
            <h4 className="text-white/50 text-sm font-medium mb-4">Navigation</h4>
            <ul className="space-y-3">
              <li><Link to="/" className="text-white text-sm hover:text-[#F5C400] flex items-center gap-1">Home <ArrowRight size={12} /></Link></li>
              <li><Link to="/about" className="text-white text-sm hover:text-[#F5C400] flex items-center gap-1">About <ArrowRight size={12} /></Link></li>
              <li><Link to="/donate" className="text-white text-sm hover:text-[#F5C400] flex items-center gap-1">Donate <ArrowRight size={12} /></Link></li>
              <li><button onClick={() => scrollTo('causes')} className="text-white text-sm hover:text-[#F5C400] flex items-center gap-1">Campaigns <ArrowRight size={12} /></button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white/50 text-sm font-medium mb-4">Explore</h4>
            <ul className="space-y-3">
              {footerLinks.map((link) => (
                <li key={link.label}><Link to={link.href} className="text-white text-sm hover:text-[#F5C400] flex items-center gap-1">{link.label} <ArrowRight size={12} /></Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white/50 text-sm font-medium mb-4">Connect</h4>
            <ul className="space-y-3">
              {Object.entries(settings.socialLinks).map(([k, v]) => (
                <li key={k}><a href={v} className="text-white text-sm hover:text-[#F5C400] capitalize">{k}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white/50 text-sm font-medium mb-4">Contact</h4>
            <ul className="space-y-3 text-white text-sm">
              <li>{settings.phone}</li>
              <li>{settings.contactEmail}</li>
              <li>{settings.address}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-8 border-t border-white/10">
          <p className="text-white/40 text-sm">© {new Date().getFullYear()} {settings.orgName}. All rights reserved.</p>
          <Link to="/admin" className="text-white/30 text-xs hover:text-white/60">Admin</Link>
        </div>
      </div>

      <div className="mt-12 overflow-hidden border-t border-white/5 pt-6">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...marqueeWords, ...marqueeWords, ...marqueeWords, ...marqueeWords].map((word, i) => (
            <span key={i} className="text-4xl md:text-6xl font-bold text-white/10 mx-8 select-none">
              {word}<span className="mx-4 text-[#F5C400]/20">&#10038;</span>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
