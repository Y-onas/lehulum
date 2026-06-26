import { query, queryOne } from '../../config/database.js';
import { validateEnv } from '../../config/env.js';
import { logger } from '../../config/logger.js';

export async function ensureSuperAdmin() {
  const env = validateEnv();
  
  logger.info('Checking super admin...');

  // Check if super admin role exists
  const role = await queryOne('SELECT id FROM roles WHERE id = $1', ['super_admin']);
  if (!role) {
    logger.warn('Super admin role not found. Run seed-roles-permissions first.');
    return;
  }

  // Check if super admin email is already registered
  const existing = await queryOne(
    'SELECT id FROM admin_users WHERE email = $1',
    [env.SUPER_ADMIN_EMAIL]
  );

  if (existing) {
    logger.info(`✓ Super admin already exists: ${env.SUPER_ADMIN_EMAIL}`);
    return;
  }

  // Note: Super admin will be created automatically via Clerk webhook
  // when they first sign in
  logger.info(`✓ Super admin email configured: ${env.SUPER_ADMIN_EMAIL}`);
  logger.info('  Super admin will be auto-created on first Clerk sign-in');
}
