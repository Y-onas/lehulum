import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import * as articlesService from './articles.service.js';
import * as blocksService from './article-blocks.service.js';
import * as previewService from './article-preview.service.js';
import * as validation from './articles.validation.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';
import { getPaginationParams, buildPaginationResponse } from '../../shared/utils/pagination.js';

const router = Router();

// Public routes (no auth required)
router.get('/', async (req: any, res, next) => {
  try {
    const { page, limit, offset } = getPaginationParams(req.query);
    const { status, topicId, locationId, featured, search } = req.query;

    // Public users only see published articles
    const publicStatus = req.user ? status : 'published';

    const articles = await articlesService.listArticles({
      status: publicStatus as string,
      topicId: topicId as string,
      locationId: locationId as string,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      search: search as string,
      limit,
      offset,
    });

    // Get total count
    const total = articles.length; // TODO: optimize with separate count query

    res.json({
      success: true,
      data: articles,
      pagination: buildPaginationResponse(page, limit, total),
    });
  } catch (error) {
    next(error);
  }
});

// Get single article (public)
router.get('/:id', async (req, res, next) => {
  try {
    const article = await articlesService.getArticleById(req.params.id);
    // Only return if published (for public) or user is authenticated
    if (article.status !== 'published' && !req.user) {
      throw new ApiError(404, 'Article not found');
    }
    res.json({ success: true, data: article });
  } catch (error) {
    next(error);
  }
});

// Protected routes - require authentication
router.use(requireAuth);

// Create article
router.post(
  '/',
  requirePermission('articles:create'),
  validateBody(validation.createArticleSchema),
  async (req: any, res, next) => {
    try {
      const article = await articlesService.createArticle(req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'article',
        entityId: article.id,
        afterData: { title: article.title, status: article.status },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: article });
    } catch (error) {
      next(error);
    }
  }
);

// Update article
router.patch(
  '/:id',
  requirePermission('articles:update'),
  validateBody(validation.updateArticleSchema),
  async (req: any, res, next) => {
    try {
      const before = await articlesService.getArticleById(req.params.id);
      const article = await articlesService.updateArticle(req.params.id, req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'article',
        entityId: article.id,
        beforeData: { title: before.title, status: before.status },
        afterData: { title: article.title, status: article.status },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: article });
    } catch (error) {
      next(error);
    }
  }
);

// Delete article
router.delete(
  '/:id',
  requirePermission('articles:delete'),
  async (req: any, res, next) => {
    try {
      const article = await articlesService.getArticleById(req.params.id);
      await articlesService.deleteArticle(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'article',
        entityId: req.params.id,
        beforeData: { title: article.title },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Article deleted' });
    } catch (error) {
      next(error);
    }
  }
);

// Add block
router.post(
  '/:id/blocks',
  requirePermission('articles:update'),
  validateBody(validation.createBlockSchema),
  async (req: any, res, next) => {
    try {
      const block = await blocksService.addBlock(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'added_block',
        entityType: 'article',
        entityId: req.params.id,
        afterData: { blockType: block.type },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: block });
    } catch (error) {
      next(error);
    }
  }
);

// Update block
router.patch(
  '/:id/blocks/:blockId',
  requirePermission('articles:update'),
  validateBody(validation.updateBlockSchema),
  async (req: any, res, next) => {
    try {
      const block = await blocksService.updateBlock(req.params.id, req.params.blockId, req.body);
      res.json({ success: true, data: block });
    } catch (error) {
      next(error);
    }
  }
);

// Delete block
router.delete(
  '/:id/blocks/:blockId',
  requirePermission('articles:update'),
  async (req: any, res, next) => {
    try {
      await blocksService.deleteBlock(req.params.id, req.params.blockId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted_block',
        entityType: 'article',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Block deleted' });
    } catch (error) {
      next(error);
    }
  }
);

// Duplicate block
router.post(
  '/:id/blocks/:blockId/duplicate',
  requirePermission('articles:update'),
  async (req: any, res, next) => {
    try {
      const block = await blocksService.duplicateBlock(req.params.id, req.params.blockId);
      res.status(201).json({ success: true, data: block });
    } catch (error) {
      next(error);
    }
  }
);

// Reorder blocks
router.post(
  '/:id/blocks/reorder',
  requirePermission('articles:update'),
  validateBody(validation.reorderBlocksSchema),
  async (req: any, res, next) => {
    try {
      const blocks = await blocksService.reorderBlocks(req.params.id, req.body.blockIds);
      res.json({ success: true, data: blocks });
    } catch (error) {
      next(error);
    }
  }
);

// Generate preview
router.post('/:id/preview', async (req: any, res, next) => {
  try {
    const preview = await previewService.generatePreview(req.params.id);
    res.json({ success: true, data: preview });
  } catch (error) {
    next(error);
  }
});

// Submit for review
router.post(
  '/:id/submit-review',
  requirePermission('articles:update'),
  async (req: any, res, next) => {
    try {
      const article = await articlesService.changeArticleStatus(
        req.params.id,
        'ready_for_review',
        req.user.userId
      );

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'submitted_for_review',
        entityType: 'article',
        entityId: req.params.id,
        afterData: { status: 'ready_for_review' },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: article });
    } catch (error) {
      next(error);
    }
  }
);

// Publish article
router.post(
  '/:id/publish',
  requirePermission('articles:publish'),
  validateBody(validation.publishArticleSchema),
  async (req: any, res, next) => {
    try {
      // Validate publish checklist
      const checklist = await previewService.validatePublishChecklist(req.params.id);

      if (!checklist.passed) {
        return res.status(400).json({
          success: false,
          error: 'Article cannot be published',
          checklist,
        });
      }

      const article = await articlesService.changeArticleStatus(
        req.params.id,
        'published',
        req.user.userId
      );

      // Update publish date if provided
      if (req.body.publishDate) {
        await articlesService.updateArticle(
          req.params.id,
          { publishDate: req.body.publishDate },
          req.user.userId
        );
      }

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'published',
        entityType: 'article',
        entityId: req.params.id,
        afterData: { status: 'published' },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: article, checklist });
    } catch (error) {
      next(error);
    }
  }
);

// Archive article
router.post(
  '/:id/archive',
  requirePermission('articles:delete'),
  async (req: any, res, next) => {
    try {
      const article = await articlesService.changeArticleStatus(
        req.params.id,
        'archived',
        req.user.userId
      );

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'archived',
        entityType: 'article',
        entityId: req.params.id,
        afterData: { status: 'archived' },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: article });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
