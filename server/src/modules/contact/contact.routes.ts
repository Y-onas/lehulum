import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as contactService from './contact.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';
import { getLimitOffsetParams } from '../../shared/utils/pagination.js';

const router = Router();

const createContactSchema = z.object({
  fullName: z.string().min(1).max(255),
  email: z.string().email(),
  phone: z.string().max(50).optional(),
  reason: z.string().max(100).optional(),
  message: z.string().min(1),
});

const updateContactSchema = z.object({
  status: z.enum(['new', 'in_progress', 'resolved', 'archived']).optional(),
  assignedTo: z.string().nullable().optional(),
  notes: z.string().optional(),
});

// Public endpoint
router.post('/', validateBody(createContactSchema), async (req, res, next) => {
  try {
    const submission = await contactService.createContactSubmission(req.body);
    res.status(201).json({ success: true, data: submission });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

// Admin endpoints
router.get(
  '/admin/submissions',
  requirePermission('contact:view'),
  async (req, res, next) => {
    try {
      const { status } = req.query;
      const { limit, offset } = getLimitOffsetParams(req.query);

      const submissions = await contactService.listContactSubmissions({
        status: status as string,
        limit,
        offset,
      });

      res.json({ success: true, data: submissions });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/admin/submissions/:id',
  requirePermission('contact:view'),
  validateBody(updateContactSchema),
  async (req: any, res, next) => {
    try {
      const submission = await contactService.updateContactSubmission(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'contact_submission',
        entityId: req.params.id,
        afterData: { status: submission.status },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: submission });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
