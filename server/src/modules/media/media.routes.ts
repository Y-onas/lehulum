import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import * as mediaService from './media.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(requireAuth);

// List media
router.get('/', async (req, res, next) => {
  try {
    const { folder, tags, limit = '20', offset = '0' } = req.query;
    
    const media = await mediaService.listMedia({
      folder: folder as string,
      tags: tags ? (tags as string).split(',') : undefined,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string),
    });

    res.json({ success: true, data: media });
  } catch (error) {
    next(error);
  }
});

// Get single media item
router.get('/:id', async (req, res, next) => {
  try {
    const media = await mediaService.getMediaById(req.params.id);
    res.json({ success: true, data: media });
  } catch (error) {
    next(error);
  }
});

// Upload media
router.post('/', requirePermission('media:upload'), upload.single('file'), async (req: any, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file provided' });
    }

    const { altText, caption, credit, folder, tags } = req.body;

    const media = await mediaService.createMediaAsset(req.file, {
      altText,
      caption,
      credit,
      folder,
      tags: tags ? tags.split(',') : [],
      uploadedBy: req.user.userId,
    });

    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'uploaded',
      entityType: 'media',
      entityId: media.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({ success: true, data: media });
  } catch (error) {
    next(error);
  }
});

// Update media metadata
router.patch('/:id', requirePermission('media:update'), async (req: any, res, next) => {
  try {
    const { altText, caption, credit, tags } = req.body;

    const updated = await mediaService.updateMedia(req.params.id, {
      altText,
      caption,
      credit,
      tags: tags ? tags.split(',') : undefined,
    });

    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'updated',
      entityType: 'media',
      entityId: req.params.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

// Delete media
router.delete('/:id', requirePermission('media:delete'), async (req: any, res, next) => {
  try {
    await mediaService.deleteMedia(req.params.id);

    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'deleted',
      entityType: 'media',
      entityId: req.params.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({ success: true, message: 'Media deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
