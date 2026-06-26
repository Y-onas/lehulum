import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function getAdminByClerkId(clerkUserId: string) {
  return await queryOne(
    `SELECT 
      au.id, au.clerk_user_id, au.email, au.name, au.avatar_url,
      au.role_id, r.name as role_name, au.status, au.last_login_at,
      au.created_at, au.updated_at
    FROM admin_users au
    LEFT JOIN roles r ON au.role_id = r.id
    WHERE au.clerk_user_id = $1 AND au.status != 'deleted'`,
    [clerkUserId]
  );
}

export async function getAdminByEmail(email: string) {
  return await queryOne(
    `SELECT 
      au.id, au.clerk_user_id, au.email, au.name, au.avatar_url,
      au.role_id, r.name as role_name, au.status, au.last_login_at,
      au.created_at, au.updated_at
    FROM admin_users au
    LEFT JOIN roles r ON au.role_id = r.id
    WHERE LOWER(au.email) = LOWER($1) AND au.status != 'deleted'`,
    [email]
  );
}

export async function getRolePermissions(roleId: string): Promise<string[]> {
  const perms = await queryOne<{ permissions: string[] }>(
    `SELECT ARRAY_AGG(p.id) as permissions
     FROM role_permissions rp
     JOIN permissions p ON rp.permission_id = p.id
     WHERE rp.role_id = $1`,
    [roleId]
  );

  return perms?.permissions || [];
}

export async function bindAdminToClerkUser(adminId: string, clerkUserId: string) {
  const existing = await queryOne<{ id: string }>(
    'SELECT id FROM admin_users WHERE clerk_user_id = $1 AND id != $2 AND status != $3',
    [clerkUserId, adminId, 'deleted']
  );

  if (existing) {
    throw new ApiError(400, 'This Clerk account is already linked to another admin user');
  }

  await query(
    `UPDATE admin_users
     SET clerk_user_id = $1, status = 'active', updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [clerkUserId, adminId]
  );

  return await getAdminUser(adminId);
}

export async function createAdmin(data: {
  id: string;
  clerk_user_id: string;
  email: string;
  name: string;
  avatar_url?: string;
  role_id: string;
}) {
  return await query(
    `INSERT INTO admin_users 
     (id, clerk_user_id, email, name, avatar_url, role_id, status, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
     RETURNING *`,
    [data.id, data.clerk_user_id, data.email, data.name, data.avatar_url || null, data.role_id]
  );
}

export async function listRoles() {
  return await query(
    `SELECT id, name, description
     FROM roles
     ORDER BY name ASC`
  );
}

export async function canDeleteAdmin(adminId: string, actorRoleId: string): Promise<{can: boolean; reason?: string}> {
  const target = await queryOne<any>(
    'SELECT role_id, status FROM admin_users WHERE id = $1',
    [adminId]
  );

  if (!target) {
    return { can: false, reason: 'Admin user not found' };
  }

  // Check if deleting the last super admin
  if (target.role_id === 'super_admin') {
    const superAdminCount = await queryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM admin_users 
       WHERE role_id = 'super_admin' AND status = 'active'`,
      []
    );

    if (superAdminCount && superAdminCount.count <= 1) {
      return { 
        can: false, 
        reason: 'Cannot delete the last super admin. Assign another super admin first.'
      };
    }
  }

  return { can: true };
}

export async function listAdminUsers() {
  return await query(
    `SELECT 
      au.id, au.clerk_user_id, au.email, au.name, au.avatar_url,
      au.role_id, r.name as role_name, au.status, au.last_login_at,
      au.created_at, au.updated_at
    FROM admin_users au
    LEFT JOIN roles r ON au.role_id = r.id
    WHERE au.status != 'deleted'
    ORDER BY au.created_at DESC`
  );
}

export async function createAdminUser(data: {
  name: string;
  email: string;
  roleId: string;
  actorId: string;
  clerkUserId?: string;
}) {
  const roleExists = await queryOne('SELECT id FROM roles WHERE id = $1', [data.roleId]);
  if (!roleExists) {
    throw new ApiError(400, 'Invalid role');
  }

  // Allow re-granting an email that was previously soft-deleted
  await query(
    'DELETE FROM admin_users WHERE LOWER(email) = LOWER($1) AND status = $2',
    [data.email, 'deleted']
  );

  const existing = await queryOne<{ id: string }>(
    'SELECT id FROM admin_users WHERE LOWER(email) = LOWER($1)',
    [data.email]
  );

  if (existing) {
    throw new ApiError(400, 'An admin user with this email already exists');
  }

  const userId = `u-${Date.now()}`;
  const resolvedClerkUserId =
    data.clerkUserId?.trim() || `pending-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  await query(
    `INSERT INTO admin_users
     (id, clerk_user_id, email, name, role_id, status, created_by, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
    [userId, resolvedClerkUserId, data.email.toLowerCase(), data.name, data.roleId, 'active', data.actorId]
  );

  return await getAdminUser(userId);
}

