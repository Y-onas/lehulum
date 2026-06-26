import { useState } from 'react';
import { Link } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { useWorks } from '@/contexts/CMSContext';
import { ArrowRight } from 'lucide-react';

export default function OurWorkPage() {
  const works = useWorks();
  const [filter, setFilter] = useState('all');
  const types = ['all', ...new Set(works.map((w) => w.projectType))];
  const filtered = filter === 'all' ? works : works.filter((w) => w.projectType === filter);

  return (
    <>
      <Navigation />
      <PageHero title="Our Work" subtitle="Past outreach projects across Africa" image="/images/project-cover.jpg" />
      <PageContainer>
        <div className="flex flex-wrap gap-2 mb-10">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === t ? 'bg-[#F5C400] text-[#050505]' : 'bg-[#F4F4F2] text-[#333333] hover:bg-[#F5C400]/10'
              }`}
            >
              {t === 'all' ? 'All Projects' : t}
            </button>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {filtered.map((work) => (
            <Link key={work.id} to={`/our-work/${work.slug}`} className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-black/5">
              <div className="h-48 overflow-hidden">
                <OptimizedImage src={work.heroImage} alt={work.title} width={800} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-6">
                <span className="text-xs font-semibold text-[#F5C400] uppercase">{work.projectType}</span>
                <h3 className="text-xl font-bold mt-2 mb-2 group-hover:text-[#F5C400] transition-colors">{work.title}</h3>
                <p className="text-[#333333] text-sm mb-4">{work.town}, {work.region}</p>
                <p className="text-sm line-clamp-2">{work.summary}</p>
                <span className="inline-flex items-center gap-1 text-[#F5C400] text-sm font-medium mt-4">
                  View project <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </PageContainer>
      <Footer />
    </>
  );
}
