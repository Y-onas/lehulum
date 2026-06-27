import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as teamDepartmentsService from './team-departments.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const createSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

const updateSchema = createSchema.partial();

router.get('/', async (_req, res, next) => {
  try {
    const departments = await teamDepartmentsService.listTeamDepartments();
    res.json({ success: true, data: { items: departments, total: departments.length } });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const department = await teamDepartmentsService.getTeamDepartmentById(req.params.id);
    res.json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

router.post(
  '/',
  requirePermission('team_departments:manage'),
  validateBody(createSchema),
  async (req: any, res, next) => {
    try {
      const department = await teamDepartmentsService.createTeamDepartment(req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'team_department',
        entityId: department.id,
        afterData: { name: department.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: department });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  requirePermission('team_departments:manage'),
  validateBody(updateSchema),
  async (req: any, res, next) => {
    try {
      const department = await teamDepartmentsService.updateTeamDepartment(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'team_department',
        entityId: department.id,
        afterData: { name: department.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: department });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/:id',
  requirePermission('team_departments:manage'),
  validateBody(updateSchema),
  async (req: any, res, next) => {
    try {
      const department = await teamDepartmentsService.updateTeamDepartment(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'team_department',
        entityId: department.id,
        afterData: { name: department.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: department });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  requirePermission('team_departments:manage'),
  async (req: any, res, next) => {
    try {
      await teamDepartmentsService.deleteTeamDepartment(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'team_department',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Team department deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
