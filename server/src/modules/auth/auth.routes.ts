import { Router } from 'express';
import { requireAuth } from './auth.middleware.js';
import { handleClerkWebhook } from './clerk-sync.service.js';
import { logger } from '../../config/logger.js';

const router = Router();

// Get current user info
router.get('/me', requireAuth, async (req: any, res) => {
  res.json({
    success: true,
    data: req.user,
  });
});

// Clerk webhook endpoint (body parsed as raw Buffer in app.ts for Svix verification)
router.post('/webhooks/clerk', async (req, res, next) => {
  try {
    const svixHeaders = {
      'svix-id': req.headers['svix-id'] as string,
      'svix-timestamp': req.headers['svix-timestamp'] as string,
      'svix-signature': req.headers['svix-signature'] as string,
    };

    await handleClerkWebhook(req.body, svixHeaders);

    res.json({ success: true });
  } catch (error) {
    logger.error('Clerk webhook error:', error);
    next(error);
  }
});

export default router;
