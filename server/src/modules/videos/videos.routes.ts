import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import * as videosService from './videos.service.js';
import { parseVideoUrl } from './video-url.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const createVideoSchema = z.object({
  youtubeUrl: z.string().url().max(2000),
  title: z.string().max(500).optional(),
  description: z.string().max(5000).optional(),
  caption: z.string().max(2000).optional(),
  category: z.string().max(100).optional(),
  locationId: z.string().max(50).nullable().optional(),
  consentConfirmed: z.boolean().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

const updateVideoSchema = z.object({
  title: z.string().max(500).optional(),
  description: z.string().max(5000).optional(),
  caption: z.string().max(2000).optional(),
  category: z.string().max(100).optional(),
  locationId: z.string().max(50).nullable().optional(),
  consentConfirmed: z.boolean().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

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

// Public list — published videos that are standalone or still linked to content
router.get('/tiktok-thumbnail/:id', async (req, res, next) => {
  try {
    const thumbnailUrl = await videosService.resolveTikTokThumbnail(String(req.params.id));
    if (!thumbnailUrl) {
      return res.status(404).json({ success: false, error: 'TikTok thumbnail not available' });
    }

    res.set('Cache-Control', 'public, max-age=3600');
    return res.redirect(302, thumbnailUrl);
  } catch (error) {
    return next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { featured, category, limit = '100', offset = '0' } = req.query;

    const videos = await videosService.listPublicVideos({
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      category: category as string,
      limit: parseInt(limit as string, 10),
      offset: parseInt(offset as string, 10),
    });

    return res.json({ success: true, data: videos });
  } catch (error) {
    return next(error);
  }
});

router.use(requireAuth);

// Admin list — all videos with source links
router.get('/manage', requirePermission('videos:create', 'videos:update', 'videos:delete'), async (req, res, next) => {
  try {
    const { published, featured, category, limit = '200', offset = '0' } = req.query;

    const videos = await videosService.listAdminVideos({
      published: published === 'true' ? true : published === 'false' ? false : undefined,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      category: category as string,
      limit: parseInt(limit as string, 10),
      offset: parseInt(offset as string, 10),
    });

    res.json({ success: true, data: videos });
  } catch (error) {
    next(error);
  }
});

// Create standalone video
router.post('/', requirePermission('videos:create'), async (req: any, res, next) => {
  try {
    const body = createVideoSchema.parse(req.body);
    const video = await videosService.createVideo({
      ...body,
      locationId: body.locationId ?? undefined,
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

// Update standalone video only
router.patch('/:id', requirePermission('videos:update'), async (req: any, res, next) => {
  try {
    const body = updateVideoSchema.parse(req.body);
    const updated = await videosService.updateVideo(req.params.id, body);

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

// Delete standalone video only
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
