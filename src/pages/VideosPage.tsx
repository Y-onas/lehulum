import { useState } from 'react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import VideoCard from '@/components/shared/VideoCard';
import SearchBar from '@/components/shared/SearchBar';
import { useVideos, useLocations } from '@/contexts/CMSContext';
import { Button } from '@/components/ui/button';
import { Grid, List } from 'lucide-react';

export default function VideosPage() {
  const videos = useVideos();
  const locations = useLocations();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Get unique categories from videos
  const categories = Array.from(new Set(videos.map((v) => v.category).filter(Boolean)));
  const featured = videos.filter((v) => v.featured);

  const filtered = videos.filter((v) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchTitle = v.title.toLowerCase().includes(query);
      const matchDesc = v.description?.toLowerCase().includes(query);
      if (!matchTitle && !matchDesc) return false;
    }
    if (categoryFilter && v.category !== categoryFilter) return false;
    if (locationFilter && v.locationId !== locationFilter) return false;
    return true;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('');
    setLocationFilter('');
  };

  return (
    <>
      <Navigation />
      <PageHero title="Videos" subtitle="Field documentation from our outreach missions" image="/images/cinematic-bg.jpg" />
      <PageContainer>
        {/* Featured Videos */}
        {featured.length > 0 && !searchQuery && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Featured Videos</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-8">
          <SearchBar
            onSearch={setSearchQuery}
            placeholder="Search videos by title or keyword..."
            className="max-w-2xl"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-8">
          {categories.length > 0 && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 rounded-full border border-black/10 text-sm"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-4 py-2 rounded-full border border-black/10 text-sm"
          >
            <option value="">All Locations</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          {(categoryFilter || locationFilter || searchQuery) && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}

          <div className="ml-auto flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          <span className="text-sm text-gray-600">
            {filtered.length} {filtered.length === 1 ? 'video' : 'videos'}
          </span>
        </div>

        {/* Results */}
        {filtered.length > 0 ? (
          <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-8' : 'space-y-6'}>
            {filtered.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-600 mb-4">No videos found matching your criteria.</p>
            <Button onClick={clearFilters}>Clear Filters</Button>
          </div>
        )}
      </PageContainer>
      <Footer />
    </>
  );
}
