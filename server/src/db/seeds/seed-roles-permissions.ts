import { query, queryOne, transaction } from '../../config/database.js';
import { logger } from '../../config/logger.js';

export async function seedRolesAndPermissions() {
  const existing = await queryOne<{ role_count: number; perm_count: number }>(
    `SELECT
      (SELECT COUNT(*)::int FROM roles) AS role_count,
      (SELECT COUNT(*)::int FROM permissions) AS perm_count`
  );

  if (existing && existing.role_count >= 7 && existing.perm_count >= 40) {
    logger.info('↷ Roles and permissions already seeded (applying incremental updates)');
  } else {
    logger.info('Seeding roles and permissions...');
  }

  // Define roles
  const roles = [
    { id: 'super_admin', name: 'Super Admin', description: 'Full system access' },
    { id: 'content_manager', name: 'Content Manager', description: 'Manage articles, stories, and pages' },
    { id: 'medical_reviewer', name: 'Medical Reviewer', description: 'Review and approve medical content' },
    { id: 'campaign_manager', name: 'Campaign Manager', description: 'Manage campaigns and donations' },
    { id: 'media_manager', name: 'Media Manager', description: 'Manage media library' },
    { id: 'finance_viewer', name: 'Finance Viewer', description: 'View donations and financial data' },
    { id: 'viewer', name: 'Viewer', description: 'Read-only access' },
  ];

  // Define permissions
  const permissions = [
    // Articles
    { id: 'articles:create', name: 'Create articles', group: 'Articles' },
    { id: 'articles:update', name: 'Update articles', group: 'Articles' },
    { id: 'articles:delete', name: 'Delete articles', group: 'Articles' },
    { id: 'articles:publish', name: 'Publish articles', group: 'Articles' },
    { id: 'articles:review', name: 'Review articles', group: 'Articles' },
    
    // Stories
    { id: 'stories.read', name: 'Read stories', group: 'Stories' },
    { id: 'stories.create', name: 'Create stories', group: 'Stories' },
    { id: 'stories.update', name: 'Update stories', group: 'Stories' },
    { id: 'stories.delete', name: 'Delete stories', group: 'Stories' },
    { id: 'stories.publish', name: 'Publish stories', group: 'Stories' },

    // Tele Health
    { id: 'telehealth:read', name: 'View tele health posts', group: 'Tele Health' },
    { id: 'telehealth:create', name: 'Create tele health posts', group: 'Tele Health' },
    { id: 'telehealth:update', name: 'Update tele health posts', group: 'Tele Health' },
    { id: 'telehealth:delete', name: 'Delete tele health posts', group: 'Tele Health' },

    // Research
    { id: 'research:read', name: 'View research posts', group: 'Research' },
    { id: 'research:create', name: 'Create research posts', group: 'Research' },
    { id: 'research:update', name: 'Update research posts', group: 'Research' },
    { id: 'research:delete', name: 'Delete research posts', group: 'Research' },
    
    // Media
    { id: 'media:upload', name: 'Upload media', group: 'Media' },
    { id: 'media:update', name: 'Update media', group: 'Media' },
    { id: 'media:delete', name: 'Delete media', group: 'Media' },
    
    // Videos
    { id: 'videos:create', name: 'Create videos', group: 'Videos' },
    { id: 'videos:update', name: 'Update videos', group: 'Videos' },
    { id: 'videos:delete', name: 'Delete videos', group: 'Videos' },
    
    // Works
    { id: 'works:create', name: 'Create works', group: 'Works' },
    { id: 'works:update', name: 'Update works', group: 'Works' },
    { id: 'works:delete', name: 'Delete works', group: 'Works' },
    
    // Campaigns
    { id: 'campaigns:create', name: 'Create campaigns', group: 'Campaigns' },
    { id: 'campaigns:update', name: 'Update campaigns', group: 'Campaigns' },
    { id: 'campaigns:delete', name: 'Delete campaigns', group: 'Campaigns' },

    // Pages
    { id: 'pages:manage', name: 'Manage static pages', group: 'Pages' },

    // FAQ
    { id: 'faq:manage', name: 'Manage FAQ items', group: 'Content' },
    
    // Donation Packages
    { id: 'packages:create', name: 'Create donation packages', group: 'Donations' },
    { id: 'packages:update', name: 'Update donation packages', group: 'Donations' },
    { id: 'packages:delete', name: 'Delete donation packages', group: 'Donations' },
    
    // Donations
    { id: 'donations:view', name: 'View donation interests', group: 'Donations' },
    { id: 'donations:export', name: 'Export donation data', group: 'Donations' },
    
    // Reports
    { id: 'reports:create', name: 'Create reports', group: 'Reports' },
    { id: 'reports:update', name: 'Update reports', group: 'Reports' },
    { id: 'reports:delete', name: 'Delete reports', group: 'Reports' },
    
    // Team
    { id: 'team:create', name: 'Create team members', group: 'Team' },
    { id: 'team:update', name: 'Update team members', group: 'Team' },
    { id: 'team:delete', name: 'Delete team members', group: 'Team' },
    
    // Taxonomy
    { id: 'locations:manage', name: 'Manage locations', group: 'Taxonomy' },
    { id: 'topics:manage', name: 'Manage topics', group: 'Taxonomy' },
    { id: 'team_departments:manage', name: 'Manage team departments', group: 'Taxonomy' },
    
    // Contact
    { id: 'contact:view', name: 'View contact submissions', group: 'Contact' },
    { id: 'outreach:view', name: 'View outreach requests', group: 'Contact' },
    
    // Admin Users
    { id: 'users:view', name: 'View admin users', group: 'Admin Users' },
    { id: 'users:create', name: 'Create admin users', group: 'Admin Users' },
    { id: 'users:update', name: 'Update admin users', group: 'Admin Users' },
    { id: 'users:delete', name: 'Delete admin users', group: 'Admin Users' },
    
    // Settings
    { id: 'settings:update', name: 'Update site settings', group: 'Settings' },
    { id: 'audit:view', name: 'View audit logs', group: 'Settings' },
  ];

  // Insert roles
  for (const role of roles) {
    await query(
      `INSERT INTO roles (id, name, description) VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET name = $2, description = $3`,
      [role.id, role.name, role.description]
    );
  }

  // Insert permissions
  for (const perm of permissions) {
    await query(
      `INSERT INTO permissions (id, name, group_name) VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET name = $2, group_name = $3`,
      [perm.id, perm.name, perm.group]
    );
  }

  // Define role-permission mappings
  const rolePermissions: Record<string, string[]> = {
    super_admin: ['*'], // All permissions
    content_manager: [
      'articles:create', 'articles:update', 'articles:delete', 'articles:publish',
      'stories.read', 'stories.create', 'stories.update', 'stories.delete', 'stories.publish',
      'telehealth:read', 'telehealth:create', 'telehealth:update', 'telehealth:delete',
      'research:read', 'research:create', 'research:update', 'research:delete',
      'media:upload', 'media:update', 'videos:create', 'videos:update',
      'works:create', 'works:update', 'reports:create', 'reports:update',
      'campaigns:create', 'campaigns:update', 'campaigns:delete',
      'pages:manage', 'faq:manage',
      'team:create', 'team:update', 'locations:manage', 'topics:manage', 'team_departments:manage',
    ],
    medical_reviewer: [
      'articles:update', 'articles:review', 'articles:publish',
      'stories.read', 'stories.update', 'stories.publish',
      'telehealth:read', 'research:read',
    ],
    campaign_manager: [
      'campaigns:create', 'campaigns:update', 'campaigns:delete',
      'packages:create', 'packages:update', 'packages:delete',
      'donations:view', 'media:upload', 'contact:view',
    ],
    media_manager: [
      'media:upload', 'media:update', 'media:delete',
      'videos:create', 'videos:update', 'videos:delete',
    ],
    finance_viewer: [
      'donations:view', 'donations:export', 'audit:view', 'users:view',
    ],
    viewer: ['telehealth:read', 'research:read', 'stories.read'],
  };

  // Sync role-permission mappings (replace stale grants on re-seed)
  await transaction(async (client) => {
    for (const [roleId, perms] of Object.entries(rolePermissions)) {
      await client.query('DELETE FROM role_permissions WHERE role_id = $1', [roleId]);

      if (perms.includes('*')) {
        for (const perm of permissions) {
          await client.query(
            'INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)',
            [roleId, perm.id]
          );
        }
      } else {
        for (const permId of perms) {
          await client.query(
            'INSERT INTO role_permissions (role_id, permission_id) VALUES ($1, $2)',
            [roleId, permId]
          );
        }
      }
    }
  });

  logger.info('✓ Roles and permissions seeded');
}
