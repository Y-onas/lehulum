import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as outreachService from './outreach-requests.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const createOutreachSchema = z.object({
  town: z.string().min(1).max(255),
  region: z.string().min(1).max(100),
  contactPerson: z.string().min(1).max(255),
  phone: z.string().min(1).max(50),
  email: z.string().email().optional(),
  mainNeed: z.string().min(1),
  expectedPatients: z.number().int().min(0).optional(),
  message: z.string().optional(),
});

const updateOutreachSchema = z.object({
  status: z.enum(['new', 'reviewing', 'accepted', 'declined', 'archived']).optional(),
  assignedTo: z.string().nullable().optional(),
  notes: z.string().optional(),
});

// Public endpoint
router.post('/', validateBody(createOutreachSchema), async (req, res, next) => {
  try {
    const request = await outreachService.createOutreachRequest(req.body);
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

// Admin endpoints
router.get(
  '/admin/requests',
  requirePermission('outreach:view'),
  async (req, res, next) => {
    try {
      const { status, limit = '20', offset = '0' } = req.query;

      const requests = await outreachService.listOutreachRequests({
        status: status as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      });

      res.json({ success: true, data: requests });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/admin/requests/:id',
  requirePermission('outreach:view'),
  validateBody(updateOutreachSchema),
  async (req: any, res, next) => {
    try {
      const request = await outreachService.updateOutreachRequest(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'outreach_request',
        entityId: req.params.id,
        afterData: { status: request.status },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: request });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
