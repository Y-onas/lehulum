import { useState } from 'react';
import { Link } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import { PageContainer } from '@/components/shared/PageHero';
import CampaignProgressCard from '@/components/shared/CampaignProgressCard';
import { useCampaigns } from '@/contexts/CMSContext';

export default function CampaignsPage() {
  const campaigns = useCampaigns();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');
  const filtered = campaigns.filter((c) => {
    if (filter === 'active') return c.active && !c.completed;
    if (filter === 'completed') return c.completed;
    return true;
  });

  const activeCount = campaigns.filter((c) => c.active && !c.completed).length;
  const completedCount = campaigns.filter((c) => c.completed).length;

  return (
    <>
      <Navigation />

      {/* Hero */}
      <section className="relative min-h-[45vh] md:min-h-[50vh] bg-[#050505] flex flex-col justify-end overflow-hidden">
        <img
          src="/images/helping%20old%20people.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/50 to-[#050505]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/25 to-[#050505]/35" />

        <div className="relative z-10 w-full section-container pt-28 pb-10 md:pb-12 text-left">
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-white/60">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#F5C400]">Campaigns</span>
          </nav>

          <div className="max-w-3xl">
            <div className="section-label text-white/80 mb-4">
              <span className="dot-indicator"></span>
              Support Our Mission
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight">
              Campaigns
            </h1>
            <p className="mt-4 text-base md:text-lg text-white/75 max-w-xl leading-relaxed">
              Support active outreach across African communities and explore completed missions.
            </p>
          </div>
        </div>

        {(activeCount > 0 || completedCount > 0) && (
          <div className="relative z-10 border-t border-white/10 bg-[#050505]/70 backdrop-blur-md">
            <div className="section-container py-5 md:py-6">
              <div className="flex flex-wrap gap-8 text-left">
                <div>
                  <div className="text-2xl font-bold text-[#F5C400]">{activeCount}</div>
                  <div className="text-xs text-white/50 uppercase tracking-wide mt-1">Active</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{completedCount}</div>
                  <div className="text-xs text-white/50 uppercase tracking-wide mt-1">Completed</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{campaigns.length}</div>
                  <div className="text-xs text-white/50 uppercase tracking-wide mt-1">Total</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <PageContainer>
        <div className="flex gap-2 mb-10">
          {(['all', 'active', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${
                filter === f ? 'bg-[#F5C400] text-[#050505]' : 'bg-[#F4F4F2] text-[#333333]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {filtered.map((c) => (
            <CampaignProgressCard key={c.id} campaign={c} />
          ))}
        </div>
      </PageContainer>
      <Footer />
    </>
  );
}
