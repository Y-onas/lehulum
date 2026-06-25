import { Router } from 'express';
import { requireAuth, type AuthRequest } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';
import { teleHealthService } from './section-posts.service.js';
import {
  createTeleHealthPostSchema,
  updateTeleHealthPostSchema,
  sectionPostQuerySchema,
} from './section-posts.validation.js';

const router = Router();

router.get('/public', async (req, res, next) => {
  try {
    const params = sectionPostQuerySchema.parse({
      ...req.query,
      status: 'published',
      includeDeleted: false,
    });
    const result = await teleHealthService.listPosts({
      status: params.status,
      search: params.search,
      isFeatured: params.isFeatured,
      limit: params.limit,
      offset: (params.page - 1) * params.limit,
      includeDeleted: params.includeDeleted,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

router.get('/public/:idOrSlug', async (req, res, next) => {
  try {
    const post = await teleHealthService.getPostByIdOrSlug(String(req.params.idOrSlug));
    if (post.status !== 'published') {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }
    return res.json({ success: true, data: post });
  } catch (error) {
    return next(error);
  }
});

router.use(requireAuth);

router.get('/', requirePermission('telehealth:create'), async (req: AuthRequest, res, next) => {
  try {
    const params = sectionPostQuerySchema.parse(req.query);
    const result = await teleHealthService.listPosts({
      status: params.status,
      search: params.search,
      isFeatured: params.isFeatured,
      limit: params.limit,
      offset: (params.page - 1) * params.limit,
      includeDeleted: params.includeDeleted,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

router.get('/:idOrSlug', requirePermission('telehealth:create'), async (req, res, next) => {
  try {
    const post = await teleHealthService.getPostByIdOrSlug(String(req.params.idOrSlug));
    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  requirePermission('telehealth:create'),
  validateBody(createTeleHealthPostSchema),
  async (req: AuthRequest, res, next) => {
    try {
      const post = await teleHealthService.createPost(req.body, req.user!.userId);
      await logAuditAction({
        actorId: req.user!.userId,
        actorEmail: req.user!.email,
        action: 'created',
        entityType: 'tele_health',
        entityId: post.id,
        afterData: { title: post.title },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });
      res.status(201).json({ success: true, data: post });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  requirePermission('telehealth:update'),
  validateBody(updateTeleHealthPostSchema),
  async (req: AuthRequest, res, next) => {
    try {
      const post = await teleHealthService.updatePost(req.params.id, req.body, req.user!.userId);
      await logAuditAction({
        actorId: req.user!.userId,
        actorEmail: req.user!.email,
        action: 'updated',
        entityType: 'tele_health',
        entityId: post.id,
        afterData: { title: post.title },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });
      res.json({ success: true, data: post });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  requirePermission('telehealth:delete'),
  async (req: AuthRequest, res, next) => {
    try {
      await teleHealthService.deletePost(req.params.id);
      await logAuditAction({
        actorId: req.user!.userId,
        actorEmail: req.user!.email,
        action: 'deleted',
        entityType: 'tele_health',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });
      res.json({ success: true, message: 'Tele Health post deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
