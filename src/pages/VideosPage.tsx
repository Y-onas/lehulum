import { useMemo, useState } from 'react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import VideoCard from '@/components/shared/VideoCard';
import SearchBar from '@/components/shared/SearchBar';
import { useVideos, useLocations } from '@/contexts/CMSContext';
import { Button } from '@/components/ui/button';
import { Grid, List } from 'lucide-react';
import {
  VIDEO_GROUP_TABS,
  VIDEO_GROUPS,
  filterVideosByGroup,
  getVideoGroupLabel,
  groupVideosByCategory,
  type VideoGroupFilter,
} from '@/lib/videoCategories';

export default function VideosPage() {
  const videos = useVideos();
  const locations = useLocations();
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<VideoGroupFilter>('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const searchFiltered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return videos;

    return videos.filter((video) => {
      const matchTitle = video.title.toLowerCase().includes(query);
      const matchDesc = video.description?.toLowerCase().includes(query);
      return matchTitle || matchDesc;
    });
  }, [videos, searchQuery]);

  const locationFiltered = useMemo(() => {
    if (!locationFilter) return searchFiltered;
    return searchFiltered.filter((video) => video.locationId === locationFilter);
  }, [searchFiltered, locationFilter]);

  const filtered = useMemo(
    () => filterVideosByGroup(locationFiltered, groupFilter),
    [locationFiltered, groupFilter],
  );

  const grouped = useMemo(() => groupVideosByCategory(locationFiltered), [locationFiltered]);

  const featured = useMemo(
    () => locationFiltered.filter((video) => video.featured),
    [locationFiltered],
  );

  const clearFilters = () => {
    setSearchQuery('');
    setGroupFilter('all');
    setLocationFilter('');
  };

  const hasActiveFilters = Boolean(groupFilter !== 'all' || locationFilter || searchQuery);

  const renderVideoGrid = (items: typeof filtered) => (
    <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-8' : 'space-y-6'}>
      {items.map((video) => (
        <VideoCard key={video.id} video={video} layout={viewMode === 'list' ? 'list' : 'grid'} />
      ))}
    </div>
  );

  return (
    <>
      <Navigation />
      <PageHero title="Videos" subtitle="Field documentation from our outreach missions" image="/images/cinematic-bg.jpg" />
      <PageContainer>
        {featured.length > 0 && !hasActiveFilters && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Featured Videos</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        )}

        <div className="mb-8">
          <SearchBar
            onSearch={setSearchQuery}
            placeholder="Search videos by title or keyword..."
            className="max-w-2xl"
          />
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {VIDEO_GROUP_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setGroupFilter(tab.value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                groupFilter === tab.value
                  ? 'bg-[#050505] text-white'
                  : 'border border-black/10 bg-white text-[#333333] hover:border-[#F5C400] hover:text-[#050505]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-8">
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-4 py-2 rounded-full border border-black/10 text-sm"
          >
            <option value="">All Locations</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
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

        {filtered.length > 0 ? (
          groupFilter === 'all' && !searchQuery ? (
            <div className="space-y-12">
              {VIDEO_GROUPS.map((group) => {
                const items = grouped[group];
                if (items.length === 0) return null;

                return (
                  <section key={group}>
                    <div className="mb-6 flex items-end justify-between gap-4">
                      <div>
                        <div className="section-label mb-2">
                          <span className="dot-indicator" />
                          {getVideoGroupLabel(group)}
                        </div>
                        <h2 className="text-2xl font-bold text-[#050505]">{getVideoGroupLabel(group)} Videos</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setGroupFilter(group)}
                        className="text-sm font-medium text-[#333333] hover:text-[#F5C400] transition-colors"
                      >
                        View all
                      </button>
                    </div>
                    {renderVideoGrid(items)}
                  </section>
                );
              })}
            </div>
          ) : (
            renderVideoGrid(filtered)
          )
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
