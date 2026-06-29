import { z } from 'zod';

function emptyToUndefined(value: unknown) {
  if (value === '' || value === null || value === undefined) return undefined;
  return value;
}

const optionalId = z.preprocess(emptyToUndefined, z.string().optional());
const optionalText = z.preprocess(emptyToUndefined, z.string().optional());
const optionalUrl = z.preprocess(emptyToUndefined, z.string().url().optional());

function sanitizeContentBlocks(blocks: unknown) {
  if (!Array.isArray(blocks)) return blocks;

  return blocks
    .map((block) => {
      if (!block || typeof block !== 'object') return block;

      const typed = block as Record<string, unknown>;
      if (typed.type === 'image') {
        return {
          ...typed,
          imageId: emptyToUndefined(typed.imageId),
          imageUrl: emptyToUndefined(typed.imageUrl),
        };
      }

      if (typed.type === 'video') {
        return {
          ...typed,
          url: typeof typed.url === 'string' ? typed.url.trim() : typed.url,
        };
      }

      return typed;
    })
    .filter((block) => {
      if (!block || typeof block !== 'object') return false;
      const typed = block as Record<string, unknown>;
      if (typed.type === 'video') {
        return typeof typed.url === 'string' && typed.url.length > 0;
      }
      return true;
    });
}

// Story block schemas
const paragraphBlockSchema = z.object({
  type: z.literal('paragraph'),
  content: z.string(),
});

const introParagraphBlockSchema = z.object({
  type: z.literal('intro_paragraph'),
  content: z.string(),
});

const quoteBlockSchema = z.object({
  type: z.literal('quote'),
  content: z.string(),
  author: optionalText,
});

const imageBlockSchema = z.object({
  type: z.literal('image'),
  imageId: optionalId,
  imageUrl: optionalUrl,
  caption: optionalText,
  credit: optionalText,
});

const videoBlockSchema = z.object({
  type: z.literal('video'),
  url: z.string().url(),
  platform: z.enum(['youtube', 'tiktok']).optional(),
  caption: optionalText,
});

const impactNumbersBlockSchema = z.object({
  type: z.literal('impact_numbers'),
  stats: z.array(
    z.object({
      number: z.string(),
      label: z.string(),
    })
  ),
});

const donationCtaBlockSchema = z.object({
  type: z.literal('donation_cta'),
  heading: z.string(),
  description: optionalText,
  buttonText: optionalText,
});

const campaignBoxBlockSchema = z.object({
  type: z.literal('campaign_box'),
  campaignId: z.string().min(1),
});

const contentBlockSchema = z.discriminatedUnion('type', [
  paragraphBlockSchema,
  introParagraphBlockSchema,
  quoteBlockSchema,
  imageBlockSchema,
  videoBlockSchema,
  impactNumbersBlockSchema,
  donationCtaBlockSchema,
  campaignBoxBlockSchema,
]);

// Impact stat schema
const impactStatSchema = z.object({
  number: z.string(),
  label: z.string(),
});

// Create story schema
export const createStorySchema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  slug: z.string().min(1).max(500).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens'),
  excerpt: optionalText,
  storyTypeId: optionalId,
  locationId: optionalId,
  authorName: optionalText,
  authorRole: optionalText,
  authorId: optionalId,
  publishedDate: z.string().datetime().optional(),
  readTimeMinutes: z.number().int().positive().optional(),
  heroImageId: optionalId,
  cardImageId: optionalId,
  isFeatured: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'scheduled', 'archived', 'deleted']).default('draft'),
  patientConsentConfirmed: z.boolean().default(false),
  seoTitle: z.preprocess(emptyToUndefined, z.string().max(255).optional()),
  seoDescription: optionalText,
  topicIds: z.preprocess(
    (value) =>
      Array.isArray(value)
        ? value.filter((id) => typeof id === 'string' && id.trim().length > 0)
        : value,
    z.array(z.string()).optional()
  ),
  contentBlocks: z.preprocess(
    sanitizeContentBlocks,
    z.array(contentBlockSchema).optional()
  ),
  impactStats: z.array(impactStatSchema).optional(),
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
  includeDeleted: z.coerce.boolean().default(false),
});

export type CreateStoryInput = z.infer<typeof createStorySchema>;
export type UpdateStoryInput = z.infer<typeof updateStorySchema>;
export type StoryQueryParams = z.infer<typeof storyQuerySchema>;
export type ContentBlock = z.infer<typeof contentBlockSchema>;
export type ImpactStat = z.infer<typeof impactStatSchema>;
