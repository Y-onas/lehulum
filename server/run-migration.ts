import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables before importing database pool
config({ path: join(__dirname, '../.env') });

async function runMigration() {
  const { pool } = await import('./src/config/database.js');
  const filePath = join(__dirname, 'src/db/migrations/003_add_social_links.sql');
  const sql = readFileSync(filePath, 'utf8');

  console.log('Running migration: 003_add_social_links.sql');

  try {
    await pool.query(sql);
    console.log('✓ Migration complete: social_links column added to team_members table');
  } catch (error: any) {
    if (error.code === '42701') {
      console.log('↷ Migration skipped: social_links column already exists');
    } else {
      console.error('✗ Migration failed:', error.message);
      throw error;
    }
  } finally {
    await pool.end();
  }
}

runMigration();
