import { Router } from 'express';
import { requireAuth, type AuthRequest } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';
import { researchService, listResearchByTeamMember } from './section-posts.service.js';
import {
  createResearchPostSchema,
  updateResearchPostSchema,
  sectionPostQuerySchema,
  researchByTeamQuerySchema,
} from './section-posts.validation.js';

const router = Router();

router.get('/public/by-team/:teamMemberIdOrSlug', async (req, res, next) => {
  try {
    const params = researchByTeamQuerySchema.parse(req.query);
    const result = await listResearchByTeamMember(req.params.teamMemberIdOrSlug, {
      limit: params.limit,
      offset: (params.page - 1) * params.limit,
      publishedOnly: true,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

router.get('/public', async (req, res, next) => {
  try {
    const params = sectionPostQuerySchema.parse({
      ...req.query,
      status: 'published',
      includeDeleted: false,
    });
    const result = await researchService.listPosts({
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
    const post = await researchService.getPostByIdOrSlug(String(req.params.idOrSlug));
    if (post.status !== 'published') {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }
    return res.json({ success: true, data: post });
  } catch (error) {
    return next(error);
  }
});

router.use(requireAuth);

router.get('/', requirePermission('research:read'), async (req: AuthRequest, res, next) => {
  try {
    const params = sectionPostQuerySchema.parse(req.query);
    const result = await researchService.listPosts({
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

router.get('/:idOrSlug', requirePermission('research:read'), async (req, res, next) => {
  try {
    const post = await researchService.getPostByIdOrSlug(String(req.params.idOrSlug));
    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  requirePermission('research:create'),
  validateBody(createResearchPostSchema),
  async (req: AuthRequest, res, next) => {
    try {
      const post = await researchService.createPost(req.body, req.user!.userId);
      await logAuditAction({
        actorId: req.user!.userId,
        actorEmail: req.user!.email,
        action: 'created',
        entityType: 'research',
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
  requirePermission('research:update'),
  validateBody(updateResearchPostSchema),
  async (req: AuthRequest, res, next) => {
    try {
      const post = await researchService.updatePost(req.params.id, req.body, req.user!.userId);
      await logAuditAction({
        actorId: req.user!.userId,
        actorEmail: req.user!.email,
        action: 'updated',
        entityType: 'research',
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
  requirePermission('research:delete'),
  async (req: AuthRequest, res, next) => {
    try {
      await researchService.deletePost(req.params.id);
      await logAuditAction({
        actorId: req.user!.userId,
        actorEmail: req.user!.email,
        action: 'deleted',
        entityType: 'research',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });
      res.json({ success: true, message: 'Research post deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
