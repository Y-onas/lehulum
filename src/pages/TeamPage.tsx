import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import { PageContainer } from '@/components/shared/PageHero';
import { useTeamMembers } from '@/contexts/CMSContext';
import type { TeamDepartment, TeamMember } from '@/types/content';

const DEPARTMENTS: TeamDepartment[] = [
  'ENT Specialists',
  'Nurses',
  'Outreach Coordinators',
  'Media and Storytelling',
  'Operations',
  'Advisors',
];

function TeamMemberCard({ member }: { member: TeamMember }) {
  return (
    <Link
      to={`/team/${member.slug}`}
      className="group relative z-0 flex flex-col w-full max-w-[320px] rounded-3xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-[#F5C400]/30 transition-all duration-300"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F4F4F2]">
        <img
          src={member.image || '/images/about-clinic.png'}
          alt={member.name}
          className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <span className="absolute bottom-3 left-3 right-3 text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
          View profile <ArrowRight size={14} />
        </span>
      </div>
      <div className="p-5 text-left">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5C400]/10 text-[#F5C400] text-[11px] font-semibold uppercase tracking-wide mb-3">
          {member.department}
        </span>
        <h3 className="font-bold text-lg leading-snug group-hover:text-[#F5C400] transition-colors">
          {member.name}
        </h3>
        <p className="text-sm text-[#333333] mt-1">{member.role}</p>
        {member.specialty && (
          <p className="text-xs text-[#333333] mt-2 line-clamp-2">{member.specialty}</p>
        )}
      </div>
    </Link>
  );
}

function MemberGrid({ members }: { members: TeamMember[] }) {
  return (
    <div className="flex flex-wrap justify-center gap-6 md:gap-8">
      {members.map((member) => (
        <TeamMemberCard key={member.id} member={member} />
      ))}
    </div>
  );
}

export default function TeamPage() {
  const members = useTeamMembers();
  const featured = members.filter((m) => m.featured);
  const departmentsWithMembers = DEPARTMENTS.map((dept) => ({
    dept,
    members: members.filter((m) => m.department === dept),
  })).filter((group) => group.members.length > 0);

  const showGrouped = members.length > 6;

  return (
    <>
      <Navigation />

      {/* Hero */}
      <section className="relative min-h-[45vh] md:min-h-[50vh] bg-[#050505] flex flex-col justify-end overflow-hidden">
        <img
          src="/images/ent_specialists_clinic_new.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/50 to-[#050505]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/25 to-[#050505]/35" />

        <div className="relative z-10 w-full section-container pt-28 pb-10 md:pb-12 text-left">
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-white/60">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#F5C400]">Team</span>
          </nav>

          <div className="max-w-3xl">
            <div className="section-label text-white/80 mb-4">
              <span className="dot-indicator" />
              The People Behind Lehulum
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight">
              Our Team
            </h1>
            <p className="mt-4 text-base md:text-lg text-white/75 max-w-2xl leading-relaxed">
              Clinicians, coordinators, and storytellers working together to bring specialist ENT care
              to communities across Africa.
            </p>
          </div>
        </div>

        {members.length > 0 && (
          <div className="relative z-10 border-t border-white/10 bg-[#050505]/70 backdrop-blur-md">
            <div className="section-container py-5 md:py-6">
              <div className="flex flex-wrap gap-8 text-left">
                <div>
                  <div className="text-2xl font-bold text-[#F5C400]">{members.length}</div>
                  <div className="text-xs text-white/50 uppercase tracking-wide mt-1">Team members</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{departmentsWithMembers.length}</div>
                  <div className="text-xs text-white/50 uppercase tracking-wide mt-1">Departments</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{featured.length}</div>
                  <div className="text-xs text-white/50 uppercase tracking-wide mt-1">Featured</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <PageContainer className="relative z-0">
        {members.length === 0 ? (
          <div className="text-center py-16 text-[#333333]">
            <p className="text-lg">Team profiles will appear here soon.</p>
          </div>
        ) : showGrouped ? (
          departmentsWithMembers.map(({ dept, members: deptMembers }) => (
            <section key={dept} className="mb-16 md:mb-20 last:mb-0">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="text-h3">{dept}</h2>
                <p className="text-body mt-2 text-sm">
                  {deptMembers.length} {deptMembers.length === 1 ? 'member' : 'members'}
                </p>
              </div>
              <MemberGrid members={deptMembers} />
            </section>
          ))
        ) : (
          <>
            {featured.length > 0 && featured.length < members.length && (
              <section className="mb-16 md:mb-20">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <div className="section-label justify-center mb-3">
                    <span className="dot-indicator" />
                    Leadership
                  </div>
                  <h2 className="text-h2">Featured profiles</h2>
                </div>
                <MemberGrid members={featured} />
              </section>
            )}

            <section>
              <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
                <div className="section-label justify-center mb-3">
                  <span className="dot-indicator" />
                  Our People
                </div>
                <h2 className="text-h2">Meet the team</h2>
                <p className="text-body mt-3">
                  Every outreach mission is powered by specialists and coordinators committed to
                  dignified, community-rooted care.
                </p>
              </div>
              <MemberGrid members={members} />
            </section>
          </>
        )}

        <div className="mt-16 md:mt-20 text-center">
          <p className="text-body mb-6 max-w-lg mx-auto">
            Want to join our mission or partner with our clinical network?
          </p>
          <Link to="/contact" className="btn-primary inline-flex">
            Get in touch
            <ArrowRight className="arrow-icon" size={18} />
          </Link>
        </div>
      </PageContainer>

      <Footer />
    </>
  );
}
