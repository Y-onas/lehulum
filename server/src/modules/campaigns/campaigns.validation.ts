import { z } from 'zod';

const linkedVideoSchema = z.object({
  url: z.string().url(),
  caption: z.string().optional(),
  category: z.string().optional(),
});

export const createCampaignSchema = z.object({
  title: z.string().min(1).max(500),
  summary: z.string().max(500).optional(),
  description: z.string().optional(),
  heroImageId: z.string().optional(),
  locationId: z.string().optional(),
  goalAmount: z.number().positive().optional(),
  raisedAmountManual: z.number().min(0).optional(),
  currency: z.string().length(3).default('ETB'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  featured: z.boolean().optional(),
  status: z.enum(['draft', 'active', 'completed', 'archived']).optional(),
  linkedVideos: z.array(linkedVideoSchema).optional(),
});

export const updateCampaignSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  summary: z.string().max(500).optional(),
  description: z.string().optional(),
  heroImageId: z.string().nullable().optional(),
  locationId: z.string().nullable().optional(),
  goalAmount: z.number().positive().optional(),
  raisedAmountManual: z.number().min(0).optional(),
  currency: z.string().length(3).optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  featured: z.boolean().optional(),
  status: z.enum(['draft', 'active', 'completed', 'archived']).optional(),
  linkedVideos: z.array(linkedVideoSchema).optional(),
});

export const createCampaignBlockSchema = z.object({
  type: z.enum([
    'paragraph',
    'heading',
    'image',
    'youtube_video',
    'campaign_update',
    'donation_cta',
    'statistic',
    'gallery'
  ]),
  data: z.record(z.string(), z.any()),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateCampaignBlockSchema = z.object({
  type: z.enum([
    'paragraph',
    'heading',
    'image',
    'youtube_video',
    'campaign_update',
    'donation_cta',
    'statistic',
    'gallery'
  ]).optional(),
  data: z.record(z.string(), z.any()).optional(),
  sortOrder: z.number().int().min(0).optional(),
});
