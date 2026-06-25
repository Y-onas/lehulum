import { z } from 'zod';

// Story block schemas
const paragraphBlockSchema = z.object({
  type: z.literal('paragraph'),
  content: z.string()
});

const introParagraphBlockSchema = z.object({
  type: z.literal('intro_paragraph'),
  content: z.string()
});

const quoteBlockSchema = z.object({
  type: z.literal('quote'),
  content: z.string(),
  author: z.string().optional()
});

const imageBlockSchema = z.object({
  type: z.literal('image'),
  imageId: z.string().optional(),
  imageUrl: z.string().url().optional(),
  caption: z.string().optional(),
  credit: z.string().optional()
});

const videoBlockSchema = z.object({
  type: z.literal('video'),
  url: z.string().url(),
  platform: z.enum(['youtube', 'tiktok']).optional(),
  caption: z.string().optional()
});

const impactNumbersBlockSchema = z.object({
  type: z.literal('impact_numbers'),
  stats: z.array(z.object({
    number: z.string(),
    label: z.string()
  }))
});

const donationCtaBlockSchema = z.object({
  type: z.literal('donation_cta'),
  heading: z.string(),
  description: z.string().optional(),
  buttonText: z.string().optional()
});

const campaignBoxBlockSchema = z.object({
  type: z.literal('campaign_box'),
  campaignId: z.string()
});

const contentBlockSchema = z.discriminatedUnion('type', [
  paragraphBlockSchema,
  introParagraphBlockSchema,
  quoteBlockSchema,
  imageBlockSchema,
  videoBlockSchema,
  impactNumbersBlockSchema,
  donationCtaBlockSchema,
  campaignBoxBlockSchema
]);

// Impact stat schema
const impactStatSchema = z.object({
  number: z.string(),
  label: z.string()
});

// Create story schema
export const createStorySchema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  slug: z.string().min(1).max(500).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens'),
  excerpt: z.string().optional(),
  storyTypeId: z.string().optional(),
  locationId: z.string().optional(),
  authorName: z.string().optional(),
  authorRole: z.string().optional(),
  authorId: z.string().optional(),
  publishedDate: z.string().datetime().optional(),
  readTimeMinutes: z.number().int().positive().optional(),
  heroImageId: z.string().optional(),
  cardImageId: z.string().optional(),
  isFeatured: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'scheduled', 'archived', 'deleted']).default('draft'),
  patientConsentConfirmed: z.boolean().default(false),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().optional(),
  topicIds: z.array(z.string()).optional(),
  contentBlocks: z.array(contentBlockSchema).optional(),
  impactStats: z.array(impactStatSchema).optional()
});

// Update story schema
export const updateStorySchema = createStorySchema.partial();

// Query params schema
export const storyQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(['draft', 'published', 'scheduled', 'archived', 'deleted', 'all']).optional(),
  storyTypeId: z.string().optional(),
  storyTypeSlug: z.string().optional(),
  locationId: z.string().optional(),
  topicId: z.string().optional(),
  isFeatured: z.coerce.boolean().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['publishedDate', 'createdAt', 'updatedAt', 'title']).default('publishedDate'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  includeDeleted: z.coerce.boolean().default(false)
});

export type CreateStoryInput = z.infer<typeof createStorySchema>;
export type UpdateStoryInput = z.infer<typeof updateStorySchema>;
export type StoryQueryParams = z.infer<typeof storyQuerySchema>;
export type ContentBlock = z.infer<typeof contentBlockSchema>;
export type ImpactStat = z.infer<typeof impactStatSchema>;
