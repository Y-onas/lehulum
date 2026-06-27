import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCMS } from '@/contexts/CMSContext';
import ArticleCard from '@/components/shared/ArticleCard';
import MobileSnapRail from '@/components/shared/MobileSnapRail';

gsap.registerPlugin(ScrollTrigger);

function formatStoryDate(date: string | Date | null | undefined) {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function Blogs() {
  const { data } = useCMS();

  const publishedArticles = data.articles.filter((a) => a.published);

  const highlight =
    (data.homepage.featuredStoryHighlightId
      ? data.articles.find((a) => a.id === data.homepage.featuredStoryHighlightId)
      : null) || publishedArticles[0] || null;

  const configuredStories = data.homepage.featuredStoryIds
    .map((id) => data.articles.find((a) => a.id === id))
    .filter(Boolean) as typeof data.articles;

  const stories =
    configuredStories.length > 0
      ? configuredStories
      : publishedArticles.filter((a) => a.id !== highlight?.id).slice(0, 3);

  const gridStories = stories.filter((s) => s.id !== highlight?.id);

  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.blogs-header', { y: 30, opacity: 0, duration: 0.6, scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } });
      const cards = cardsRef.current?.querySelectorAll('.blog-card');
      if (cards) gsap.from(cards, { y: 50, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'power2.out', scrollTrigger: { trigger: cardsRef.current, start: 'top 75%' } });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  if (stories.length === 0 && !highlight) return null;

  return (
    <section id="blogs" ref={sectionRef} className="py-24 md:py-32 bg-white">
      <div className="section-container">
        <div className="blogs-header flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <div className="section-label"><span className="dot-indicator"></span>Stories & Reports</div>
            <h2 className="text-h2">News. Stories. Voices</h2>
          </div>
          <p className="text-body max-w-sm">Field reports, patient stories, and editorial coverage from our ENT outreach missions.</p>
        </div>
        {highlight && (
          <div className="mb-12">
            <ArticleCard article={highlight} featured />
          </div>
        )}
        <MobileSnapRail
          items={gridStories}
          getKey={(blog) => blog.id}
          desktopRef={cardsRef}
          renderItem={(blog) => (
            <Link
              to={`/stories/${blog.slug}`}
              className="blog-card group block bg-white rounded-3xl border border-black/5 shadow-sm p-3 transition-shadow hover:shadow-lg h-full"
            >
              <div className="rounded-2xl overflow-hidden">
                <img
                  src={blog.cardImage || blog.heroImage}
                  alt={blog.heroImageAlt || blog.title}
                  className="w-full h-60 object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="px-3 pb-3 pt-5">
                <h3 className="text-lg font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-[#F5C400]">
                  {blog.title}
                </h3>
                <p className="mt-3 text-sm text-[#333333]">{formatStoryDate(blog.publishDate)}</p>
              </div>
            </Link>
          )}
          desktopClassName="hidden md:grid md:grid-cols-3 gap-6"
        />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-12 pt-8 border-t border-black/10">
          <p className="text-[#333333] text-sm max-w-sm mb-4 sm:mb-0">Discover stories from the field and the lives changed by specialist care.</p>
          <Link to="/stories" className="text-[#F5C400] font-medium flex items-center gap-2 hover:gap-3 transition-all">
            View All Stories <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
