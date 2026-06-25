import { useParams } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import ArticleCard from '@/components/shared/ArticleCard';
import CampaignProgressCard from '@/components/shared/CampaignProgressCard';
import { useCMS } from '@/contexts/CMSContext';
import { FileText, MapPin, Video } from 'lucide-react';

export default function TopicDetailPage() {
  const { slug } = useParams();
  const { data } = useCMS();
  
  const topic = data.topics.find((t) => t.slug === slug);

  if (!topic) {
    return (
      <>
        <Navigation />
        <PageContainer>
          <p>Topic not found.</p>
        </PageContainer>
        <Footer />
      </>
    );
  }

  // Find related content
  const relatedArticles = data.articles.filter((a) => 
    a.published && a.topicIds?.includes(topic.id)
  );
  
  const relatedCampaigns = data.campaigns.filter((c) => 
    c.published && c.topicIds?.includes(topic.id)
  );
  
  const relatedWorks = data.works.filter((w) => 
    w.published && w.topicIds?.includes(topic.id)
  );
  
  const relatedVideos = data.videos.filter((v) => 
    v.published && v.topicId === topic.id
  );

  return (
    <>
      <Navigation />
      <PageHero 
        title={topic.name} 
        subtitle={topic.description || `Explore our work on ${topic.name}`}
        image="/images/hero-about.jpg"
      />
      
      <PageContainer>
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
            <FileText className="h-8 w-8 mx-auto mb-2 text-[#F5C400]" />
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
            <h2 className="text-3xl font-bold mb-8">Related Campaigns</h2>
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
            <h2 className="text-3xl font-bold mb-8">Related Stories</h2>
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
            <p className="text-gray-600">No content available for this topic yet.</p>
          </div>
        )}
      </PageContainer>
      
      <Footer />
    </>
  );
}
