import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as settingsService from './site-settings.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';
import { sanitizeSocialLinksRecord } from '../../shared/social-links.js';

function sanitizeSocialLinksForApi(value: Record<string, string>) {
  return sanitizeSocialLinksRecord(value);
}

const router = Router();

const updateSettingsSchema = z.object({
  organizationName: z.string().max(255).optional(),
  logoMediaId: z.string().nullable().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  address: z.string().optional(),
  socialLinks: z
    .record(z.string(), z.string())
    .optional()
    .transform((value) => (value ? sanitizeSocialLinksForApi(value) : value)),
  youtubeChannel: z.string().max(255).optional(),
  footerText: z.string().optional(),
  footerLinks: z
    .array(
      z.object({
        label: z.string().min(1).max(200),
        href: z.string().min(1).max(500),
      })
    )
    .optional(),
  footerMarqueeWords: z.array(z.string().min(1).max(100)).optional(),
  seoDefaults: z.record(z.string(), z.any()).optional(),
  tagline: z.string().max(500).optional(),
  motto: z.string().max(500).optional(),
  missionStatement: z.string().optional(),
  vision: z.string().optional(),
  aboutHistory: z.string().optional(),
  values: z.array(z.string().min(1)).optional(),
  aboutPageConfig: z
    .object({
      heroLabel: z.string().max(200).optional(),
      heroTitle: z.string().max(500).optional(),
      heroIntro: z.string().optional(),
      missionTitle: z.string().max(200).optional(),
      visionTitle: z.string().max(200).optional(),
      storySectionLabel: z.string().max(200).optional(),
      storyHeading: z.string().max(500).optional(),
      aboutBody: z.string().optional(),
      aboutImage: z.string().max(2000).optional(),
      impactSectionTitle: z.string().max(200).optional(),
      valuesSectionLabel: z.string().max(200).optional(),
      valuesHeading: z.string().max(500).optional(),
      ctaTeamLabel: z.string().max(200).optional(),
      ctaTeamLink: z.string().max(500).optional(),
      ctaSupportLabel: z.string().max(200).optional(),
      ctaSupportLink: z.string().max(500).optional(),
    })
    .optional(),
  contactPageConfig: z
    .object({
      heroImage: z.string().max(2000).optional(),
      heroTitle: z.string().max(500).optional(),
      heroHighlight: z.string().max(200).optional(),
      sectionLabel: z.string().max(200).optional(),
      heading: z.string().max(500).optional(),
      intro: z.string().optional(),
      infoNote: z.string().optional(),
    })
    .optional(),
  homePageConfig: z
    .object({
      heroImage: z.string().max(2000).optional(),
      donationCtaImage: z.string().max(2000).optional(),
      ctaEquipmentImage: z.string().max(2000).optional(),
      impactStatImages: z
        .object({
          patientsScreened: z.string().max(2000).optional(),
          communitiesReached: z.string().max(2000).optional(),
          consultationsCompleted: z.string().max(2000).optional(),
        })
        .optional(),
      howToHelpCardImages: z.array(z.string().max(2000)).max(4).optional(),
    })
    .optional(),
  usdToEtbRate: z.number().positive().max(10000).optional(),
});

// Public endpoint
router.get('/', async (req, res, next) => {
  try {
    const settings = await settingsService.getSiteSettings();
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

// Update settings
router.patch(
  '/',
  requirePermission('settings:update', 'pages:manage'),
  validateBody(updateSettingsSchema),
  async (req: any, res, next) => {
    try {
      const before = await settingsService.getSiteSettings();
      const settings = await settingsService.updateSiteSettings(req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'site_settings',
        entityId: 'global',
        beforeData: { organizationName: before.organization_name },
        afterData: { organizationName: settings.organization_name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
