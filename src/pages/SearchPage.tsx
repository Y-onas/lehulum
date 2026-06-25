import { useState } from 'react';
import { Link } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import { useCMS } from '@/contexts/CMSContext';

export default function SearchPage() {
  const { store } = useCMS();
  const [query, setQuery] = useState('');
  const results = query.length >= 2 ? store.search(query) : null;

  return (
    <>
      <Navigation />
      <PageHero title="Search" subtitle="Find stories, campaigns, videos, and more" />
      <PageContainer>
        <input
          type="search"
          autoFocus
          placeholder="Search articles, campaigns, videos, team..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full max-w-2xl px-6 py-4 rounded-2xl border border-black/10 text-lg focus:outline-none focus:border-[#F5C400] mb-12"
        />
        {results && (
          <div className="space-y-12">
            {results.articles.length > 0 && (
              <Section title="Stories" items={results.articles.map((a) => ({ label: a.title, href: `/stories/${a.slug}` }))} />
            )}
            {results.campaigns.length > 0 && (
              <Section title="Campaigns" items={results.campaigns.map((c) => ({ label: c.title, href: `/campaigns/${c.slug}` }))} />
            )}
            {results.works.length > 0 && (
              <Section title="Projects" items={results.works.map((w) => ({ label: w.title, href: `/our-work/${w.slug}` }))} />
            )}
            {results.videos.length > 0 && (
              <Section title="Videos" items={results.videos.map((v) => ({ label: v.title, href: '/videos' }))} />
            )}
            {results.team.length > 0 && (
              <Section title="Team" items={results.team.map((t) => ({ label: t.name, href: `/team/${t.slug}` }))} />
            )}
            {Object.values(results).every((arr) => arr.length === 0) && (
              <p className="text-[#333333]">No results for &quot;{query}&quot;</p>
            )}
          </div>
        )}
      </PageContainer>
      <Footer />
    </>
  );
}

function Section({ title, items }: { title: string; items: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="text-h3 mb-4">{title}</h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.href + item.label}>
            <Link to={item.href} className="text-lg hover:text-[#F5C400] transition-colors">{item.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
