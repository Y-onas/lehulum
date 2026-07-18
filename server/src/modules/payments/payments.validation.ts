import { z } from 'zod';

export const initializePaymentSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3).default('ETB'),
  email: z.string().email(),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  phoneNumber: z.string().max(50).optional(),
  message: z.string().max(2000).optional(),
  anonymous: z.boolean().optional(),
  donationType: z.enum(['general', 'package', 'campaign']).default('general'),
  packageId: z.string().optional(),
  campaignId: z.string().optional(),
  title: z.string().max(255).optional(),
  description: z.string().max(500).optional(),
  returnUrl: z.string().url().optional(),
});

export type InitializePaymentInput = z.infer<typeof initializePaymentSchema>;
