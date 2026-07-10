import { Link, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import ResearchCard from '@/components/shared/ResearchCard';
import { useCMS } from '@/contexts/CMSContext';
import { researchForTeamMember } from '@/lib/research';

export default function TeamMemberResearchPage() {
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

  const publications = researchForTeamMember(data.researchPosts, member.id);

  return (
    <>
      <Navigation />
      <PageHero
        title="Published Research"
        subtitle={`All research publications by ${member.name}`}
        image={member.image || '/images/about-clinic.png'}
      />

      <PageContainer>
        <div className="mb-8">
          <Link
            to={`/team/${member.slug}`}
            className="inline-flex items-center gap-2 text-sm text-[#333333] hover:text-[#050505] transition-colors"
          >
            <ArrowLeft size={16} />
            Back to {member.name}
          </Link>
        </div>

        {publications.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {publications.map((post) => (
              <ResearchCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-[#F4F4F2] px-8 py-16 text-center">
            <h2 className="text-xl font-semibold text-[#050505] mb-2">No published research yet</h2>
            <p className="text-[#333333]">
              Research publications linked to {member.name} will appear here.
            </p>
          </div>
        )}
      </PageContainer>

      <Footer />
    </>
  );
}
