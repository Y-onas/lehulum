import { z } from 'zod';

export const createArticleSchema = z.object({
  title: z.string().min(1).max(500),
  excerpt: z.string().max(500).optional(),
  articleType: z.enum(['article', 'patient_story', 'field_report', 'case_study']).optional(),
  locationId: z.string().optional(),
  topicIds: z.array(z.string()).optional(),
  authorName: z.string().max(255).optional(),
  authorRole: z.string().max(100).optional(),
  heroImageId: z.string().optional(),
  heroVideoUrl: z.string().url().optional(),
  featured: z.boolean().optional(),
  patientConsentConfirmed: z.boolean().optional(),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().max(500).optional(),
});

export const updateArticleSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  excerpt: z.string().max(500).optional(),
  articleType: z.enum(['article', 'patient_story', 'field_report', 'case_study']).optional(),
  locationId: z.string().nullable().optional(),
  topicIds: z.array(z.string()).optional(),
  authorName: z.string().max(255).optional(),
  authorRole: z.string().max(100).optional(),
  heroImageId: z.string().nullable().optional(),
  heroVideoUrl: z.string().url().nullable().optional(),
  featured: z.boolean().optional(),
  patientConsentConfirmed: z.boolean().optional(),
  medicalReviewed: z.boolean().optional(),
  privacyReviewed: z.boolean().optional(),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().max(500).optional(),
  publishDate: z.string().datetime().optional(),
});

export const createBlockSchema = z.object({
  type: z.enum([
    'heading',
    'paragraph',
    'image',
    'image_with_caption',
    'full_width_image',
    'side_image_left',
    'side_image_right',
    'youtube_video',
    'full_width_youtube_video',
    'side_youtube_video_left',
    'side_youtube_video_right',
    'pull_quote',
    'statistic',
    'gallery',
    'related_campaign_cta',
    'related_story_card',
    'donation_cta',
    'document_download',
    'timeline',
    'two_column_text'
  ]),
  data: z.record(z.any()),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateBlockSchema = z.object({
  type: z.enum([
    'heading',
    'paragraph',
    'image',
    'image_with_caption',
    'full_width_image',
    'side_image_left',
    'side_image_right',
    'youtube_video',
    'full_width_youtube_video',
    'side_youtube_video_left',
    'side_youtube_video_right',
    'pull_quote',
    'statistic',
    'gallery',
    'related_campaign_cta',
    'related_story_card',
    'donation_cta',
    'document_download',
    'timeline',
    'two_column_text'
  ]).optional(),
  data: z.record(z.any()).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const reorderBlocksSchema = z.object({
  blockIds: z.array(z.string()).min(1),
});

export const publishArticleSchema = z.object({
  publishDate: z.string().datetime().optional(),
});
