import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as worksService from './works.service.js';
import * as validation from './works.validation.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';
import { getLimitOffsetParams } from '../../shared/utils/pagination.js';

const router = Router();

// Public endpoint
router.get('/', async (req, res, next) => {
  try {
    const { status, locationId, featured } = req.query;
    const { limit, offset } = getLimitOffsetParams(req.query);

    const works = await worksService.listWorks({
      status: status as string,
      locationId: locationId as string,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      limit,
      offset,
    });

    res.json({ success: true, data: works });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const work = await worksService.getWorkById(req.params.id);
    res.json({ success: true, data: work });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

router.post(
  '/',
  requirePermission('works:create'),
  validateBody(validation.createWorkSchema),
  async (req: any, res, next) => {
    try {
      const work = await worksService.createWork(req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'work',
        entityId: work.id,
        afterData: { title: work.title },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: work });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/:id',
  requirePermission('works:update'),
  validateBody(validation.updateWorkSchema),
  async (req: any, res, next) => {
    try {
      const work = await worksService.updateWork(req.params.id, req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'work',
        entityId: work.id,
        afterData: { title: work.title },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: work });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  requirePermission('works:update'),
  validateBody(validation.updateWorkSchema),
  async (req: any, res, next) => {
    try {
      const work = await worksService.updateWork(req.params.id, req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'work',
        entityId: work.id,
        afterData: { title: work.title },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: work });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  requirePermission('works:delete'),
  async (req: any, res, next) => {
    try {
      await worksService.deleteWork(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'work',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Work deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
