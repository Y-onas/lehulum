import { z } from 'zod';

const linkedVideoSchema = z.object({
  url: z.string().url(),
  caption: z.string().optional(),
  category: z.string().optional(),
});

export const createWorkSchema = z.object({
  title: z.string().min(1).max(500),
  projectType: z.string().max(120).optional(),
  locationId: z.string().optional(),
  dateStarted: z.string().optional(),
  dateCompleted: z.string().optional(),
  summary: z.string().max(500).optional(),
  description: z.string().optional(),
  heroImageId: z.string().optional(),
  servicesProvided: z.union([z.record(z.string(), z.any()), z.array(z.string())]).optional(),
  patientsScreened: z.number().int().min(0).optional(),
  consultationsCompleted: z.number().int().min(0).optional(),
  referralsMade: z.number().int().min(0).optional(),
  proceduresSupported: z.number().int().min(0).optional(),
  status: z.enum(['active', 'completed', 'paused', 'archived']).optional(),
  featured: z.boolean().optional(),
  videoIds: z.array(z.string()).optional(),
  linkedVideos: z.array(linkedVideoSchema).optional(),
});

export const updateWorkSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  projectType: z.string().max(120).optional(),
  locationId: z.string().nullable().optional(),
  dateStarted: z.string().nullable().optional(),
  dateCompleted: z.string().nullable().optional(),
  summary: z.string().max(500).optional(),
  description: z.string().optional(),
  heroImageId: z.string().nullable().optional(),
  servicesProvided: z.union([z.record(z.string(), z.any()), z.array(z.string())]).optional(),
  patientsScreened: z.number().int().min(0).optional(),
  consultationsCompleted: z.number().int().min(0).optional(),
  referralsMade: z.number().int().min(0).optional(),
  proceduresSupported: z.number().int().min(0).optional(),
  status: z.enum(['active', 'completed', 'paused', 'archived']).optional(),
  featured: z.boolean().optional(),
  videoIds: z.array(z.string()).optional(),
  linkedVideos: z.array(linkedVideoSchema).optional(),
});
