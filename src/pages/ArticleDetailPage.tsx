import { useParams, Link } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import Breadcrumb from '@/components/shared/Breadcrumb';
import ShareSidebar from '@/components/shared/ShareSidebar';
import ContentBlockRenderer from '@/components/shared/ContentBlockRenderer';
import SocialShareButtons from '@/components/shared/SocialShareButtons';
import RelatedArticles from '@/components/shared/RelatedArticles';
import ArticleSelectedTopics from '@/components/shared/ArticleSelectedTopics';
import { PageContainer } from '@/components/shared/PageHero';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { useArticles, useCampaigns } from '@/contexts/CMSContext';

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const articles = useArticles();
  const campaigns = useCampaigns();

  const article = articles.find((a) => a.slug === slug && a.published);
  const listPath = '/stories';
  const listLabel = 'Stories';

  if (!article) {
    return (
      <>
        <Navigation />
        <PageContainer>
          <p>Article not found.</p>
          <Link to={listPath} className="text-[#F5C400] mt-4 inline-block">
            Back to {listLabel}
          </Link>
        </PageContainer>
        <Footer />
      </>
    );
  }

  const topics = article.topicIds || [];
  const currentUrl = `${listPath}/${article.slug}`;

  return (
    <>
      <Navigation />
      <div className="relative bg-[#e8e8e8] min-h-[40vh] md:min-h-[50vh]">
        <OptimizedImage src={article.heroImage} alt={article.heroImageAlt} width={1600} priority className="w-full h-[40vh] md:h-[50vh] object-cover" />
      </div>

      <PageContainer>
        <div className="grid lg:grid-cols-[120px_1fr_240px] gap-8 lg:gap-12">
          <ShareSidebar title={article.title} url={currentUrl} />

          <div className="min-w-0">
            <article>
              <Breadcrumb
                items={[
                  { label: listLabel, href: listPath },
                  { label: article.category, href: listPath },
                  { label: article.title },
                ]}
              />
              <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-6 max-w-[720px]">{article.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-[#333333] mb-6 pb-8 border-b border-black/10">
                <span className="font-semibold text-[#F5C400]">{article.category}</span>
                <span>
                  {new Date(article.publishDate || article.publishedAt || article.createdAt).toLocaleDateString(
                    'en-US',
                    { year: 'numeric', month: 'long', day: 'numeric' }
                  )}
                </span>
                <span>
                  {article.author || 'Staff Writer'}, {article.authorRole || 'Editorial Team'}
                </span>
                {(article.region || article.country) && (
                  <span>{[article.region, article.country].filter(Boolean).join(', ')}</span>
                )}
                <span>{article.readingTime || 5} min read</span>
                <div className="ml-auto">
                  <SocialShareButtons
                    url={currentUrl}
                    title={article.title}
                    description={article.excerpt || ''}
                  />
                </div>
              </div>

              <div className="lg:hidden">
                <ArticleSelectedTopics article={article} variant="inline" />
              </div>

              <p className="text-xl text-[#444] leading-relaxed mb-10 max-w-[720px] font-medium">{article.excerpt}</p>

              <ContentBlockRenderer blocks={article.contentBlocks} campaigns={campaigns} />
            </article>

            <RelatedArticles
              currentArticleId={article.id}
              topicIds={topics}
              locationIds={article.locationId ? [article.locationId] : []}
              articles={articles}
              listPath={listPath}
              listLabel={listLabel}
            />
          </div>

          <div className="hidden lg:block">
            <ArticleSelectedTopics article={article} variant="sidebar" />
          </div>
        </div>
      </PageContainer>
      <Footer />
    </>
  );
}
