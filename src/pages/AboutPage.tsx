import { Link } from 'react-router';
import {
  ArrowRight,
  Eye,
  Target,
} from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import { PageContainer } from '@/components/shared/PageHero';
import AnimatedImpactNumber from '@/components/shared/AnimatedImpactNumber';
import { useAboutPage, useHomepage, useSiteSettings } from '@/contexts/CMSContext';

export default function AboutPage() {
  const settings = useSiteSettings();
  const about = useAboutPage();
  const hp = useHomepage();
  const impactStats = hp.impactStats?.slice(0, 3) || [];

  return (
    <>
      <Navigation />

      {/* Hero */}
      <section className="relative min-h-[50vh] md:min-h-[55vh] bg-[#050505] flex flex-col justify-end overflow-hidden">
        {about.aboutImage && (
          <img
            src={about.aboutImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/50 to-[#050505]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/25 to-[#050505]/35" />

        <div className="relative z-10 w-full section-container pt-28 pb-10 md:pb-12 text-left">
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-white/60">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#F5C400]">About</span>
          </nav>

          <div className="max-w-3xl">
            <div className="section-label text-white/80 mb-4">
              <span className="dot-indicator" />
              {about.heroLabel}
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight">
              {about.heroTitleResolved}
            </h1>
            <p className="mt-4 text-base md:text-lg text-white/75 max-w-2xl leading-relaxed">
              {about.heroIntroResolved}
            </p>
          </div>
        </div>
      </section>

      <PageContainer>
        {/* Mission & Vision */}
        {(settings.mission || settings.vision) && (
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 -mt-4">
          {settings.mission && (
          <div className="rounded-3xl border border-[#F5C400]/20 bg-white p-8 md:p-10 shadow-sm">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#F5C400]/10 text-[#F5C400] mb-5">
              <Target size={22} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">{about.missionTitle}</h2>
            <p className="text-[#333333] text-base md:text-lg leading-relaxed">{settings.mission}</p>
          </div>
          )}

          {settings.vision && (
          <div className="rounded-3xl border border-gray-200 bg-[#F4F4F2] p-8 md:p-10">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#050505] text-white mb-5">
              <Eye size={22} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">{about.visionTitle}</h2>
            <p className="text-[#333333] text-base md:text-lg leading-relaxed">{settings.vision}</p>
          </div>
          )}
        </div>
        )}

        {/* Impact strip */}
        {impactStats.length > 0 && (
          <div className="mt-12 rounded-3xl bg-[#050505] text-white px-6 py-8 md:px-10 md:py-10">
            <p className="text-xs uppercase tracking-widest text-white/50 mb-6">{about.impactSectionTitle}</p>
            <div className="grid sm:grid-cols-3 gap-8">
              {impactStats.map((stat, index) => (
                <div key={stat.id}>
                  <AnimatedImpactNumber
                    value={stat.number}
                    delayMs={index * 100}
                    className="text-3xl md:text-4xl font-bold text-[#F5C400]"
                  />
                  <div className="mt-1 font-medium">{stat.label}</div>
                  {stat.description && (
                    <p className="mt-2 text-sm text-white/60 leading-relaxed">{stat.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {settings.aboutHistory && (
        <div className="mt-16 md:mt-20 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <div className="section-label mb-4">
              <span className="dot-indicator" />
              {about.storySectionLabel}
            </div>
            <h2 className="text-h2 mb-6">{about.storyHeading}</h2>
            <p className="text-body text-lg leading-relaxed whitespace-pre-line">{settings.aboutHistory}</p>
          </div>
          {about.aboutImage && (
          <div className="rounded-3xl overflow-hidden shadow-lg">
            <img
              src={about.aboutImage}
              alt=""
              className="w-full h-[320px] md:h-[420px] object-cover"
            />
          </div>
          )}
        </div>
        )}

        {settings.values.length > 0 && (
        <div className="mt-16 md:mt-20">
          <div className="max-w-2xl mb-10">
            <div className="section-label mb-4">
              <span className="dot-indicator" />
              {about.valuesSectionLabel}
            </div>
            <h2 className="text-h2 mb-3">{about.valuesHeading}</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {settings.values.map((value) => (
              <div
                key={value}
                className="rounded-2xl border border-gray-200 bg-white p-6 hover:border-[#F5C400]/30 hover:shadow-sm transition-all"
              >
                <h3 className="font-bold text-lg">{value}</h3>
              </div>
            ))}
          </div>
        </div>
        )}

        {/* CTAs */}
        <div className="mt-16 md:mt-20 flex flex-wrap gap-4">
          <Link to={about.ctaTeamLink} className="btn-primary inline-flex">
            {about.ctaTeamLabel}
            <ArrowRight className="arrow-icon" size={18} />
          </Link>
          <Link
            to={about.ctaSupportLink}
            className="btn-outline border-black text-black hover:bg-black hover:text-white transition-colors inline-flex"
          >
            {about.ctaSupportLabel}
            <ArrowRight className="arrow-icon" size={18} />
          </Link>
        </div>
      </PageContainer>

      <Footer />
    </>
  );
}
