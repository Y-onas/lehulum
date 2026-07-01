import { Link } from 'react-router';
import { ArrowRight, Eye, Target } from 'lucide-react';
import { PageContainer } from '@/components/shared/PageHero';
import AnimatedImpactNumber from '@/components/shared/AnimatedImpactNumber';
import { resolveAboutPage } from '@/lib/aboutPageDefaults';
import type { AboutPageConfig, SiteSettings } from '@/types/content';

export type AboutPageViewSettings = {
  orgName: string;
  motto: string;
  tagline: string;
  mission: string;
  vision: string;
  aboutHistory: string;
  values: string[];
  aboutPage: AboutPageConfig;
};

type ImpactStat = {
  id: string;
  number: string;
  label: string;
  description?: string;
};

type AboutPageViewProps = AboutPageViewSettings & {
  impactStats?: ImpactStat[];
  preview?: boolean;
};

export default function AboutPageView({
  orgName,
  motto,
  tagline,
  mission,
  vision,
  aboutHistory,
  values,
  aboutPage,
  impactStats = [],
  preview = false,
}: AboutPageViewProps) {
  const about = resolveAboutPage(
    { orgName, motto, tagline, mission, vision, aboutHistory, values, aboutPage } as SiteSettings,
    {
      aboutBody: aboutPage.aboutBody,
      aboutImage: aboutPage.aboutImage,
      aboutHeading: aboutPage.storyHeading,
      impactStats: [],
    }
  );


  return (
    <div className={preview ? 'overflow-hidden bg-white' : undefined}>
      <section
        className={
          preview
            ? 'relative min-h-[200px] bg-[#050505] flex flex-col justify-end overflow-hidden'
            : 'relative min-h-[50vh] md:min-h-[55vh] bg-[#050505] flex flex-col justify-end overflow-hidden'
        }
      >
        {about.aboutImage && (
          <img
            src={about.aboutImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/50 to-[#050505]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/25 to-[#050505]/35" />

        <div
          className={
            preview
              ? 'relative z-10 w-full px-4 pt-8 pb-6 text-left'
              : 'relative z-10 w-full section-container pt-28 pb-10 md:pb-12 text-left'
          }
        >
          {!preview && (
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-white/60">
              <Link to="/" className="hover:text-white transition-colors">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#F5C400]">About</span>
            </nav>
          )}

          <div className="max-w-3xl">
            <div className="section-label text-white/80 mb-3 md:mb-4">
              <span className="dot-indicator" />
              {about.heroLabel}
            </div>
            <h1
              className={
                preview
                  ? 'text-2xl sm:text-3xl font-bold text-white leading-tight tracking-tight'
                  : 'text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight'
              }
            >
              {about.heroTitleResolved}
            </h1>
            <p
              className={
                preview
                  ? 'mt-3 text-sm text-white/75 max-w-2xl leading-relaxed'
                  : 'mt-4 text-base md:text-lg text-white/75 max-w-2xl leading-relaxed'
              }
            >
              {about.heroIntroResolved}
            </p>
          </div>
        </div>
      </section>

      {preview ? (
        <div className="px-4 py-6">{renderBody()}</div>
      ) : (
        <PageContainer>{renderBody()}</PageContainer>
      )}
    </div>
  );

  function renderBody() {
    return (
      <>
        {(mission || vision) && (
          <div
            className={
              preview
                ? 'grid grid-cols-1 gap-4'
                : 'grid md:grid-cols-2 gap-6 lg:gap-8 -mt-4'
            }
          >
            {mission && (
              <div
                className={
                  preview
                    ? 'rounded-2xl border border-[#F5C400]/20 bg-white p-5 shadow-sm'
                    : 'rounded-3xl border border-[#F5C400]/20 bg-white p-8 md:p-10 shadow-sm'
                }
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F5C400]/10 text-[#F5C400] mb-4">
                  <Target size={20} />
                </div>
                <h2 className={preview ? 'text-xl font-bold mb-3' : 'text-2xl md:text-3xl font-bold mb-4'}>
                  {about.missionTitle}
                </h2>
                <p className="text-[#333333] text-sm md:text-base leading-relaxed">{mission}</p>
              </div>
            )}

            {vision && (
              <div
                className={
                  preview
                    ? 'rounded-2xl border border-gray-200 bg-[#F4F4F2] p-5'
                    : 'rounded-3xl border border-gray-200 bg-[#F4F4F2] p-8 md:p-10'
                }
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#050505] text-white mb-4">
                  <Eye size={20} />
                </div>
                <h2 className={preview ? 'text-xl font-bold mb-3' : 'text-2xl md:text-3xl font-bold mb-4'}>
                  {about.visionTitle}
                </h2>
                <p className="text-[#333333] text-sm md:text-base leading-relaxed">{vision}</p>
              </div>
            )}
          </div>
        )}

        {impactStats.length > 0 && (
          <div
            className={
              preview
                ? 'mt-6 rounded-2xl bg-[#050505] text-white px-5 py-6'
                : 'mt-12 rounded-3xl bg-[#050505] text-white px-6 py-8 md:px-10 md:py-10'
            }
          >
            <p className="text-xs uppercase tracking-widest text-white/50 mb-4 md:mb-6">
              {about.impactSectionTitle}
            </p>
            <div className={preview ? 'grid grid-cols-1 gap-5' : 'grid sm:grid-cols-3 gap-8'}>
              {impactStats.map((stat, index) => (
                <div key={stat.id}>
                  <AnimatedImpactNumber
                    value={stat.number}
                    delayMs={preview ? 0 : index * 100}
                    className={preview ? 'text-2xl font-bold text-[#F5C400]' : 'text-3xl md:text-4xl font-bold text-[#F5C400]'}
                  />
                  <div className="mt-1 font-medium text-sm">{stat.label}</div>
                  {stat.description && (
                    <p className="mt-2 text-sm text-white/60 leading-relaxed">{stat.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {aboutHistory && (
          <div
            className={
              preview
                ? 'mt-8 grid grid-cols-1 gap-5 items-center'
                : 'mt-16 md:mt-20 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center'
            }
          >
            <div>
              <div className="section-label mb-3">
                <span className="dot-indicator" />
                {about.storySectionLabel}
              </div>
              <h2 className={preview ? 'text-xl font-semibold mb-4' : 'text-h2 mb-6'}>
                {about.storyHeading}
              </h2>
              <p className="text-sm md:text-base text-[#333333] leading-relaxed whitespace-pre-line">
                {aboutHistory}
              </p>
            </div>
            {about.aboutImage && (
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <img
                  src={about.aboutImage}
                  alt=""
                  className={preview ? 'w-full h-[200px] object-cover' : 'w-full h-[320px] md:h-[420px] object-cover'}
                />
              </div>
            )}
          </div>
        )}

        {values.length > 0 && (
          <div className={preview ? 'mt-8' : 'mt-16 md:mt-20'}>
            <div className={preview ? 'mb-5' : 'max-w-2xl mb-10'}>
              <div className="section-label mb-3">
                <span className="dot-indicator" />
                {about.valuesSectionLabel}
              </div>
              <h2 className={preview ? 'text-xl font-semibold mb-2' : 'text-h2 mb-3'}>
                {about.valuesHeading}
              </h2>
            </div>

            <div className={preview ? 'grid grid-cols-1 gap-3' : 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5'}>
              {values.map((value) => (
                <div
                  key={value}
                  className={
                    preview
                      ? 'rounded-xl border border-gray-200 bg-white p-4'
                      : 'rounded-2xl border border-gray-200 bg-white p-6 hover:border-[#F5C400]/30 hover:shadow-sm transition-all'
                  }
                >
                  <h3 className="font-bold text-base">{value}</h3>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={preview ? 'mt-8 flex flex-wrap gap-3' : 'mt-16 md:mt-20 flex flex-wrap gap-4'}>
          {preview ? (
            <>
              <span className="btn-primary inline-flex text-sm">
                {about.ctaTeamLabel}
                <ArrowRight className="arrow-icon" size={16} />
              </span>
              <span className="btn-outline border-black text-black inline-flex text-sm">
                {about.ctaSupportLabel}
                <ArrowRight className="arrow-icon" size={16} />
              </span>
            </>
          ) : (
            <>
              <Link to={about.ctaTeamLink} className="btn-primary inline-flex text-sm">
                {about.ctaTeamLabel}
                <ArrowRight className="arrow-icon" size={16} />
              </Link>
              <Link
                to={about.ctaSupportLink}
                className="btn-outline border-black text-black hover:bg-black hover:text-white transition-colors inline-flex text-sm"
              >
                {about.ctaSupportLabel}
                <ArrowRight className="arrow-icon" size={16} />
              </Link>
            </>
          )}
        </div>
      </>
    );
  }
}
