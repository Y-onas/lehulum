import { ApiError } from '../../shared/middleware/error.middleware.js';
import { getArticleById } from './articles.service.js';

export interface PublishChecklist {
  passed: boolean;
  errors: string[];
  warnings: string[];
}

export async function validatePublishChecklist(articleId: string): Promise<PublishChecklist> {
  const article = await getArticleById(articleId);
  
  const errors: string[] = [];
  const warnings: string[] = [];

  // Required fields
  if (!article.title || article.title.trim().length === 0) {
    errors.push('Title is required');
  }

  if (!article.excerpt || article.excerpt.trim().length === 0) {
    warnings.push('Excerpt is missing - recommended for SEO');
  }

  if (!article.blocks || article.blocks.length === 0) {
    errors.push('Article has no content blocks');
  }

  // SEO checks
  if (!article.seo_title) {
    warnings.push('SEO title is missing');
  }

  if (!article.seo_description) {
    warnings.push('SEO description is missing');
  }

  // Patient story specific checks
  if (article.article_type === 'patient_story') {
    if (!article.patient_consent_confirmed) {
      errors.push('Patient consent must be confirmed for patient stories');
    }

    if (!article.privacy_reviewed) {
      errors.push('Privacy review required for patient stories');
    }
  }

  // Medical content checks
  if (article.article_type === 'patient_story' || article.article_type === 'case_study') {
    if (!article.medical_reviewed) {
      errors.push('Medical review required for health-related content');
    }
  }

  // Image alt text checks
  const imageBlocks = article.blocks.filter((b: any) => 
    b.type.includes('image') && b.type !== 'gallery'
  );

  for (const block of imageBlocks) {
    if (block.data?.mediaId && !block.data?.altText) {
      warnings.push(`Image block at position ${block.sort_order + 1} missing alt text`);
    }
  }

  // Hero image/video check
  if (!article.hero_image_id && !article.hero_video_url) {
    warnings.push('No hero image or video set');
  }

  return {
    passed: errors.length === 0,
    errors,
    warnings,
  };
}

export async function generatePreview(articleId: string) {
  const article = await getArticleById(articleId);

  // Transform blocks into preview format
  const previewBlocks = article.blocks.map((block: any) => ({
    id: block.id,
    type: block.type,
    content: block.data,
  }));

  return {
    article: {
      title: article.title,
      excerpt: article.excerpt,
      heroImage: article.hero_image_id,
      heroVideo: article.hero_video_url,
      author: article.author_name,
      authorRole: article.author_role,
      location: article.location_name,
      publishDate: article.publish_date,
      topics: article.topics,
    },
    blocks: previewBlocks,
    metadata: {
      seoTitle: article.seo_title,
      seoDescription: article.seo_description,
      featured: article.featured,
    },
  };
}
