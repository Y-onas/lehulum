import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as faqService from './faq.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const createFaqSchema = z.object({
  question: z.string().min(1).max(500),
  answer: z.string().min(1).max(5000),
  category: z.string().max(100).optional(),
  sortOrder: z.number().int().min(0).optional(),
  published: z.boolean().optional(),
});

const updateFaqSchema = createFaqSchema.partial();

router.get('/', async (_req, res, next) => {
  try {
    const items = await faqService.listFaqItems({ publishedOnly: true });
    res.json({ success: true, data: { items, total: items.length } });
  } catch (error) {
    next(error);
  }
});

router.get(
  '/manage',
  requireAuth,
  requirePermission('faq:manage'),
  async (_req, res, next) => {
    try {
      const items = await faqService.listFaqItems({ publishedOnly: false });
      res.json({ success: true, data: { items, total: items.length } });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const item = await faqService.getFaqItemById(req.params.id);
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

router.post(
  '/',
  requirePermission('faq:manage'),
  validateBody(createFaqSchema),
  async (req: any, res, next) => {
    try {
      const item = await faqService.createFaqItem(req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'faq_item',
        entityId: item.id,
        afterData: { question: item.question },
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
  requirePermission('faq:manage'),
  validateBody(updateFaqSchema),
  async (req: any, res, next) => {
    try {
      const item = await faqService.updateFaqItem(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'faq_item',
        entityId: item.id,
        afterData: { question: item.question },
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
  requirePermission('faq:manage'),
  validateBody(updateFaqSchema),
  async (req: any, res, next) => {
    try {
      const item = await faqService.updateFaqItem(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'faq_item',
        entityId: item.id,
        afterData: { question: item.question },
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
  requirePermission('faq:manage'),
  async (req: any, res, next) => {
    try {
      await faqService.deleteFaqItem(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'faq_item',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'FAQ item deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
