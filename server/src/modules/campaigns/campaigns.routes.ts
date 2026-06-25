import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as campaignsService from './campaigns.service.js';
import * as validation from './campaigns.validation.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';
import { getLimitOffsetParams } from '../../shared/utils/pagination.js';

const router = Router();

// Public endpoint to list campaigns
router.get('/', async (req, res, next) => {
  try {
    const { status, featured, locationId } = req.query;
    const { limit, offset } = getLimitOffsetParams(req.query);

    const campaigns = await campaignsService.listCampaigns({
      status: status as string,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      locationId: locationId as string,
      limit,
      offset,
    });

    res.json({ success: true, data: campaigns });
  } catch (error) {
    next(error);
  }
});

// Public endpoint to get single campaign
router.get('/:id', async (req, res, next) => {
  try {
    const campaign = await campaignsService.getCampaignById(req.params.id);
    res.json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
});

router.use(requireAuth);

// Create campaign
router.post(
  '/',
  requirePermission('campaigns:create'),
  validateBody(validation.createCampaignSchema),
  async (req: any, res, next) => {
    try {
      const campaign = await campaignsService.createCampaign(req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'campaign',
        entityId: campaign.id,
        afterData: { title: campaign.title, status: campaign.status },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: campaign });
    } catch (error) {
      next(error);
    }
  }
);

// Update campaign
router.patch(
  '/:id',
  requirePermission('campaigns:update'),
  validateBody(validation.updateCampaignSchema),
  async (req: any, res, next) => {
    try {
      const campaign = await campaignsService.updateCampaign(req.params.id, req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'campaign',
        entityId: campaign.id,
        afterData: { title: campaign.title, status: campaign.status },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: campaign });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  requirePermission('campaigns:update'),
  validateBody(validation.updateCampaignSchema),
  async (req: any, res, next) => {
    try {
      const campaign = await campaignsService.updateCampaign(req.params.id, req.body, req.user.userId);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'campaign',
        entityId: campaign.id,
        afterData: { title: campaign.title, status: campaign.status },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: campaign });
    } catch (error) {
      next(error);
    }
  }
);

// Delete campaign
router.delete(
  '/:id',
  requirePermission('campaigns:delete'),
  async (req: any, res, next) => {
    try {
      await campaignsService.deleteCampaign(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'campaign',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Campaign deleted' });
    } catch (error) {
      next(error);
    }
  }
);

// Add campaign block
router.post(
  '/:id/blocks',
  requirePermission('campaigns:update'),
  validateBody(validation.createCampaignBlockSchema),
  async (req: any, res, next) => {
    try {
      const block = await campaignsService.addCampaignBlock(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'added_block',
        entityType: 'campaign',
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

export default router;
