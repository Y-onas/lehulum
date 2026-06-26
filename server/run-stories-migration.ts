import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables before importing database pool
config({ path: join(__dirname, '../.env') });

async function runStoriesMigration() {
  const { pool } = await import('./src/config/database.js');

  try {
    console.log('🚀 Running Stories migration...');

    // Check if stories table already exists
    const checkTable = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'stories'
      );
    `);

    if (checkTable.rows[0].exists) {
      console.log('✓ Stories tables already exist, skipping migration');
      return;
    }

    // Read and execute migration
    const sql = readFileSync(
      join(__dirname, 'src/db/migrations/004_stories_system.sql'),
      'utf8',
    );
    await pool.query(sql);

    console.log('✅ Stories migration completed successfully!');
    console.log('Tables created:');
    console.log('  - story_types (with 4 default types)');
    console.log('  - stories');
    console.log('  - story_topics');
    console.log('  - story_blocks');
    console.log('  - story_impact_stats');
  } catch (error: any) {
    console.error('❌ Migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runStoriesMigration();
