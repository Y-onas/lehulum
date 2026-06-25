import { Link, useParams } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import ArticleCard from '@/components/shared/ArticleCard';
import { useTopics, useCMS } from '@/contexts/CMSContext';

export default function TopicsPage() {
  const { slug } = useParams();
  const topics = useTopics();
  const { data } = useCMS();

  if (slug) {
    const topic = topics.find((t) => t.slug === slug);
    if (!topic) return null;
    const articles = data.articles.filter((a) => a.published && a.topicIds.includes(topic.id));
    return (
      <>
        <Navigation />
        <PageHero title={topic.name} subtitle={topic.description} />
        <PageContainer>
          <div className="grid md:grid-cols-3 gap-8">
            {articles.map((a) => <ArticleCard key={a.id} article={a} />)}
          </div>
        </PageContainer>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navigation />
      <PageHero title="Topics" subtitle="Explore content by subject" />
      <PageContainer>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topics.map((t) => (
            <Link
              key={t.id}
              to={`/topics/${t.slug}`}
              className="p-6 rounded-2xl bg-[#F4F4F2] hover:bg-[#F5C400]/10 transition-colors border-l-4"
              style={{ borderColor: t.color }}
            >
              <h3 className="font-bold text-lg">{t.name}</h3>
              <p className="text-sm text-[#333333] mt-2">{t.description}</p>
            </Link>
          ))}
        </div>
      </PageContainer>
      <Footer />
    </>
  );
}
