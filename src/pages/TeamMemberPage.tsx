import { Link, useParams } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Mail,
  Phone,
} from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import { PageContainer } from '@/components/shared/PageHero';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { useCMS } from '@/contexts/CMSContext';
import { parseQualifications, parseBioSections } from '@/lib/format';
import {
  BioSectionBlocks,
  BioSectionHeading,
} from '@/components/shared/TeamBioContent';
import ResearchCard from '@/components/shared/ResearchCard';
import { researchForTeamMember } from '@/lib/research';

const SOCIAL_LABELS: Record<string, string> = {
  linkedin: 'LinkedIn',
  twitter: 'Twitter',
  facebook: 'Facebook',
  instagram: 'Instagram',
};

export default function TeamMemberPage() {
  const { slug } = useParams();
  const { data } = useCMS();
  const member = data.teamMembers.find((m) => m.slug === slug && m.published);

  if (!member) {
    return (
      <>
        <Navigation />
        <PageContainer>
          <div className="py-20 text-center">
            <p className="text-[#333333] mb-6">Team member not found.</p>
            <Link to="/team" className="btn-primary inline-flex">
              <ArrowLeft size={16} />
              Back to Team
            </Link>
          </div>
        </PageContainer>
        <Footer />
      </>
    );
  }

  const qualifications = parseQualifications(member.qualifications);
  const bioSections = parseBioSections(member.bio);
  const socialEntries = Object.entries(member.socialLinks || {}).filter(
    ([, url]) => url && url !== '#',
  );
  const memberResearch = researchForTeamMember(data.researchPosts, member.id).slice(0, 3);

  return (
    <>
      <Navigation />

      {/* Profile hero */}
      <section className="relative bg-[#050505] pt-28 pb-10 md:pb-14 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <OptimizedImage
            src={member.image || '/images/about-clinic.png'}
            alt=""
            width={800}
            className="h-full w-full object-cover object-top blur-sm scale-105"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/80 via-[#050505]/90 to-[#050505]" />

        <div className="relative z-10 section-container">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-white/60"
          >
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link to="/team" className="hover:text-white transition-colors">
              Team
            </Link>
            <span>/</span>
            <span className="text-[#F5C400]">{member.name}</span>
          </nav>

          <div className="max-w-3xl">
            {member.department && (
              <span className="inline-block px-3 py-1 rounded-full bg-[#F5C400]/15 text-[#F5C400] text-xs font-semibold uppercase tracking-wide mb-4">
                {member.department}
              </span>
            )}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight">
              {member.name}
            </h1>
            <p className="mt-3 text-lg md:text-xl text-white/75">
              {member.role}
              {member.specialty && (
                <span className="text-white/50"> · {member.specialty}</span>
              )}
            </p>
          </div>
        </div>
      </section>

      <PageContainer>
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 -mt-6">
          {/* Portrait */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="lg:sticky lg:top-28 space-y-4">
              <div className="rounded-3xl overflow-hidden border border-gray-200 bg-[#F4F4F2] shadow-sm">
                <OptimizedImage
                  src={member.image || '/images/about-clinic.png'}
                  alt={member.name}
                  width={600}
                  priority
                  className="w-full aspect-[3/4] object-cover object-top"
                />
              </div>

              {(member.yearsExperience > 0 || member.email || member.phone) && (
                <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4">
                  {member.yearsExperience > 0 && (
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5C400]/10 text-[#F5C400]">
                        <Briefcase size={18} />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-[#333333]/60">Experience</p>
                        <p className="font-semibold text-[#050505]">{member.yearsExperience}+ years</p>
                      </div>
                    </div>
                  )}
                  {member.email && (
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F2] text-[#050505]">
                        <Mail size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-wide text-[#333333]/60">Email</p>
                        <a
                          href={`mailto:${member.email}`}
                          className="text-sm font-medium text-[#050505] hover:text-[#F5C400] break-all transition-colors"
                        >
                          {member.email}
                        </a>
                      </div>
                    </div>
                  )}
                  {member.phone && (
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F2] text-[#050505]">
                        <Phone size={18} />
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-[#333333]/60">Phone</p>
                        <a
                          href={`tel:${member.phone}`}
                          className="text-sm font-medium text-[#050505] hover:text-[#F5C400] transition-colors"
                        >
                          {member.phone}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bio & credentials */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            {bioSections.map((section, index) => (
              <section
                key={`${section.heading}-${index}`}
                id={`bio-${section.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className={`rounded-3xl border p-8 md:p-10 scroll-mt-28 ${
                  index % 2 === 0
                    ? 'border-gray-200 bg-white shadow-sm'
                    : 'border-[#F5C400]/20 bg-[#F4F4F2]'
                }`}
              >
                <BioSectionHeading heading={section.heading} />
                <BioSectionBlocks blocks={section.blocks} />
              </section>
            ))}

            {qualifications.length > 0 && (
              <section
                id="qualifications"
                className="rounded-3xl border border-gray-200 bg-white p-8 md:p-10 shadow-sm scroll-mt-28"
              >
                <BioSectionHeading heading="Qualifications" />
                <ul className="space-y-2 text-[#333333] text-base leading-relaxed">
                  {qualifications.map((q) => (
                    <li key={q} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5C400]" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {memberResearch.length > 0 && (
              <section
                id="published-research"
                className="rounded-3xl border border-[#F5C400]/20 bg-[#F4F4F2] p-8 md:p-10 scroll-mt-28"
              >
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <div className="section-label mb-2">
                      <span className="dot-indicator" />
                      Publications
                    </div>
                    <BioSectionHeading heading="Published Research" />
                  </div>
                  <Link
                    to={`/team/${member.slug}/research`}
                    className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-[#050505] hover:border-[#F5C400] hover:text-[#F5C400] transition-colors"
                  >
                    View All
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="grid gap-4">
                  {memberResearch.map((post) => (
                    <ResearchCard key={post.id} post={post} compact />
                  ))}
                </div>
              </section>
            )}

            {socialEntries.length > 0 && (
              <div className="flex flex-wrap gap-3 pb-2">
                {socialEntries.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-white text-sm font-medium text-[#050505] hover:border-[#F5C400] hover:text-[#F5C400] transition-colors"
                  >
                    {SOCIAL_LABELS[platform.toLowerCase()] || platform}
                    <ArrowRight size={14} />
                  </a>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/team" className="btn-outline inline-flex">
                <ArrowLeft size={16} />
                All team members
              </Link>
              <Link to="/contact" className="btn-primary inline-flex">
                Get in touch
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </PageContainer>

      <Footer />
    </>
  );
}
