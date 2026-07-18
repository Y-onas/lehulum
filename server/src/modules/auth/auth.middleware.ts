import { Request, Response, NextFunction } from 'express';
import { clerkClient } from '@clerk/clerk-sdk-node';
import { queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import { logger } from '../../config/logger.js';
import { bindAdminToClerkUser, getAdminByEmail } from '../admin-users/admin-users.service.js';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    clerkUserId: string;
    email: string;
    name: string;
    roleId: string;
    permissions: string[];
  };
}

export interface ClerkAuthRequest extends Request {
  clerkUser?: {
    clerkUserId: string;
    email?: string;
    firstName?: string | null;
    lastName?: string | null;
    imageUrl?: string | null;
  };
}

function logClerkAuthFailure(error: unknown, path: string) {
  const reason = typeof error === 'object' && error !== null && 'reason' in error
    ? String((error as { reason?: string }).reason)
    : undefined;

  if (reason === 'token-expired') {
    logger.warn('Clerk token expired', { path });
    return;
  }

  logger.error('Clerk token verification failed:', error);
}

export async function requireClerkAuth(
  req: ClerkAuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new ApiError(401, 'No authorization token provided');
    }

    const token = authHeader.substring(7);

    let verified;
    try {
      verified = await clerkClient.verifyToken(token);
    } catch (error) {
      logClerkAuthFailure(error, req.path);
      throw new ApiError(401, 'Invalid or expired token');
    }

    const clerkProfile = await clerkClient.users.getUser(verified.sub);
    const email = clerkProfile.emailAddresses
      .find((entry) => entry.id === clerkProfile.primaryEmailAddressId)
      ?.emailAddress?.toLowerCase();

    req.clerkUser = {
      clerkUserId: verified.sub,
      email,
      firstName: clerkProfile.firstName,
      lastName: clerkProfile.lastName,
      imageUrl: clerkProfile.imageUrl,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new ApiError(401, 'No authorization token provided');
    }

    const token = authHeader.substring(7);
    
    // Verify Clerk session token
    let clerkUser;
    try {
      clerkUser = await clerkClient.verifyToken(token);
    } catch (error) {
      logClerkAuthFailure(error, req.path);
      throw new ApiError(401, 'Invalid or expired token');
    }

    // Find admin user in database (by Clerk ID, or bind email-granted access on first API call)
    let adminUser = await queryOne<any>(
      `SELECT 
        au.id, au.clerk_user_id, au.email, au.name, au.role_id, au.status,
        r.name as role_name
      FROM admin_users au
      JOIN roles r ON au.role_id = r.id
      WHERE au.clerk_user_id = $1`,
      [clerkUser.sub]
    );

    if (!adminUser) {
      const clerkProfile = await clerkClient.users.getUser(clerkUser.sub);
      const email = clerkProfile.emailAddresses.find(
        (entry) => entry.id === clerkProfile.primaryEmailAddressId
      )?.emailAddress?.toLowerCase();

      if (email) {
        const grantedAdmin = await getAdminByEmail(email);
        if (grantedAdmin && grantedAdmin.status !== 'suspended' && grantedAdmin.status !== 'deleted') {
          adminUser = await bindAdminToClerkUser(grantedAdmin.id, clerkUser.sub);
        }
      }
    }

    if (!adminUser) {
      throw new ApiError(403, 'User not authorized to access this system');
    }

    if (adminUser.status !== 'active') {
      throw new ApiError(403, `Account is ${adminUser.status}`);
    }

    // Get user permissions
    const permissions = await getUserPermissions(adminUser.role_id);

    // Attach user context to request
    req.user = {
      userId: adminUser.id,
      clerkUserId: adminUser.clerk_user_id,
      email: adminUser.email,
      name: adminUser.name,
      roleId: adminUser.role_id,
      permissions,
    };

    // Update last login
    await queryOne(
      'UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
      [adminUser.id]
    );

    next();
  } catch (error) {
    next(error);
  }
}

async function getUserPermissions(roleId: string): Promise<string[]> {
  const perms = await queryOne<{ permissions: string[] }>(
    `SELECT ARRAY_AGG(p.id) as permissions
     FROM role_permissions rp
     JOIN permissions p ON rp.permission_id = p.id
     WHERE rp.role_id = $1`,
    [roleId]
  );

  return perms?.permissions || [];
}
