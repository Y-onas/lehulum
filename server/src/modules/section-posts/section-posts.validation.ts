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

const researchPublishRules = (
  data: { status?: string; publicationUrl?: string },
  ctx: z.RefinementCtx
) => {
  if (data.status !== 'published') return;

  if (!data.publicationUrl?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Publication link is required to publish research',
      path: ['publicationUrl'],
    });
  }
};

const researchTeamMemberRules = (
  data: { teamMemberIds?: string[] },
  ctx: z.RefinementCtx
) => {
  if (data.teamMemberIds !== undefined && data.teamMemberIds.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'At least one team member must be selected',
      path: ['teamMemberIds'],
    });
  }
};

const researchPostBaseSchema = z.object({
  title: z.string().min(1).max(500),
  slug: z.string().min(1).max(500).regex(/^[a-z0-9-]+$/).optional(),
  publicationUrl: z.union([z.string().url().max(2000), z.literal('')]).optional(),
  publicationSource: z.string().max(100).optional(),
  publishedDate: z.string().optional(),
  teamMemberIds: z.array(z.string()).min(1, 'At least one team member must be selected'),
  previewImageUrl: z.union([z.string().url().max(2000), z.literal('')]).optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().optional(),
});

export const createResearchPostSchema = researchPostBaseSchema.superRefine(researchPublishRules);

export const updateResearchPostSchema = researchPostBaseSchema
  .partial()
  .superRefine(researchTeamMemberRules)
  .superRefine(researchPublishRules);

export const sectionPostQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(['draft', 'published', 'archived', 'all']).optional(),
  search: z.string().optional(),
  isFeatured: z.coerce.boolean().optional(),
  includeDeleted: z.coerce.boolean().default(false),
});

export const researchByTeamQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
