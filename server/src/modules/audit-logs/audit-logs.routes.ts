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
    
    const logs = await getAuditLogs(limit, offset);
    
    // Get total count (simplified - should be optimized)
    const total = logs.length;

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
