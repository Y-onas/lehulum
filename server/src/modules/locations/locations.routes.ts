import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';
import * as locationsService from './locations.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

const createLocationSchema = z.object({
  name: z.string().min(1).max(100),
  region: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  featured: z.boolean().optional(),
});

const updateLocationSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  region: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  featured: z.boolean().optional(),
});

// Public endpoint to list locations
router.get('/', async (req, res, next) => {
  try {
    const { featured } = req.query;
    const locations = await locationsService.listLocations({
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
    });
    res.json({ success: true, data: { items: locations, total: locations.length } });
  } catch (error) {
    next(error);
  }
});

// Protected routes
router.use(requireAuth);

// Get single location
router.get('/:id', async (req, res, next) => {
  try {
    const location = await locationsService.getLocationById(req.params.id);
    res.json({ success: true, data: location });
  } catch (error) {
    next(error);
  }
});

// Create location
router.post(
  '/',
  requirePermission('locations:manage'),
  validateBody(createLocationSchema),
  async (req: any, res, next) => {
    try {
      const location = await locationsService.createLocation(req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'created',
        entityType: 'location',
        entityId: location.id,
        afterData: { name: location.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.status(201).json({ success: true, data: location });
    } catch (error) {
      next(error);
    }
  }
);

// Update location
router.patch(
  '/:id',
  requirePermission('locations:manage'),
  validateBody(updateLocationSchema),
  async (req: any, res, next) => {
    try {
      const location = await locationsService.updateLocation(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'location',
        entityId: location.id,
        afterData: { name: location.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: location });
    } catch (error) {
      next(error);
    }
  }
);

// Update location (PUT alias for PATCH)
router.put(
  '/:id',
  requirePermission('locations:manage'),
  validateBody(updateLocationSchema),
  async (req: any, res, next) => {
    try {
      const location = await locationsService.updateLocation(req.params.id, req.body);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'updated',
        entityType: 'location',
        entityId: location.id,
        afterData: { name: location.name },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, data: location });
    } catch (error) {
      next(error);
    }
  }
);

// Delete location
router.delete(
  '/:id',
  requirePermission('locations:manage'),
  async (req: any, res, next) => {
    try {
      await locationsService.deleteLocation(req.params.id);

      await logAuditAction({
        actorId: req.user.userId,
        actorEmail: req.user.email,
        action: 'deleted',
        entityType: 'location',
        entityId: req.params.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      res.json({ success: true, message: 'Location deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
