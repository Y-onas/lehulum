import { Router } from 'express';
import { z } from 'zod';
import { fetchLinkPreview, fetchRemoteImage } from './link-preview.service.js';

const router = Router();

const querySchema = z.object({
  url: z.string().url().max(2000),
});

router.get('/', async (req, res, next) => {
  try {
    const { url } = querySchema.parse(req.query);
    const preview = await fetchLinkPreview(url);
    res.json({ success: true, data: preview });
  } catch (error) {
    next(error);
  }
});

router.get('/image', async (req, res, next) => {
  try {
    const { url } = querySchema.parse(req.query);
    const image = await fetchRemoteImage(url);

    if (!image) {
      res.status(404).end();
      return;
    }

    res.setHeader('Content-Type', image.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(image.buffer);
  } catch (error) {
    next(error);
  }
});

export default router;
