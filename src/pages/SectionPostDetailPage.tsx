import { useParams, Link } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import Breadcrumb from '@/components/shared/Breadcrumb';
import ShareSidebar from '@/components/shared/ShareSidebar';
import ContentBlockRenderer from '@/components/shared/ContentBlockRenderer';
import SocialShareButtons from '@/components/shared/SocialShareButtons';
import { PageContainer } from '@/components/shared/PageHero';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { SECTIONS, useSectionPosts } from '@/contexts/CMSContext';
import type { SectionKey } from '@/lib/sectionConfig';

export default function SectionPostDetailPage({ section }: { section: SectionKey }) {
  const { slug } = useParams();
  const config = SECTIONS[section];
  const posts = useSectionPosts(section);
  const post = posts.find((item) => item.slug === slug);

  if (!post) {
    return (
      <>
        <Navigation />
        <PageContainer>
          <p>Article not found.</p>
          <Link to={config.publicPath} className="text-[#F5C400] mt-4 inline-block">
            Back to {config.label}
          </Link>
        </PageContainer>
        <Footer />
      </>
    );
  }

  const currentUrl = `${config.publicPath}/${post.slug}`;

  return (
    <>
      <Navigation />
      <div className="relative bg-[#e8e8e8] min-h-[40vh] md:min-h-[50vh]">
        <OptimizedImage src={post.heroImage} alt={post.title} width={1600} priority className="w-full h-[40vh] md:h-[50vh] object-cover" />
      </div>

      <PageContainer>
        <div className="grid lg:grid-cols-[120px_1fr_280px] gap-8 lg:gap-12">
          <ShareSidebar title={post.title} />

          <article>
            <Breadcrumb
              items={[
                { label: config.label, href: config.publicPath },
                { label: post.title },
              ]}
            />
            <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-6 max-w-[720px]">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#333333] mb-10 pb-8 border-b border-black/10">
              <span className="font-semibold text-[#F5C400]">{config.label}</span>
              <span>
                {new Date(post.publishedDate || post.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
              <span>
                {post.authorName}, {post.authorRole}
              </span>
              {post.locationName && <span>{post.locationName}</span>}
              <span>{post.readTimeMinutes || 5} min read</span>
              <div className="ml-auto">
                <SocialShareButtons url={currentUrl} title={post.title} description={post.excerpt || ''} />
              </div>
            </div>

            <p className="text-xl text-[#444] leading-relaxed mb-10 max-w-[720px] font-medium">{post.excerpt}</p>

            {section === 'telehealth' && (post.accessInfo || post.contactEmail) && (
              <div className="mb-10 p-6 bg-[#050505] text-white rounded-2xl max-w-[720px]">
                <h2 className="text-lg font-semibold text-[#F5C400] mb-3">Access & Contact</h2>
                {post.accessInfo && <p className="text-white/80 mb-3">{post.accessInfo}</p>}
                {post.contactEmail && (
                  <p className="text-white/80">
                    Contact:{' '}
                    <a href={`mailto:${post.contactEmail}`} className="text-[#F5C400] hover:underline">
                      {post.contactEmail}
                    </a>
                  </p>
                )}
              </div>
            )}

            {section === 'research' && (post.methodology || post.findingsSummary || post.publicationUrl) && (
              <div className="mb-10 p-6 border border-black/10 rounded-2xl max-w-[720px] space-y-4">
                {post.methodology && (
                  <div>
                    <h2 className="text-lg font-semibold mb-2">Methodology</h2>
                    <p className="text-[#444]">{post.methodology}</p>
                  </div>
                )}
                {post.findingsSummary && (
                  <div>
                    <h2 className="text-lg font-semibold mb-2">Key Findings</h2>
                    <p className="text-[#444]">{post.findingsSummary}</p>
                  </div>
                )}
                {post.publicationUrl && (
                  <a
                    href={post.publicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-[#F5C400] font-medium hover:underline"
                  >
                    View publication
                  </a>
                )}
              </div>
            )}

            <ContentBlockRenderer blocks={post.contentBlocks} />
          </article>

          <aside className="hidden lg:block" />
        </div>
      </PageContainer>
      <Footer />
    </>
  );
}
