import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as partnersService from './partners.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const createPartnerSchema = z.object({
  name: z.string().min(1).max(255),
  sortOrder: z.number().int().min(0).optional(),
  published: z.boolean().optional(),
});

const updatePartnerSchema = createPartnerSchema.partial();

router.get('/', async (_req, res, next) => {
  try {
    const items = await partnersService.listPartners({ publishedOnly: true });
    res.json({ success: true, data: { items, total: items.length } });
  } catch (error) {
    next(error);
  }
});

router.get(
  '/manage',
  requireAuth,
  requirePermission('pages:manage'),
  async (_req, res, next) => {
    try {
      const items = await partnersService.listPartners({ publishedOnly: false });
      res.json({ success: true, data: { items, total: items.length } });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const item = await partnersService.getPartnerById(req.params.id);
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

router.post(
  '/',
  requirePermission('pages:manage'),
  validateBody(createPartnerSchema),
  async (req: any, res, next) => {
    try {
      const item = await partnersService.createPartner(req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'partner',
        entityId: item.id,
        afterData: { name: item.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  requirePermission('pages:manage'),
  validateBody(updatePartnerSchema),
  async (req: any, res, next) => {
    try {
      const item = await partnersService.updatePartner(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'partner',
        entityId: item.id,
        afterData: { name: item.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/:id',
  requirePermission('pages:manage'),
  validateBody(updatePartnerSchema),
  async (req: any, res, next) => {
    try {
      const item = await partnersService.updatePartner(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'partner',
        entityId: item.id,
        afterData: { name: item.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  requirePermission('pages:manage'),
  async (req: any, res, next) => {
    try {
      await partnersService.deletePartner(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'partner',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Partner deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
