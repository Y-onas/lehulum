import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const { Pool } = pg;

async function checkAndCreateAdmin() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('🔍 Checking database for admin users...\n');
    
    // Check existing admin users
    const { rows: admins } = await pool.query('SELECT id, email, name, role_id, clerk_user_id FROM admin_users;');
    
    console.log(`Found ${admins.length} admin user(s):\n`);
    if (admins.length > 0) {
      admins.forEach(admin => {
        console.log(`  - ${admin.email} (${admin.role_id})`);
        console.log(`    ID: ${admin.id}`);
        console.log(`    Clerk ID: ${admin.clerk_user_id || 'Not set'}`);
        console.log(`    Name: ${admin.name}\n`);
      });
    } else {
      console.log('  No admin users found in database.\n');
    }

    // Check super admin email from env
    const superAdminEmail = process.env.VITE_SUPER_ADMIN_EMAIL;
    console.log(`📧 Super Admin Email (from .env): ${superAdminEmail}\n`);

    // Check if super admin exists
    const existingSuperAdmin = admins.find(a => a.email === superAdminEmail);
    
    if (!existingSuperAdmin) {
      console.log('⚠️  Super admin does not exist in database.');
      console.log('   The super admin will be auto-created on first login via Clerk.\n');
    } else {
      console.log('✅ Super admin exists in database.');
      if (!existingSuperAdmin.clerk_user_id) {
        console.log('⚠️  But Clerk User ID is not set. Will be updated on next login.\n');
      } else {
        console.log('✅ Clerk User ID is set.\n');
      }
    }

    // Check roles
    console.log('🔐 Available roles:\n');
    const { rows: roles } = await pool.query('SELECT id, name FROM roles ORDER BY id;');
    roles.forEach(role => {
      console.log(`  - ${role.id}: ${role.name}`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

checkAndCreateAdmin();
