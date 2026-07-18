import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as teamService from './team.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const socialLinkSchema = z.object({
  platform: z.string().min(1),
  url: z.string().url(),
});

const createTeamMemberSchema = z.object({
  name: z.string().min(1).max(255),
  role: z.string().max(100).optional(),
  specialty: z.string().max(100).optional(),
  bio: z.string().optional(),
  imageId: z.string().optional(),
  email: z.string().email(),
  phone: z.union([z.string().max(50), z.literal(''), z.null()]).optional(),
  department: z.string().max(100).optional(),
  departmentId: z.string().max(50).optional(),
  qualifications: z.string().optional(),
  yearsExperience: z.number().int().min(0).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  socialLinks: z.array(socialLinkSchema).optional(),
});

const updateTeamMemberSchema = createTeamMemberSchema.partial();

// Public endpoint
router.get('/', async (req, res, next) => {
  try {
    const { featured, published } = req.query;
    const members = await teamService.listTeamMembers({
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      published: published === 'true' ? true : published === 'false' ? false : undefined,
    });

    res.json({ success: true, data: members });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const member = await teamService.getTeamMemberById(req.params.id);
    res.json({ success: true, data: member });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

router.post(
  '/',
  requirePermission('team:create'),
  validateBody(createTeamMemberSchema),
  async (req: any, res, next) => {
    try {
      const member = await teamService.createTeamMember(req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'team_member',
        entityId: member.id,
        afterData: { name: member.name, role: member.role },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/:id',
  requirePermission('team:update'),
  validateBody(updateTeamMemberSchema),
  async (req: any, res, next) => {
    try {
      const member = await teamService.updateTeamMember(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'team_member',
        entityId: member.id,
        afterData: { name: member.name, role: member.role },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  requirePermission('team:update'),
  validateBody(updateTeamMemberSchema),
  async (req: any, res, next) => {
    try {
      const member = await teamService.updateTeamMember(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'team_member',
        entityId: member.id,
        afterData: { name: member.name, role: member.role },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  requirePermission('team:delete'),
  async (req: any, res, next) => {
    try {
      await teamService.deleteTeamMember(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'team_member',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Team member deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
