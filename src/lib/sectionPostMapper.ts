import type { Article, ContentBlock, SectionPost } from '@/types/content';

function mapPostBlock(block: any, index: number): ContentBlock | null {
  const id = `post-block-${index}`;

  if (block.type === 'paragraph' || block.type === 'heading') {
    return {
      id,
      type: block.type === 'heading' ? 'heading' : 'paragraph',
      data: { text: block.content || '' },
    };
  }

  if (block.type === 'quote') {
    return {
      id,
      type: 'pullQuote',
      data: { text: block.content || '', author: block.author || '' },
    };
  }

  if (block.type === 'image') {
    return {
      id,
      type: 'image',
      data: {
        src: block.imageUrl || '',
        alt: block.caption || '',
        caption: block.caption || '',
      },
    };
  }

  if (block.type === 'video') {
    return {
      id,
      type: 'videoEmbed',
      data: {
        url: block.url || '',
        platform: block.platform || 'youtube',
        caption: block.caption || '',
      },
    };
  }

  return null;
}

export function mapSectionPost(post: any): SectionPost {
  const heroImage = post.heroImageUrl || post.cardImageUrl || '';
  const cardImage = post.cardImageUrl || post.heroImageUrl || '';
  const publishedDate = post.publishedDate || post.createdAt || new Date().toISOString();
  const contentBlocks = (post.contentBlocks || [])
    .map((block: any, index: number) => mapPostBlock(block, index))
    .filter(Boolean) as ContentBlock[];

  if (contentBlocks.length === 0 && post.excerpt) {
    contentBlocks.push({
      id: 'post-summary',
      type: 'paragraph',
      data: { text: post.excerpt },
    });
  }

  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt || '',
    summary: post.summary || '',
    heroImage,
    cardImage,
    authorName: post.authorName || 'Staff Writer',
    authorRole: post.authorRole || 'Editorial Team',
    locationId: post.locationId,
    locationName: post.locationName || '',
    publishedDate,
    readTimeMinutes: post.readTimeMinutes || 5,
    status: post.status || 'draft',
    published: post.status === 'published',
    featured: Boolean(post.isFeatured),
    seoTitle: post.seoTitle,
    seoDescription: post.seoDescription,
    contentBlocks,
    accessInfo: post.accessInfo,
    contactEmail: post.contactEmail,
    methodology: post.methodology,
    findingsSummary: post.findingsSummary,
    publicationUrl: post.publicationUrl,
    publicationSource: post.publicationSource,
    previewImageUrl: post.previewImageUrl,
    previewDescription: post.previewDescription,
    teamMemberIds: post.teamMemberIds || post.teamMembers?.map((member: any) => member.id) || [],
    teamMembers: post.teamMembers || [],
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

export function sectionPostToArticle(post: SectionPost, category: string, basePath: string): Article & { basePath: string } {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    heroImage: post.heroImage,
    cardImage: post.cardImage,
    heroImageAlt: post.title,
    category,
    topicIds: [],
    locationId: post.locationId,
    country: 'Pan Africa',
    region: post.locationName || '',
    publishDate: post.publishedDate,
    author: post.authorName,
    authorRole: post.authorRole,
    readingTime: post.readTimeMinutes,
    contentBlocks: post.contentBlocks,
    pullQuotes: [],
    gallery: [],
    relatedVideoIds: [],
    patientConsentConfirmed: false,
    medicalReviewed: true,
    patientNameHidden: true,
    sensitiveImageWarning: false,
    isPatientStory: false,
    published: post.published,
    status: post.status,
    featured: post.featured,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    publishedAt: post.publishedDate,
    basePath,
  };
}
