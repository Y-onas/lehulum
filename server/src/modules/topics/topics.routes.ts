import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as topicsService from './topics.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const createTopicSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

const updateTopicSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

// Public endpoint to list topics
router.get('/', async (req, res, next) => {
  try {
    const topics = await topicsService.listTopics();
    res.json({ success: true, data: { items: topics, total: topics.length } });
  } catch (error) {
    next(error);
  }
});

// Protected routes
router.use(requireAuth);

// Get single topic
router.get('/:id', async (req, res, next) => {
  try {
    const topic = await topicsService.getTopicById(req.params.id);
    res.json({ success: true, data: topic });
  } catch (error) {
    next(error);
  }
});

// Create topic
router.post(
  '/',
  requirePermission('topics:manage'),
  validateBody(createTopicSchema),
  async (req: any, res, next) => {
    try {
      const topic = await topicsService.createTopic(req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'topic',
        entityId: topic.id,
        afterData: { name: topic.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: topic });
    } catch (error) {
      next(error);
    }
  }
);

// Update topic
router.patch(
  '/:id',
  requirePermission('topics:manage'),
  validateBody(updateTopicSchema),
  async (req: any, res, next) => {
    try {
      const topic = await topicsService.updateTopic(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'topic',
        entityId: topic.id,
        afterData: { name: topic.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: topic });
    } catch (error) {
      next(error);
    }
  }
);

// Update topic (PUT alias for PATCH)
router.put(
  '/:id',
  requirePermission('topics:manage'),
  validateBody(updateTopicSchema),
  async (req: any, res, next) => {
    try {
      const topic = await topicsService.updateTopic(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'topic',
        entityId: topic.id,
        afterData: { name: topic.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: topic });
    } catch (error) {
      next(error);
    }
  }
);

// Delete topic
router.delete(
  '/:id',
  requirePermission('topics:manage'),
  async (req: any, res, next) => {
    try {
      await topicsService.deleteTopic(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'topic',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Topic deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
