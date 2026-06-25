import { config } from 'dotenv';

// Load environment variables from .env (Render injects vars in production)
config({ path: '.env' });

import { createApp } from './app.js';
import { validateEnv } from './config/env.js';
import { logger } from './config/logger.js';
import { pool } from './config/database.js';
import { runMigrations } from './db/migrate.js';
import { seedRolesAndPermissions } from './db/seeds/seed-roles-permissions.js';
import { ensureSuperAdmin } from './db/seeds/seed-super-admin.js';

async function startServer() {
  try {
    const env = validateEnv();
    logger.info('Environment variables validated');

    const app = createApp();
    const port = parseInt(env.PORT);

    app.listen(port, () => {
      logger.info(`\n🚀 Server running on port ${port}`);
      logger.info(`   Health: http://localhost:${port}/health`);
      logger.info(`   API: http://localhost:${port}/api`);
      logger.info(`   Environment: ${env.NODE_ENV}\n`);
    });

    try {
      await pool.query('SELECT NOW()');
      logger.info('✓ Database connected');
    } catch (error) {
      logger.error('Database connection failed:', error);
      process.exit(1);
    }

    await runMigrations();
    await seedRolesAndPermissions();
    await ensureSuperAdmin();
    logger.info('✓ Database migrations and seeds complete');

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('SIGTERM received, closing server...');
      await pool.end();
      process.exit(0);
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