export async function getAdminUser(id: string) {
  return await queryOne(
    `SELECT 
      au.id, au.clerk_user_id, au.email, au.name, au.avatar_url,
      au.role_id, r.name as role_name, au.status, au.last_login_at,
      au.created_at, au.updated_at
    FROM admin_users au
    LEFT JOIN roles r ON au.role_id = r.id
    WHERE au.id = $1 AND au.status != 'deleted'`,
    [id]
  );
}

export async function updateAdminUser(
  adminId: string,
  updates: {
    name?: string;
    roleId?: string;
    status?: 'active' | 'invited' | 'suspended';
  },
  actorId: string
) {
  const admin = await queryOne<any>(
    'SELECT id, role_id, status FROM admin_users WHERE id = $1 AND status != $2',
    [adminId, 'deleted']
  );
  if (!admin) {
    throw new ApiError(404, 'Admin user not found');
  }

  if (updates.roleId) {
    const roleExists = await queryOne('SELECT id FROM roles WHERE id = $1', [updates.roleId]);
    if (!roleExists) {
      throw new ApiError(400, 'Invalid role');
    }
  }

  const nextRole = updates.roleId || admin.role_id;
  const nextStatus = updates.status || admin.status;

  // Prevent removing or suspending the last active super admin.
  const reducingSuperAdminAccess =
    admin.role_id === 'super_admin' && (nextRole !== 'super_admin' || nextStatus !== 'active');

  if (reducingSuperAdminAccess) {
    const superAdminCount = await queryOne<{ count: number }>(
      `SELECT COUNT(*) as count
       FROM admin_users
       WHERE role_id = 'super_admin' AND status = 'active'`
    );

    if (superAdminCount && Number(superAdminCount.count) <= 1) {
      throw new ApiError(400, 'Cannot modify the last active super admin');
    }
  }

  await query(
    `UPDATE admin_users
     SET
       name = COALESCE($1, name),
       role_id = COALESCE($2, role_id),
       status = COALESCE($3, status),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $4`,
    [updates.name?.trim() || null, updates.roleId || null, updates.status || null, adminId]
  );

  return await getAdminUser(adminId);
}

export async function updateAdminRole(adminId: string, roleId: string, actorId: string) {
  // Verify role exists
  const roleExists = await queryOne('SELECT id FROM roles WHERE id = $1', [roleId]);
  if (!roleExists) {
    throw new ApiError(400, 'Invalid role');
  }

  const admin = await queryOne<any>('SELECT role_id FROM admin_users WHERE id = $1', [adminId]);
  if (!admin) {
    throw new ApiError(404, 'Admin user not found');
  }

  // Check if this is the last super admin
  if (admin.role_id === 'super_admin' && roleId !== 'super_admin') {
    const superAdminCount = await queryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM admin_users 
       WHERE role_id = 'super_admin' AND status = 'active'`
    );

    if (superAdminCount && superAdminCount.count <= 1) {
      throw new ApiError(400, 'Cannot change role of the last super admin');
    }
  }

  await query(
    'UPDATE admin_users SET role_id = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
    [roleId, adminId]
  );

  return await getAdminUser(adminId);
}

export async function suspendAdmin(adminId: string, actorId: string) {
  const admin = await queryOne<any>('SELECT role_id FROM admin_users WHERE id = $1', [adminId]);
  if (!admin) {
    throw new ApiError(404, 'Admin user not found');
  }

  // Check if this is the last super admin
  if (admin.role_id === 'super_admin') {
    const superAdminCount = await queryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM admin_users 
       WHERE role_id = 'super_admin' AND status = 'active'`
    );

    if (superAdminCount && superAdminCount.count <= 1) {
      throw new ApiError(400, 'Cannot suspend the last super admin');
    }
  }

  await query(
    'UPDATE admin_users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
    ['suspended', adminId]
  );

  return await getAdminUser(adminId);
}

export async function deleteAdmin(adminId: string, actorId: string) {
  const check = await canDeleteAdmin(adminId, actorId);
  
  if (!check.can) {
    throw new ApiError(400, check.reason || 'Cannot delete admin');
  }

  // Keep audit log rows but drop the FK so the admin row can be removed
  await query(
    'UPDATE audit_logs SET actor_id = NULL WHERE actor_id = $1',
    [adminId]
  );

  const deleted = await queryOne<{ id: string }>(
    'DELETE FROM admin_users WHERE id = $1 RETURNING id',
    [adminId]
  );

  if (!deleted) {
    throw new ApiError(404, 'Admin user not found');
  }

  return { success: true };
}
