import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as packagesService from './donation-packages.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const createPackageSchema = z.object({
  title: z.string().min(1).max(255),
  amount: z.number().positive(),
  currency: z.string().length(3).default('ETB'),
  description: z.string().optional(),
  whatItCovers: z.string().optional(),
  icon: z.string().max(100).optional(),
  linkedCampaignId: z.string().optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

const updatePackageSchema = createPackageSchema.partial();

// Public endpoint
router.get('/', async (req, res, next) => {
  try {
    const { campaignId, active } = req.query;
    const packages = await packagesService.listDonationPackages({
      campaignId: campaignId as string,
      active: active === 'true' ? true : active === 'false' ? false : undefined,
    });

    res.json({ success: true, data: packages });
  } catch (error) {
    next(error);
  }
});

router.get(
  '/manage',
  requireAuth,
  async (_req, res, next) => {
    try {
      const packages = await packagesService.listDonationPackages();
      res.json({ success: true, data: { items: packages, total: packages.length } });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const pkg = await packagesService.getDonationPackageById(req.params.id);
    res.json({ success: true, data: pkg });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

router.post(
  '/',
  requirePermission('packages:create'),
  validateBody(createPackageSchema),
  async (req: any, res, next) => {
    try {
      const pkg = await packagesService.createDonationPackage(req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'donation_package',
        entityId: pkg.id,
        afterData: { title: pkg.title, amount: pkg.amount },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: pkg });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/:id',
  requirePermission('packages:update'),
  validateBody(updatePackageSchema),
  async (req: any, res, next) => {
    try {
      const pkg = await packagesService.updateDonationPackage(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'donation_package',
        entityId: pkg.id,
        afterData: { title: pkg.title, amount: pkg.amount },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: pkg });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  requirePermission('packages:delete'),
  async (req: any, res, next) => {
    try {
      await packagesService.deleteDonationPackage(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'donation_package',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Donation package deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
