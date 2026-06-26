import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables before importing database pool
config({ path: join(__dirname, '../.env') });

async function runStoryVideoMigration() {
  const { pool } = await import('./src/config/database.js');

  try {
    const sql = readFileSync(
      join(__dirname, 'src/db/migrations/005_story_video_blocks.sql'),
      'utf8',
    );
    await pool.query(sql);
    console.log('Story video block migration completed successfully.');
  } catch (error: any) {
    console.error('Story video block migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

runStoryVideoMigration();
