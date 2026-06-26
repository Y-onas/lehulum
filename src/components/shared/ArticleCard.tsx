import { Link } from 'react-router';
import OptimizedImage from '@/components/shared/OptimizedImage';
import type { Article } from '@/types/content';

export default function ArticleCard({
  article,
  featured = false,
  basePath = '/stories',
}: {
  article: Article;
  featured?: boolean;
  basePath?: string;
}) {
  const cardImage = article.cardImage || article.heroImage;
  const href = `${basePath}/${article.slug}`;

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return 'Invalid Date';
    try {
      const d = new Date(date);
      return isNaN(d.getTime()) ? 'Invalid Date' : d.toLocaleDateString();
    } catch {
      return 'Invalid Date';
    }
  };

  if (featured) {
    return (
      <Link to={href} className="group grid md:grid-cols-2 gap-8 bg-[#050505] rounded-3xl overflow-hidden">
        <div className="h-64 md:h-auto overflow-hidden">
          <OptimizedImage src={cardImage} alt={article.heroImageAlt} width={800} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        </div>
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <span className="text-[#F5C400] text-sm font-semibold uppercase tracking-wider mb-3">{article.category}</span>
          <h3 className="text-2xl md:text-4xl font-bold text-white mb-4 leading-tight group-hover:text-[#F5C400] transition-colors">{article.title}</h3>
          <p className="text-white/70 text-lg mb-6 line-clamp-3">{article.excerpt}</p>
          <div className="text-white/50 text-sm">
            {article.author} · {formatDate(article.publishDate)} · {article.readingTime} min read
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={href} className="group block">
      <div className="rounded-2xl overflow-hidden mb-4">
        <OptimizedImage src={cardImage} alt={article.heroImageAlt} width={600} className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500" />
      </div>
      <span className="text-[#F5C400] text-xs font-semibold uppercase">{article.category}</span>
      <h3 className="text-lg font-semibold mt-1 mb-2 group-hover:text-[#F5C400] transition-colors leading-snug">{article.title}</h3>
      <p className="text-[#333333] text-sm">{formatDate(article.publishDate)} · {article.readingTime} min</p>
    </Link>
  );
}
