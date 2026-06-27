import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import { PageContainer } from '@/components/shared/PageHero';
import { useTeamDepartments, useTeamMembers } from '@/contexts/CMSContext';
import type { TeamMember } from '@/types/content';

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
        {member.department && (
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5C400]/10 text-[#F5C400] text-[11px] font-semibold uppercase tracking-wide mb-3">
            {member.department}
          </span>
        )}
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
  const departments = useTeamDepartments();
  const featured = members.filter((m) => m.featured);

  const departmentsWithMembers = departments
    .map((dept) => ({
      dept,
      members: members.filter((m) => m.departmentId === dept.id || m.department === dept.name),
    }))
    .filter((group) => group.members.length > 0);

  const groupedMemberIds = new Set(
    departmentsWithMembers.flatMap((group) => group.members.map((member) => member.id)),
  );
  const ungroupedMembers = members.filter((member) => !groupedMemberIds.has(member.id));

  const showGrouped = departmentsWithMembers.length > 0 && members.length > 6;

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
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-[#050505]/30" />
        <PageContainer className="relative z-10 pb-12 md:pb-16 pt-28">
          <div className="section-label text-white">
            <span className="dot-indicator" />
            Our Team
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mt-4 max-w-2xl">
            Specialists, nurses, and coordinators behind every outreach mission
          </h1>
          <p className="text-white/70 mt-4 max-w-xl text-lg">
            Meet the clinicians and field teams bringing specialist ENT care to communities across Africa.
          </p>
        </PageContainer>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <PageContainer>
          {featured.length > 0 && (
            <div className="mb-16 md:mb-20">
              <div className="text-center mb-10">
                <div className="section-label justify-center">
                  <span className="dot-indicator" />
                  Leadership
                </div>
                <h2 className="text-h2 mt-3">Featured team members</h2>
              </div>
              <MemberGrid members={featured} />
            </div>
          )}

          {showGrouped ? (
            departmentsWithMembers.map(({ dept, members: deptMembers }) => (
              <div key={dept.id} className="mb-16 md:mb-20 last:mb-0">
                <div className="text-center mb-10">
                  <h2 className="text-h2">{dept.name}</h2>
                  {dept.description && (
                    <p className="text-body max-w-lg mx-auto mt-3">{dept.description}</p>
                  )}
                </div>
                <MemberGrid members={deptMembers} />
              </div>
            ))
          ) : (
            <div>
              <div className="text-center mb-10">
                <h2 className="text-h2">Meet the team</h2>
              </div>
              <MemberGrid members={members} />
            </div>
          )}

          {ungroupedMembers.length > 0 && showGrouped && (
            <div className="mt-16 md:mt-20">
              <div className="text-center mb-10">
                <h2 className="text-h2">Other team members</h2>
              </div>
              <MemberGrid members={ungroupedMembers} />
            </div>
          )}
        </PageContainer>
      </section>

      <Footer />
    </>
  );
}
