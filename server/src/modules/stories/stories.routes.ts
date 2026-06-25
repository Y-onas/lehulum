import { Router } from 'express';
import { StoriesService } from './stories.service.js';
import { validateBody, validateQuery } from '../../shared/middleware/validate.middleware.js';
import { createStorySchema, updateStorySchema, storyQuerySchema } from './stories.validation.js';
import { requireAuth, AuthRequest } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';

const router = Router();
const storiesService = new StoriesService();

// Public routes
router.get('/public', async (req, res, next) => {
  try {
    const params = storyQuerySchema.parse({
      ...req.query,
      status: 'published',
      includeDeleted: false
    });
    const result = await storiesService.listStories(params);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

router.get('/public/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug);
    const story = await storiesService.getStory(slug, false);
    if (story.status !== 'published') {
      res.status(404).json({ success: false, error: 'Story not found' });
      return;
    }
    res.json({ success: true, data: story });
  } catch (error) {
    next(error);
  }
});

// Get story types (public)
router.get('/types', async (req, res, next) => {
  try {
    const types = await storiesService.getStoryTypes();
    res.json({ success: true, data: types });
  } catch (error) {
    next(error);
  }
});

// Admin routes - require authentication
router.use(requireAuth);

// Story type CRUD (admin)
router.post('/types', requirePermission('stories.update'), async (req, res, next) => {
  try {
    const { name, slug, description, icon } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, error: 'name is required' });
    }

    const created = await storiesService.createStoryType({
      name: String(name),
      slug: slug ? String(slug) : undefined,
      description: description ? String(description) : undefined,
      icon: icon ? String(icon) : undefined,
    });

    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    return next(error);
  }
});

router.put('/types/:id', requirePermission('stories.update'), async (req, res, next) => {
  try {
    const { name, slug, description, icon } = req.body || {};
    const updated = await storiesService.updateStoryType(String(req.params.id), {
      name: name ? String(name) : undefined,
      slug: slug ? String(slug) : undefined,
      description: description !== undefined ? String(description) : undefined,
      icon: icon !== undefined ? String(icon) : undefined,
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
});

router.delete('/types/:id', requirePermission('stories.update'), async (req, res, next) => {
  try {
    await storiesService.deleteStoryType(String(req.params.id));
    return res.json({ success: true, message: 'Story type deleted' });
  } catch (error) {
    return next(error);
  }
});

// List stories (admin)
router.get('/', requirePermission('stories.read'), async (req: AuthRequest, res, next) => {
  try {
    const params = storyQuerySchema.parse(req.query);
    const result = await storiesService.listStories(params, req.user?.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// Get single story (admin)
router.get('/:id', requirePermission('stories.read'), async (req, res, next) => {
  try {
    const id = String(req.params.id);
    const includeDeleted = req.query.includeDeleted === 'true';
    const story = await storiesService.getStory(id, includeDeleted);
    res.json({ success: true, data: story });
  } catch (error) {
    next(error);
  }
});

// Create story
router.post(
  '/',
  requirePermission('stories.create'),
  validateBody(createStorySchema),
  async (req: AuthRequest, res, next) => {
    try {
      const story = await storiesService.createStory(req.body, req.user!.userId);
      res.status(201).json({ success: true, data: story });
    } catch (error) {
      next(error);
    }
  }
);

// Update story
router.put(
  '/:id',
  requirePermission('stories.update'),
  validateBody(updateStorySchema),
  async (req: AuthRequest, res, next) => {
    try {
      const id = String(req.params.id);
      const story = await storiesService.updateStory(id, req.body, req.user!.userId);
      res.json({ success: true, data: story });
    } catch (error) {
      next(error);
    }
  }
);

// Duplicate story
router.post(
  '/:id/duplicate',
  requirePermission('stories.create'),
  async (req: AuthRequest, res, next) => {
    try {
      const id = String(req.params.id);
      const story = await storiesService.duplicateStory(id, req.user!.userId);
      res.status(201).json({ success: true, data: story });
    } catch (error) {
      next(error);
    }
  }
);

// Soft delete story (move to trash)
router.delete(
  '/:id',
  requirePermission('stories.delete'),
  async (req, res, next) => {
    try {
      const id = String(req.params.id);
      await storiesService.deleteStory(id);
      res.json({ success: true, message: 'Story moved to trash' });
    } catch (error) {
      next(error);
    }
  }
);

// Restore story from trash
router.post(
  '/:id/restore',
  requirePermission('stories.update'),
  async (req, res, next) => {
    try {
      const id = String(req.params.id);
      const story = await storiesService.restoreStory(id);
      res.json({ success: true, data: story });
    } catch (error) {
      next(error);
    }
  }
);

// Permanently delete story
router.delete(
  '/:id/permanent',
  requirePermission('stories.delete'),
  async (req, res, next) => {
    try {
      const id = String(req.params.id);
      await storiesService.permanentlyDeleteStory(id);
      res.json({ success: true, message: 'Story permanently deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
