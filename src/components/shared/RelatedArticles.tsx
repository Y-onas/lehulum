import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight } from 'lucide-react';
import type { Article } from '@/types/content';

interface RelatedArticlesProps {
  currentArticleId: string;
  topicIds?: string[];
  locationIds?: string[];
  articles?: Article[];
  limit?: number;
  basePath?: string;
  listPath?: string;
  listLabel?: string;
}

interface RelatedStoryNavState {
  fromStoryId?: string;
}

function countSharedTopics(articleTopicIds: string[] | undefined, currentTopicIds: string[]): number {
  if (!articleTopicIds?.length || currentTopicIds.length === 0) return 0;
  const current = new Set(currentTopicIds);
  return articleTopicIds.filter((id) => current.has(id)).length;
}

function countUniqueTopicsBeyondOverlap(
  articleTopicIds: string[] | undefined,
  currentTopicIds: string[]
): number {
  if (!articleTopicIds?.length) return 0;
  const current = new Set(currentTopicIds);
  return articleTopicIds.filter((id) => !current.has(id)).length;
}

function articleDateValue(article: Article): number {
  const value = article.publishDate || article.publishedAt || article.createdAt;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function resolveReferrerStoryId(pool: Article[], listPath: string): string | null {
  if (typeof window === 'undefined' || !document.referrer) return null;

  try {
    const referrer = new URL(document.referrer);
    if (referrer.origin !== window.location.origin) return null;

    const escapedPath = listPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = referrer.pathname.match(new RegExp(`^${escapedPath}/([^/]+)/?$`));
    if (!match?.[1]) return null;

    return pool.find((article) => article.slug === decodeURIComponent(match[1]))?.id ?? null;
  } catch {
    return null;
  }
}

function scoreRelatedArticles(
  pool: Article[],
  currentArticleId: string,
  topicIds: string[],
  _locationIds: string[],
  limit: number,
  excludeArticleIds: string[] = []
) {
  const excluded = new Set([currentArticleId, ...excludeArticleIds]);
  const allArticles = pool.filter((article) => !excluded.has(article.id) && article.published);

  if (topicIds.length > 0) {
    return allArticles
      .map((article) => ({
        article,
        sharedTopics: countSharedTopics(article.topicIds, topicIds),
        uniqueTopics: countUniqueTopicsBeyondOverlap(article.topicIds, topicIds),
      }))
      .filter((item) => item.sharedTopics > 0)
      .sort((a, b) => {
        if (b.sharedTopics !== a.sharedTopics) {
          return b.sharedTopics - a.sharedTopics;
        }
        if (b.uniqueTopics !== a.uniqueTopics) {
          return b.uniqueTopics - a.uniqueTopics;
        }
        return articleDateValue(b.article) - articleDateValue(a.article);
      })
      .slice(0, limit)
      .map((item) => item.article);
  }

  return allArticles
    .sort((a, b) => articleDateValue(b) - articleDateValue(a))
    .slice(0, limit);
}

function formatDate(date: string | Date | null | undefined) {
  if (!date) return '';
  try {
    const d = new Date(date);
    return Number.isNaN(d.getTime())
      ? ''
      : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '';
  }
}

function RelatedStoryCard({
  article,
  basePath = '/stories',
  fromStoryId,
}: {
  article: Article;
  basePath?: string;
  fromStoryId: string;
}) {
  const cardImage = article.cardImage || article.heroImage;
  const href = `${basePath}/${article.slug}`;

  return (
    <Link
      to={href}
      state={{ fromStoryId } satisfies RelatedStoryNavState}
      className="group flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-black/[0.06] hover:border-[#F5C400]/40 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300"
    >
      <div className="aspect-[16/10] overflow-hidden bg-[#f0f0f0]">
        <img
          src={cardImage}
          alt={article.heroImageAlt || article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>
      <div className="flex flex-col flex-1 p-5 md:p-6">
        <span className="text-[#F5C400] text-[11px] font-semibold uppercase tracking-wider">
          {article.category}
        </span>
        <h3 className="text-lg font-bold leading-snug mt-2 mb-2 line-clamp-2 group-hover:text-[#050505] transition-colors">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="text-sm text-[#666] leading-relaxed line-clamp-2 flex-1">{article.excerpt}</p>
        )}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-black/[0.06]">
          <span className="text-xs text-[#999]">
            {formatDate(article.publishDate || article.publishedAt || article.createdAt)}
            {article.readingTime ? ` · ${article.readingTime} min read` : ''}
          </span>
          <span className="text-xs font-semibold text-[#F5C400] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            Read <ArrowRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  );
}

function RelatedSkeleton() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-2xl overflow-hidden border border-black/[0.06] animate-pulse">
          <div className="aspect-[16/10] bg-[#ececec]" />
          <div className="p-5 space-y-3">
            <div className="h-3 bg-[#ececec] rounded w-1/4" />
            <div className="h-5 bg-[#ececec] rounded w-full" />
            <div className="h-4 bg-[#ececec] rounded w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RelatedArticles({
  currentArticleId,
  topicIds = [],
  locationIds = [],
  articles: providedArticles,
  limit = 3,
  basePath = '/stories',
  listPath = '/stories',
  listLabel = 'Stories',
}: RelatedArticlesProps) {
  const location = useLocation();
  const [fetchedArticles, setFetchedArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(!providedArticles);

  const excludeFromNavigation = useMemo(() => {
    const navState = location.state as RelatedStoryNavState | null;
    const fromStoryId = navState?.fromStoryId;
    if (fromStoryId && fromStoryId !== currentArticleId) {
      return [fromStoryId];
    }

    if (providedArticles) {
      const referrerStoryId = resolveReferrerStoryId(providedArticles, listPath);
      if (referrerStoryId && referrerStoryId !== currentArticleId) {
        return [referrerStoryId];
      }
    }

    return [];
  }, [location.state, currentArticleId, providedArticles, listPath]);

  useEffect(() => {
    if (providedArticles) return;

    const fetchRelatedArticles = async () => {
      try {
        const { publicAPI } = await import('@/lib/api');
        const response = await publicAPI.getArticles({ status: 'published' });
        const pool = response.data as Article[];
        const referrerStoryId = resolveReferrerStoryId(pool, listPath);
        const excludeIds =
          excludeFromNavigation.length > 0
            ? excludeFromNavigation
            : referrerStoryId && referrerStoryId !== currentArticleId
              ? [referrerStoryId]
              : [];

        const related = scoreRelatedArticles(
          pool,
          currentArticleId,
          topicIds,
          locationIds,
          limit,
          excludeIds
        );
        setFetchedArticles(related);
      } catch (error) {
        console.error('Failed to fetch related articles:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRelatedArticles();
  }, [currentArticleId, topicIds, locationIds, providedArticles, limit, excludeFromNavigation, listPath]);

  const articles = useMemo(() => {
    if (providedArticles) {
      return scoreRelatedArticles(
        providedArticles,
        currentArticleId,
        topicIds,
        locationIds,
        limit,
        excludeFromNavigation
      );
    }
    return fetchedArticles;
  }, [
    providedArticles,
    fetchedArticles,
    currentArticleId,
    topicIds,
    locationIds,
    limit,
    excludeFromNavigation,
  ]);

  if (!loading && articles.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 md:mt-20 pt-12 md:pt-16 border-t border-black/10">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 md:mb-10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#F5C400]" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#666]">Keep Reading</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#050505]">You Might Also Like</h2>
        </div>
        <Link
          to={listPath}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#050505] hover:text-[#F5C400] transition-colors shrink-0"
        >
          View all {listLabel.toLowerCase()}
          <ArrowRight size={16} />
        </Link>
      </div>

      {loading ? (
        <RelatedSkeleton />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {articles.map((article) => (
            <RelatedStoryCard
              key={article.id}
              article={article}
              basePath={basePath}
              fromStoryId={currentArticleId}
            />
          ))}
        </div>
      )}
    </section>
  );
}
