import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import ResearchCard from '@/components/shared/ResearchCard';
import { useResearchPosts } from '@/contexts/CMSContext';
import { sortResearchPosts } from '@/lib/research';
import { SECTIONS } from '@/lib/sectionConfig';

export default function ResearchPage() {
  const config = SECTIONS.research;
  const posts = useResearchPosts();
  const [searchQuery, setSearchQuery] = useState('');

  const sorted = useMemo(() => sortResearchPosts(posts), [posts]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return sorted;
    const q = searchQuery.toLowerCase();
    return sorted.filter((post) => {
      const authors = post.teamMembers?.map((member) => member.name).join(' ') || post.authorName || '';
      return (
        post.title.toLowerCase().includes(q) ||
        authors.toLowerCase().includes(q) ||
        (post.publicationSource || '').toLowerCase().includes(q)
      );
    });
  }, [sorted, searchQuery]);

  return (
    <>
      <Navigation />
      <PageHero
        title={config.title}
        subtitle="Peer-reviewed publications and collaborative research from our ENT specialists and partners."
        image={config.heroImage}
      />

      <PageContainer>
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="section-label mb-3">
              <span className="dot-indicator" />
              Publications
            </div>
            <p className="text-[#333333] text-base md:text-lg leading-relaxed">
              Explore published research authored by our team. Each entry links to the external publication —
              full papers are hosted on the original source.
            </p>
          </div>

          <div className="relative w-full md:max-w-sm">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#333333]/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search research..."
              className="w-full rounded-full border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-[#F5C400]"
            />
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="flex flex-col gap-4 max-w-2xl">
            {filtered.map((post) => (
              <ResearchCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-[#F4F4F2] px-8 py-16 text-center">
            <BookOpen size={40} className="mx-auto mb-4 text-[#333333]/30" />
            <h2 className="text-xl font-semibold text-[#050505] mb-2">No research publications yet</h2>
            <p className="text-[#333333] max-w-md mx-auto">
              {searchQuery
                ? 'No publications match your search. Try a different keyword.'
                : 'Published research will appear here once added in the admin dashboard.'}
            </p>
          </div>
        )}
      </PageContainer>

      <Footer />
    </>
  );
}
