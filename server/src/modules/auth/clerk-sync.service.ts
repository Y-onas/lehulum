import { Webhook } from 'svix';
import { query, queryOne } from '../../config/database.js';
import { validateEnv } from '../../config/env.js';
import { logger } from '../../config/logger.js';

const env = validateEnv();

export async function handleClerkWebhook(
  payload: string | Buffer,
  headers: Record<string, string | string[] | undefined>
) {
  const wh = new Webhook(env.CLERK_WEBHOOK_SECRET!);
  let evt;

  try {
    evt = wh.verify(payload, headers) as any;
  } catch (err) {
    logger.error('Clerk webhook verification failed:', err);
    throw new Error('Invalid webhook signature');
  }

  const { type, data } = evt;

  switch (type) {
    case 'user.created':
    case 'user.updated':
      await syncUser(data);
      break;

    case 'user.deleted':
      await deleteUser(data.id);
      break;

    default:
      logger.debug(`Unhandled webhook type: ${type}`);
  }

  return { success: true };
}

async function syncUser(clerkUser: any) {
  const email = clerkUser.email_addresses[0]?.email_address;
  const name = `${clerkUser.first_name || ''} ${clerkUser.last_name || ''}`.trim() || email;
  const avatarUrl = clerkUser.image_url;

  logger.info(`Syncing user: ${email}`);

  // Check if this is the super admin
  const isSuperAdmin = email === env.SUPER_ADMIN_EMAIL;

  // Check if user already exists
  const existing = await queryOne<any>(
    'SELECT id, role_id FROM admin_users WHERE clerk_user_id = $1',
    [clerkUser.id]
  );

  if (existing) {
    // Update existing user
    await query(
      `UPDATE admin_users 
       SET email = $1, name = $2, avatar_url = $3, updated_at = CURRENT_TIMESTAMP
       WHERE clerk_user_id = $4`,
      [email, name, avatarUrl, clerkUser.id]
    );
    
    logger.info(`✓ Updated existing user: ${email}`);
  } else {
    // Only create new admin if they are the super admin
    if (!isSuperAdmin) {
      logger.warn(`User ${email} is not authorized (not super admin)`);
      return;
    }

    // Create super admin
    const userId = `u-${Date.now()}`;
    await query(
      `INSERT INTO admin_users 
       (id, clerk_user_id, email, name, avatar_url, role_id, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)`,
      [userId, clerkUser.id, email, name, avatarUrl, 'super_admin', 'active']
    );

    logger.info(`✓ Created super admin: ${email}`);
  }
}

async function deleteUser(clerkUserId: string) {
  await query(
    `UPDATE admin_users 
     SET status = 'deleted', updated_at = CURRENT_TIMESTAMP 
     WHERE clerk_user_id = $1`,
    [clerkUserId]
  );

  logger.info(`✓ Marked user as deleted: ${clerkUserId}`);
}
