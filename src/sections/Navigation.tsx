import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Menu, X, Search, ChevronRight, ChevronDown, ArrowLeft, Globe } from 'lucide-react';
import {
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  MessageCircle,
} from 'lucide-react';
import { useSiteSettings, useLocations } from '@/contexts/CMSContext';

const othersLinks = [
  { label: 'Tele Health', href: '/telehealth' },
  { label: 'Research', href: '/research' },
  { label: 'Videos', href: '/videos' },
];

const navItems = [
  {
    label: 'About Us',
    id: 'about',
    href: '/about',
    hasChildren: true,
    children: [
      { label: 'Our Story', href: '/about' },
      { label: 'Team', href: '/team' },
      { label: 'Mission & Values', href: '/about' },
      { label: 'Annual Reports', href: '/stories' },
    ],
  },
  {
    label: 'What We Do',
    id: 'causes',
    href: '/campaigns',
    hasChildren: true,
    children: [
      { label: 'Active Campaigns', href: '/campaigns' },
      { label: 'Hearing Care', href: '/stories' },
    ],
  },
  {
    label: 'Where We Work',
    id: 'locations',
    href: '/locations',
    hasChildren: true,
    children: [
      { label: 'All Locations', href: '/locations' },
    ],
  },
  {
    label: 'Our Work',
    id: 'programs',
    href: '/our-work',
    hasChildren: false,
  },
  {
    label: 'Stories',
    id: 'blogs',
    href: '/stories',
    hasChildren: false,
  },
  {
    label: 'Others',
    id: 'others',
    href: '/telehealth',
    hasChildren: true,
    children: othersLinks,
  },
  {
    label: 'Donate',
    id: 'cta-section',
    href: '/',
    hasChildren: false,
    isHighlight: true,
  },
];

const secondaryLinks = [
  { label: 'Request Outreach', href: '/contact' },
  { label: 'Partner With Us', href: '/contact' },
  { label: 'Contact Team', href: '/contact' },
];

const languages = ['EN', 'AM', 'OR'];

const desktopNav = [
  { label: 'About', id: 'about', href: '/about' },
  { label: 'Campaigns', id: 'causes', href: '/campaigns' },
  { label: 'Our Work', id: 'programs', href: '/our-work' },
  { label: 'Stories', id: 'blogs', href: '/stories' },
  { label: 'Team', id: 'team', href: '/team' },
  { label: 'Contact', id: 'footer', href: '/contact' },
  { label: 'Others', id: 'others', href: '/telehealth', isDropdown: true, children: othersLinks },
] as const;

