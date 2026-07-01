import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import * as videosService from './videos.service.js';
import { parseVideoUrl } from './video-url.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

// Parse YouTube or TikTok URL (public endpoint for preview)
router.post('/parse-youtube-url', async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ success: false, error: 'URL is required' });
    }

    const parsed = parseVideoUrl(url);
    return res.json({
      success: true,
      data: {
        platform: parsed.platform,
        videoId: parsed.videoId,
        thumbnailUrl: parsed.thumbnailUrl,
        embedUrl: parsed.embedUrl,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// Public list videos
router.get('/', async (req, res, next) => {
  try {
    const { featured, category, limit = '20', offset = '0' } = req.query;

    const videos = await videosService.listVideos({
      published: true,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      category: category as string,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string),
    });

    return res.json({ success: true, data: videos });
  } catch (error) {
    return next(error);
  }
});

router.use(requireAuth);

// Create video
router.post('/', requirePermission('videos:create'), async (req: any, res, next) => {
  try {
    const video = await videosService.createVideo({
      ...req.body,
      createdBy: req.user.userId,
    });

    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'created',
      entityType: 'video',
      entityId: video.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({ success: true, data: video });
  } catch (error) {
    next(error);
  }
});

// Update video
router.patch('/:id', requirePermission('videos:update'), async (req: any, res, next) => {
  try {
    const updated = await videosService.updateVideo(req.params.id, req.body);

    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'updated',
      entityType: 'video',
      entityId: req.params.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

// Delete video
router.delete('/:id', requirePermission('videos:delete'), async (req: any, res, next) => {
  try {
    await videosService.deleteVideo(req.params.id);

    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'deleted',
      entityType: 'video',
      entityId: req.params.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({ success: true, message: 'Video deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
