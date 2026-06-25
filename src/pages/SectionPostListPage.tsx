import { useState } from 'react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import ArticleCard from '@/components/shared/ArticleCard';
import VideoCard from '@/components/shared/VideoCard';
import SearchBar from '@/components/shared/SearchBar';
import { Button } from '@/components/ui/button';
import { SECTIONS, useSectionPosts, useVideos } from '@/contexts/CMSContext';
import { getSectionVideos } from '@/lib/sectionConfig';
import { sectionPostToArticle } from '@/lib/sectionPostMapper';
import type { SectionKey } from '@/lib/sectionConfig';

export default function SectionPostListPage({ section }: { section: SectionKey }) {
  const config = SECTIONS[section];
  const posts = useSectionPosts(section);
  const allVideos = useVideos();
  const videos = getSectionVideos(section, allVideos);
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = posts.filter((post) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      post.title.toLowerCase().includes(query) ||
      post.excerpt?.toLowerCase().includes(query)
    );
  });

  const featured = posts.find((post) => post.featured);

  return (
    <>
      <Navigation />
      <PageHero title={config.title} subtitle={config.subtitle} image={config.heroImage} />
      <PageContainer>
        {featured && !searchQuery && (
          <div className="mb-16">
            <ArticleCard
              article={sectionPostToArticle(featured, config.label, config.publicPath)}
              featured
              basePath={config.publicPath}
            />
          </div>
        )}

        <div className="mb-8">
          <SearchBar
            onSearch={setSearchQuery}
            placeholder={`Search ${config.label.toLowerCase()} articles...`}
            className="max-w-2xl"
          />
        </div>

        {filtered.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-8">
            {filtered
              .filter((post) => post.id !== featured?.id || searchQuery)
              .map((post) => (
                <ArticleCard
                  key={post.id}
                  article={sectionPostToArticle(post, config.label, config.publicPath)}
                  basePath={config.publicPath}
                />
              ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-[#333333] mb-4">
              No {config.label.toLowerCase()} articles yet. Content can be added from the admin dashboard.
            </p>
            {searchQuery && (
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            )}
          </div>
        )}

        {videos.length > 0 && (
          <div className="mt-20 pt-12 border-t border-black/10">
            <h2 className="text-h3 mb-2">Related Videos</h2>
            <p className="text-[#333333] mb-8 max-w-2xl">
              Watch videos linked to our {config.label.toLowerCase()} work.
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          </div>
        )}
      </PageContainer>
      <Footer />
    </>
  );
}
