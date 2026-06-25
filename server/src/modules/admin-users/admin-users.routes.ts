import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { requirePermission } from '../rbac/rbac.middleware.js';
import { validateEnv } from '../../config/env.js';
import * as adminService from './admin-users.service.js';
import { logAuditAction } from '../audit-logs/audit-logs.service.js';

const router = Router();

// Public endpoint - check if user has admin access (no auth required, just Clerk user ID)
router.get('/me', async (req, res, next) => {
  try {
    const clerkUserId = req.headers['x-clerk-user-id'] as string;
    
    console.log('[/admin/me] Request received with Clerk User ID:', clerkUserId);
    
    if (!clerkUserId) {
      console.log('[/admin/me] ❌ No Clerk User ID provided in header');
      return res.status(401).json({ success: false, error: 'No user ID provided' });
    }

    let admin = await adminService.getAdminByClerkId(clerkUserId);
    console.log('[/admin/me] Admin lookup result:', admin ? `Found: ${admin.email}` : 'Not found');
    
    // If admin doesn't exist, check if this is the super admin's first login
    if (!admin) {
      console.log('[/admin/me] Admin not in database, checking with Clerk API...');
      const superAdminEmail = validateEnv().SUPER_ADMIN_EMAIL;
      
      const clerkResponse = await fetch(`https://api.clerk.com/v1/users/${clerkUserId}`, {
        headers: {
          'Authorization': `Bearer ${process.env.CLERK_SECRET_KEY}`,
        }
      });
      
      if (!clerkResponse.ok) {
        console.log('[/admin/me] ❌ Failed to fetch from Clerk API:', clerkResponse.status);
        return res.status(500).json({ success: false, error: 'Failed to verify user with Clerk' });
      }
      
      const clerkUser: any = await clerkResponse.json();
      const email: string | undefined = clerkUser.email_addresses?.[0]?.email_address;
      console.log('[/admin/me] Clerk user email:', email);
      console.log('[/admin/me] Super admin email from env:', superAdminEmail);

      if (!email) {
        return res.status(400).json({ success: false, error: 'Clerk user email not found' });
      }

      const grantedAdmin = await adminService.getAdminByEmail(email);
      if (grantedAdmin) {
        if (grantedAdmin.status === 'suspended') {
          return res.status(403).json({ success: false, error: 'Admin account is suspended' });
        }

        console.log('[/admin/me] Found granted admin access by email, binding Clerk User ID');
        admin = await adminService.bindAdminToClerkUser(grantedAdmin.id, clerkUserId);
      }
      
      const isSuperAdmin = email === superAdminEmail;
      console.log('[/admin/me] Is super admin?', isSuperAdmin);
      
      if (!admin && isSuperAdmin) {
        console.log('[/admin/me] ✅ Creating super admin account...');
        
        // Auto-create super admin on first login
        const name = `${clerkUser.first_name || ''} ${clerkUser.last_name || ''}`.trim() || email;
        const avatarUrl = clerkUser.image_url;
        const userId = `u-${Date.now()}`;
        
        await adminService.createAdmin({
          id: userId,
          clerk_user_id: clerkUserId,
          email,
          name,
          avatar_url: avatarUrl,
          role_id: 'super_admin',
        });
        
        console.log('[/admin/me] ✅ Super admin created successfully');
        
        // Fetch the newly created admin
        admin = await adminService.getAdminByClerkId(clerkUserId);
      } else if (!admin) {
        console.log('[/admin/me] ❌ User email does not match super admin email');
        return res.status(403).json({ 
          success: false, 
          error: 'User is not authorized as admin',
          debug: {
            userEmail: email,
            expectedEmail: superAdminEmail
          }
        });
      }
    }
    
    if (admin && admin.status === 'suspended') {
      console.log('[/admin/me] ❌ Admin account is suspended');
      return res.status(403).json({ success: false, error: 'Admin account is suspended' });
    }

    const permissions = await adminService.getRolePermissions(admin.role_id);
    const adminWithPermissions = { ...admin, permissions };

    console.log('[/admin/me] ✅ Success, returning admin data');
    return res.json({ success: true, admin: adminWithPermissions });
  } catch (error) {
    console.error('[/admin/me] ❌ Error:', error);
    return next(error);
  }
});

// All routes below require authentication
router.use(requireAuth);

// List available roles for admin assignment
router.get('/roles', requirePermission('users:view'), async (req, res, next) => {
  try {
    const roles = await adminService.listRoles();
    res.json({ success: true, data: roles });
  } catch (error) {
    next(error);
  }
});

// Create admin user (invite)
router.post('/', requirePermission('users:create'), async (req: any, res, next) => {
  try {
    const { name, email, roleId, clerkUserId } = req.body;

    if (!name || !email || !roleId) {
      return res.status(400).json({
        success: false,
        error: 'name, email and roleId are required',
      });
    }

    const created = await adminService.createAdminUser(
      { name, email, roleId, clerkUserId, actorId: req.user.userId }
    );

    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'created',
      entityType: 'admin_user',
      entityId: created?.id || 'unknown',
      afterData: { name, email, roleId },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    return next(error);
  }
});

// List all admin users
router.get('/', requirePermission('users:view', 'audit:view'), async (req: any, res, next) => {
  try {
    const users = await adminService.listAdminUsers();
    return res.json({ success: true, data: users });
  } catch (error) {
    return next(error);
  }
});

// Update admin user details
router.put('/:id', requirePermission('users:update'), async (req: any, res, next) => {
  try {
    const { name, roleId, status } = req.body;
    const adminId = String(req.params.id);

    const updated = await adminService.updateAdminUser(
      adminId,
      { name, roleId, status },
      req.user.userId
    );

    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'updated',
      entityType: 'admin_user',
      entityId: adminId,
      afterData: { name, roleId, status },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
});

// Get specific admin user
router.get('/:id', requirePermission('users:view'), async (req, res, next) => {
  try {
    const user = await adminService.getAdminUser(String(req.params.id));
    if (!user) {
      return res.status(404).json({ success: false, error: 'Admin user not found' });
    }
    return res.json({ success: true, data: user });
  } catch (error) {
    return next(error);
  }
});

// Update admin role
router.patch('/:id/role', requirePermission('users:update'), async (req: any, res, next) => {
  try {
    const { roleId } = req.body;
    const adminId = String(req.params.id);
    const updated = await adminService.updateAdminRole(adminId, roleId, req.user.userId);
    
    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'updated_role',
      entityType: 'admin_user',
      entityId: adminId,
      afterData: { roleId },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
});

// Suspend admin
router.patch('/:id/suspend', requirePermission('users:update'), async (req: any, res, next) => {
  try {
    const adminId = String(req.params.id);
    const updated = await adminService.suspendAdmin(adminId, req.user.userId);
    
    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'suspended',
      entityType: 'admin_user',
      entityId: adminId,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
});

// Delete admin
router.delete('/:id', requirePermission('users:delete'), async (req: any, res, next) => {
  try {
    const adminId = String(req.params.id);
    await adminService.deleteAdmin(adminId, req.user.userId);
    
    await logAuditAction({
      actorId: req.user.userId,
      actorEmail: req.user.email,
      action: 'deleted',
      entityType: 'admin_user',
      entityId: adminId,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    return res.json({ success: true, message: 'Admin user deleted' });
  } catch (error) {
    return next(error);
  }
});

export default router;
