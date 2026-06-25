import { Link } from 'react-router';
import { Tag } from 'lucide-react';
import { useTopics } from '@/contexts/CMSContext';
import type { Article } from '@/types/content';

export default function ArticleSelectedTopics({
  article,
  variant = 'sidebar',
}: {
  article: Article;
  variant?: 'sidebar' | 'inline';
}) {
  const allTopics = useTopics();
  const articleTopics = allTopics.filter((topic) => article.topicIds?.includes(topic.id));

  if (articleTopics.length === 0) {
    return null;
  }

  if (variant === 'inline') {
    return (
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#666] mb-3">Topics</p>
        <div className="flex flex-wrap gap-2">
          {articleTopics.map((topic) => (
            <Link
              key={topic.id}
              to={`/topics/${topic.slug}`}
              className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold text-[#050505] transition-colors hover:opacity-90"
              style={{
                backgroundColor: `${topic.color || '#F5C400'}22`,
                borderLeft: `3px solid ${topic.color || '#F5C400'}`,
              }}
            >
              {topic.name}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <aside className="sticky top-28 self-start w-full max-w-[240px]">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#333333] mb-4 flex items-center gap-2">
        <Tag size={14} className="text-[#F5C400]" />
        Topics
      </p>
      <div className="flex flex-col gap-2">
        {articleTopics.map((topic) => (
          <Link
            key={topic.id}
            to={`/topics/${topic.slug}`}
            className="group rounded-xl border border-black/[0.06] bg-white px-3 py-3 hover:border-[#F5C400]/40 hover:shadow-sm transition-all"
            style={{ borderLeftWidth: 3, borderLeftColor: topic.color || '#F5C400' }}
          >
            <span className="text-sm font-semibold text-[#050505] group-hover:text-[#F5C400] transition-colors leading-snug">
              {topic.name}
            </span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
