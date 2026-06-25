import { useState } from 'react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import ArticleCard from '@/components/shared/ArticleCard';
import SearchBar from '@/components/shared/SearchBar';
import { useArticles, useTopics, useLocations } from '@/contexts/CMSContext';
import { Button } from '@/components/ui/button';

export default function StoriesPage() {
  const articles = useArticles();
  const topics = useTopics();
  const locations = useLocations();
  const [topicFilter, setTopicFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'relevance'>('date');

  const filtered = articles.filter((a) => {
    if (topicFilter && !a.topicIds?.includes(topicFilter)) return false;
    if (locationFilter && a.locationId !== locationFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchTitle = a.title.toLowerCase().includes(query);
      const matchExcerpt = a.excerpt?.toLowerCase().includes(query);
      if (!matchTitle && !matchExcerpt) return false;
    }
    return true;
  });

  // Sort articles
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.publishedAt || b.createdAt).getTime() - 
             new Date(a.publishedAt || a.createdAt).getTime();
    }
    return 0; // relevance sorting could be enhanced
  });

  const featured = articles.find((a) => a.featured);
  
  const clearFilters = () => {
    setTopicFilter('');
    setLocationFilter('');
    setSearchQuery('');
  };

  return (
    <>
      <Navigation />
      <PageHero title="Stories & Reports" subtitle="Editorial coverage from the field" image="/images/Bridging the Gap A Wide Horizon of Patients Waiting for Ear Care.png" />
      <PageContainer>
        {featured && !searchQuery && (
          <div className="mb-16">
            <ArticleCard article={featured} featured />
          </div>
        )}
        
        {/* Search Bar */}
        <div className="mb-8">
          <SearchBar 
            onSearch={setSearchQuery} 
            placeholder="Search stories by title or keyword..."
            className="max-w-2xl"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="px-4 py-2 rounded-full border border-black/10 text-sm"
          >
            <option value="">All Topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-4 py-2 rounded-full border border-black/10 text-sm"
          >
            <option value="">All Locations</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'relevance')}
            className="px-4 py-2 rounded-full border border-black/10 text-sm"
          >
            <option value="date">Most Recent</option>
            <option value="relevance">Most Relevant</option>
          </select>
          
          {(topicFilter || locationFilter || searchQuery) && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
          
          <span className="text-sm text-gray-600 ml-auto">
            {sorted.length} {sorted.length === 1 ? 'story' : 'stories'}
          </span>
        </div>

        {/* Results */}
        {sorted.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-8">
            {sorted.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-600 mb-4">No stories found matching your criteria.</p>
            <Button onClick={clearFilters}>Clear Filters</Button>
          </div>
        )}
      </PageContainer>
      <Footer />
    </>
  );
}
