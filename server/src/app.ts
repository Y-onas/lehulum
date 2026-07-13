import express from 'express';
import path from 'path';
import fs from 'fs';
import { getCorsMiddleware } from './config/cors.js';
import { errorHandler } from './shared/middleware/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import adminUsersRoutes from './modules/admin-users/admin-users.routes.js';
import mediaRoutes from './modules/media/media.routes.js';
import videosRoutes from './modules/videos/videos.routes.js';
import articlesRoutes from './modules/articles/articles.routes.js';
import topicsRoutes from './modules/topics/topics.routes.js';
import locationsRoutes from './modules/locations/locations.routes.js';
import campaignsRoutes from './modules/campaigns/campaigns.routes.js';
import worksRoutes from './modules/works/works.routes.js';
import donationPackagesRoutes from './modules/donation-packages/donation-packages.routes.js';
import teamRoutes from './modules/team/team.routes.js';
import teamDepartmentsRoutes from './modules/team-departments/team-departments.routes.js';
import contactRoutes from './modules/contact/contact.routes.js';
import outreachRoutes from './modules/outreach-requests/outreach-requests.routes.js';
import siteSettingsRoutes from './modules/site-settings/site-settings.routes.js';
import auditLogsRoutes from './modules/audit-logs/audit-logs.routes.js';
import storiesRoutes from './modules/stories/stories.routes.js';
import teleHealthRoutes from './modules/section-posts/tele-health.routes.js';
import researchRoutes from './modules/section-posts/research.routes.js';
import faqRoutes from './modules/faq/faq.routes.js';
import partnersRoutes from './modules/partners/partners.routes.js';
import linkPreviewRoutes from './modules/link-preview/link-preview.routes.js';
import paymentsRoutes from './modules/payments/payments.routes.js';

const clientDist = path.resolve(process.cwd(), 'dist');

export function createApp() {
  const app = express();

  // Clerk webhooks need the raw body for Svix signature verification
  app.use('/api/auth/webhooks/clerk', express.raw({ type: 'application/json' }));

  // Middleware — capture raw body for payment webhooks
  app.use(
    express.json({
      limit: '10mb',
      verify(req: express.Request & { rawBody?: string }, _res, buf) {
        if (req.originalUrl?.startsWith('/api/payments/chapa/webhook')) {
          req.rawBody = buf.toString('utf8');
        }
      },
    })
  );
  app.use(express.urlencoded({ extended: true }));
  app.use(getCorsMiddleware());

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminUsersRoutes); // Changed from /api/admin-users to /api/admin
  app.use('/api/media', mediaRoutes);
  app.use('/api/videos', videosRoutes);
  app.use('/api/articles', articlesRoutes);
  app.use('/api/topics', topicsRoutes);
  app.use('/api/locations', locationsRoutes);
  app.use('/api/campaigns', campaignsRoutes);
  app.use('/api/works', worksRoutes);
  app.use('/api/donation-packages', donationPackagesRoutes);
  app.use('/api/team', teamRoutes);
  app.use('/api/team-departments', teamDepartmentsRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/outreach-requests', outreachRoutes);
  app.use('/api/site-settings', siteSettingsRoutes);
  app.use('/api/audit-logs', auditLogsRoutes);
  app.use('/api/stories', storiesRoutes);
  app.use('/api/tele-health', teleHealthRoutes);
  app.use('/api/research', researchRoutes);
  app.use('/api/faq', faqRoutes);
  app.use('/api/partners', partnersRoutes);
  app.use('/api/link-preview', linkPreviewRoutes);
  app.use('/api/payments', paymentsRoutes);

  // Production: serve Vite build (same Render service as API)
  if (process.env.NODE_ENV === 'production' && fs.existsSync(clientDist)) {
    app.use(
      express.static(clientDist, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          } else if (/\.(webp|avif|png|jpe?g|gif|svg|ico|woff2?)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  // Error handling
  app.use(errorHandler);

  return app;
}
