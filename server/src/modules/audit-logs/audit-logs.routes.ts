import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { getAuditLogs } from './audit-logs.service.js';
import { getPaginationParams, buildPaginationResponse } from '../../shared/utils/pagination.js';

const router = Router();

router.use(requireAuth);
router.use(requirePermission('audit:view'));

router.get('/', async (req, res, next) => {
  try {
    const { page, limit, offset } = getPaginationParams(req.query);
    const action = typeof req.query.action === 'string' ? req.query.action : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;

    const { logs, total } = await getAuditLogs({ limit, offset, action, search });

    res.json({
      success: true,
      data: logs,
      pagination: buildPaginationResponse(page, limit, total),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