export default function Navigation() {
  const settings = useSiteSettings();
  const locations = useLocations();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('EN');
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState<string | null>(null);
  const [othersDropdownOpen, setOthersDropdownOpen] = useState(false);
  const othersDropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSubmenuOpen(null);
    setOthersDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!othersDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (othersDropdownRef.current && !othersDropdownRef.current.contains(event.target as Node)) {
        setOthersDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [othersDropdownOpen]);

  useEffect(() => {
    if (mobileMenuOpen || showSearch) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen, showSearch]);

  const scrollTo = (id: string) => {
    if (!isHomePage) {
      navigate('/');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 150);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavClick = (item: (typeof navItems)[0]) => {
    if (item.hasChildren) {
      setSubmenuOpen(item.label);
    } else if (item.isHighlight) {
      setMobileMenuOpen(false);
      navigate('/donate');
    } else if (item.href !== '/') {
      setMobileMenuOpen(false);
      navigate(item.href);
    } else {
      scrollTo(item.id);
      setMobileMenuOpen(false);
    }
  };

  const handleDesktopNav = (item: (typeof desktopNav)[number]) => {
    if (item.href === '/') {
      scrollTo(item.id);
    }
  };

  const isOthersActive = othersLinks.some((link) => location.pathname === link.href);

  const mobileNavItems = navItems.map((item) => {
    if (item.id !== 'locations') return item;
    return {
      ...item,
      children: [
        { label: 'All Locations', href: '/locations' },
        ...locations.slice(0, 8).map((loc) => ({
          label: loc.name,
          href: `/locations/${loc.slug}`,
        })),
      ],
    };
  });

  return (
    <>
      <nav
        className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-6xl flex items-center justify-between gap-2 px-3 py-3 rounded-full transition-all duration-300 ${
          scrolled ? 'bg-black/80 backdrop-blur-md shadow-lg' : 'bg-black/40 backdrop-blur-sm'
        }`}
      >
        <Link to="/" className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1 hover:opacity-80 transition-opacity shrink-0">
          <div className="h-10 w-10 overflow-hidden rounded-full bg-white flex items-center justify-center flex-shrink-0">
            <img src={settings.logo} alt={settings.orgName} className="h-14 w-14 object-cover" style={{ objectPosition: 'center' }} />
          </div>
          <div className="hidden sm:block">
            <div className="text-white font-bold text-lg lg:text-xl leading-tight whitespace-nowrap">Lehulum</div>
            <div className="hidden lg:block text-white/70 text-[11px] leading-tight whitespace-nowrap">Pan-African Health Support</div>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-0.5 lg:gap-1 flex-nowrap min-w-0">
          {desktopNav.map((item) =>
            'isDropdown' in item && item.isDropdown ? (
              <div key={item.id} ref={othersDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setOthersDropdownOpen((open) => !open)}
                  className={`flex items-center gap-1 whitespace-nowrap shrink-0 text-sm font-medium px-2.5 lg:px-3 py-2 rounded-full transition-colors ${
                    isOthersActive || othersDropdownOpen
                      ? 'bg-white/15 text-white'
                      : 'text-white/90 hover:bg-white/10'
                  }`}
                  aria-expanded={othersDropdownOpen}
                  aria-haspopup="true"
                >
                  {item.label}
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${othersDropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {othersDropdownOpen && (
                  <div className="absolute left-0 top-full pt-2 z-50">
                    <div className="min-w-[180px] rounded-2xl border border-white/10 bg-black/95 py-2 shadow-xl backdrop-blur-md">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          to={child.href}
                          onClick={() => setOthersDropdownOpen(false)}
                          className={`block px-4 py-2.5 text-sm font-medium transition-colors ${
                            location.pathname === child.href
                              ? 'text-[#F5C400]'
                              : 'text-white/90 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : item.href === '/' ? (
              <button
                key={item.id}
                onClick={() => handleDesktopNav(item)}
                className="whitespace-nowrap shrink-0 text-white/90 text-sm font-medium px-2.5 lg:px-3 py-2 rounded-full hover:bg-white/10 transition-colors"
              >
                {item.label}
              </button>
            ) : (
              <Link
                key={item.id}
                to={item.href}
                className="whitespace-nowrap shrink-0 text-white/90 text-sm font-medium px-2.5 lg:px-3 py-2 rounded-full hover:bg-white/10 transition-colors"
              >
                {item.label}
              </Link>
            ),
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link to="/donate" className="hidden md:inline-flex btn-primary text-sm py-2.5 px-4 lg:px-5 whitespace-nowrap">
            Donate
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 mr-1 text-white hover:bg-white/10 rounded-full transition-colors"
            aria-label="Toggle menu"
          >
            <Menu size={24} />
          </button>
        </div>
      </nav>

      {/* Mobile Full-Screen Menu — original design */}
      <div
        className={`fixed inset-0 z-[100] md:hidden transition-all duration-300 ${
          mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
      >
        {/* White Top Bar */}
        <div className="bg-white h-16 flex items-center justify-between px-4 shadow-sm">
          <button
            onClick={() => {
              if (submenuOpen) {
                setSubmenuOpen(null);
              } else {
                setMobileMenuOpen(false);
              }
            }}
            className="p-2 -ml-2 text-black hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            {submenuOpen ? <ArrowLeft size={24} /> : <X size={24} />}
          </button>

          <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
            <div className="h-10 w-10 overflow-hidden rounded-full bg-white flex items-center justify-center flex-shrink-0">
              <img src={settings.logo} alt={settings.orgName} className="h-14 w-14 object-cover" style={{ objectPosition: 'center' }} />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl text-black leading-tight">Lehulum</span>
              <span className="text-[10px] text-gray-600 leading-tight">Pan-African Health Support</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <div className="relative">
              <button
                onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                className="flex items-center gap-1 px-3 py-2 text-sm font-semibold text-black hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Globe size={16} />
                {selectedLanguage}
              </button>
              {showLanguageDropdown && (
                <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[80px]">
                  {languages.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        setSelectedLanguage(lang);
                        setShowLanguageDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm font-medium hover:bg-gray-100 transition-colors ${
                        selectedLanguage === lang ? 'text-[#F5C400]' : 'text-black'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => setShowSearch(true)}
              className="p-2 text-black hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>
          </div>
        </div>

        {/* Dark Menu Panel */}
        <div className="bg-[#050505] h-[calc(100%-4rem)] overflow-y-auto">
          <div className={`transition-all duration-300 ${submenuOpen ? 'opacity-0 invisible absolute' : 'opacity-100 visible'}`}>
            <nav className="px-6 pt-8 pb-6">
              {mobileNavItems.map((item, index) => (
                <div
                  key={item.label}
                  style={{
                    transitionDelay: mobileMenuOpen ? `${index * 50}ms` : '0ms',
                    opacity: mobileMenuOpen ? 1 : 0,
                    transform: mobileMenuOpen ? 'translateY(0)' : 'translateY(-10px)',
                  }}
                >
                  {item.isHighlight ? (
                    <button
                      onClick={() => handleNavClick(item)}
                      className="w-full flex items-center justify-between py-4 text-left group text-[#F5C400]"
                    >
                      <span className="text-3xl font-bold tracking-tight">{item.label}</span>
                    </button>
                  ) : !item.hasChildren && item.href !== '/' ? (
                    <Link
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-4 group"
                    >
                      <span className="text-3xl font-bold tracking-tight text-white">{item.label}</span>
                    </Link>
                  ) : (
                    <button onClick={() => handleNavClick(item)} className="w-full flex items-center justify-between py-4 text-left group">
                      <span className="text-3xl font-bold tracking-tight text-white">{item.label}</span>
                      {item.hasChildren && (
                        <ChevronRight size={28} className="text-[#F5C400] group-hover:translate-x-1 transition-transform" />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </nav>

            <div className="px-6 py-6 border-t border-white/10">
              {secondaryLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-xs font-semibold text-white/60 uppercase tracking-wider hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="px-6 py-8 flex items-center gap-5">
              {Object.entries(settings.socialLinks).map(([name, href]) => (
                <a key={name} href={href} className="text-white/40 hover:text-white transition-colors capitalize" aria-label={name}>
                  {name === 'youtube' && <Youtube size={22} />}
                  {name === 'facebook' && <Facebook size={22} />}
                  {name === 'instagram' && <Instagram size={22} />}
                  {name === 'linkedin' && <Linkedin size={22} />}
                  {name === 'twitter' && <MessageCircle size={22} />}
                </a>
              ))}
            </div>
          </div>

          {submenuOpen && (
            <div className="px-6 pt-8">
              <h2 className="text-2xl font-bold text-white mb-6">{submenuOpen}</h2>
              {mobileNavItems.find((item) => item.label === submenuOpen)?.children?.map((child) => (
                <Link
                  key={child.label}
                  to={child.href}
                  onClick={() => {
                    setSubmenuOpen(null);
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-4 text-xl font-medium text-white/90 hover:text-white transition-colors"
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Search Overlay — original design */}
      {showSearch && (
        <div className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-sm">
          <div className="h-full flex flex-col">
            <div className="bg-white/10 px-4 py-4 flex items-center gap-3">
              <button onClick={() => setShowSearch(false)} className="p-2 text-white hover:bg-white/10 rounded-lg transition-colors">
                <X size={24} />
              </button>
              <input
                type="search"
                placeholder="Search..."
                autoFocus
                className="flex-1 bg-transparent text-white text-lg placeholder-white/50 outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    navigate(`/search?q=${(e.target as HTMLInputElement).value}`);
                    setShowSearch(false);
                    setMobileMenuOpen(false);
                  }
                }}
              />
              <Search size={24} className="text-white/50" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
