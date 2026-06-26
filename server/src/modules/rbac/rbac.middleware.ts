import { Response, NextFunction } from 'express';
import { AuthRequest } from '../auth/auth.middleware.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export function requirePermission(...permissions: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError(401, 'Not authenticated'));
    }

    // Super admin has all permissions
    if (req.user.roleId === 'super_admin') {
      return next();
    }

    // Check if user has any of the required permissions
    const hasPermission = permissions.some(perm => 
      req.user!.permissions.includes(perm)
    );

    if (!hasPermission) {
      return next(new ApiError(403, 'Insufficient permissions'));
    }

    next();
  };
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError(401, 'Not authenticated'));
    }

    if (!roles.includes(req.user.roleId)) {
      return next(new ApiError(403, 'Insufficient role'));
    }

    next();
  };
}
