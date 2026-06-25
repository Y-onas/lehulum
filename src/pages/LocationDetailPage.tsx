import { useParams } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import ArticleCard from '@/components/shared/ArticleCard';
import CampaignProgressCard from '@/components/shared/CampaignProgressCard';
import { useCMS } from '@/contexts/CMSContext';
import { FileText, MapPin, Video, Users } from 'lucide-react';

export default function LocationDetailPage() {
  const { slug } = useParams();
  const { data } = useCMS();
  
  const location = data.locations.find((l) => l.slug === slug);

  if (!location) {
    return (
      <>
        <Navigation />
        <PageContainer>
          <p>Location not found.</p>
        </PageContainer>
        <Footer />
      </>
    );
  }

  // Find related content
  const relatedArticles = data.articles.filter((a) => 
    a.published && a.locationId === location.id
  );
  
  const relatedCampaigns = data.campaigns.filter((c) => 
    c.published && c.locationId === location.id
  );
  
  const relatedWorks = data.works.filter((w) => 
    w.published && w.locationId === location.id
  );
  
  const relatedVideos = data.videos.filter((v) => 
    v.published && v.locationId === location.id
  );

  return (
    <>
      <Navigation />
      <PageHero 
        title={location.name} 
        subtitle={`${location.region || 'Pan Africa'} • Our work in this region`}
        image="/images/hero-about.jpg"
      />
      
      <PageContainer>
        {/* Location Info */}
        {location.description && (
          <div className="mb-12 max-w-3xl mx-auto text-center">
            <p className="text-lg text-gray-700">{location.description}</p>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          <div className="text-center">
            <FileText className="h-8 w-8 mx-auto mb-2 text-[#F5C400]" />
            <div className="text-3xl font-bold">{relatedArticles.length}</div>
            <div className="text-sm text-gray-600">Articles</div>
          </div>
          <div className="text-center">
            <MapPin className="h-8 w-8 mx-auto mb-2 text-[#F5C400]" />
            <div className="text-3xl font-bold">{relatedCampaigns.length}</div>
            <div className="text-sm text-gray-600">Campaigns</div>
          </div>
          <div className="text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-[#F5C400]" />
            <div className="text-3xl font-bold">{relatedWorks.length}</div>
            <div className="text-sm text-gray-600">Mission Works</div>
          </div>
          <div className="text-center">
            <Video className="h-8 w-8 mx-auto mb-2 text-[#F5C400]" />
            <div className="text-3xl font-bold">{relatedVideos.length}</div>
            <div className="text-sm text-gray-600">Videos</div>
          </div>
        </div>

        {/* Related Campaigns */}
        {relatedCampaigns.length > 0 && (
          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-8">Active Campaigns</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {relatedCampaigns.slice(0, 3).map((campaign) => (
                <CampaignProgressCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          </section>
        )}

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-8">Stories from {location.name}</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {relatedArticles.slice(0, 6).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        )}

        {/* No content message */}
        {relatedArticles.length === 0 && relatedCampaigns.length === 0 && relatedWorks.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-600">No content available for this location yet.</p>
          </div>
        )}
      </PageContainer>
      
      <Footer />
    </>
  );
}
