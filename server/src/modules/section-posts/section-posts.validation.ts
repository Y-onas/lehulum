import { z } from 'zod';

const contentBlockSchema = z.object({
  type: z.enum(['paragraph', 'heading', 'quote', 'image', 'video']),
  content: z.string().optional(),
  author: z.string().optional(),
  imageUrl: z.string().optional(),
  imageId: z.string().optional(),
  caption: z.string().optional(),
  url: z.string().optional(),
  platform: z.enum(['youtube', 'tiktok']).optional(),
});

const basePostSchema = z.object({
  title: z.string().min(1).max(500),
  slug: z.string().min(1).max(500).regex(/^[a-z0-9-]+$/).optional(),
  excerpt: z.string().optional(),
  summary: z.string().optional(),
  heroImageId: z.string().nullable().optional(),
  cardImageId: z.string().nullable().optional(),
  authorName: z.string().optional(),
  authorRole: z.string().optional(),
  locationId: z.string().nullable().optional(),
  publishedDate: z.string().optional(),
  readTimeMinutes: z.number().int().positive().optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().optional(),
  contentBlocks: z.array(contentBlockSchema).default([]),
});

export const createTeleHealthPostSchema = basePostSchema.extend({
  accessInfo: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
});

export const updateTeleHealthPostSchema = createTeleHealthPostSchema.partial();

export const createResearchPostSchema = basePostSchema.extend({
  methodology: z.string().optional(),
  findingsSummary: z.string().optional(),
  publicationUrl: z.string().url().optional().or(z.literal('')),
});

export const updateResearchPostSchema = createResearchPostSchema.partial();

export const sectionPostQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(['draft', 'published', 'archived', 'all']).optional(),
  search: z.string().optional(),
  isFeatured: z.coerce.boolean().optional(),
  includeDeleted: z.coerce.boolean().default(false),
});
