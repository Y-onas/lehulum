import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { pool } from './src/config/database.js';

config({ path: '.env' });

async function runStoryVideoMigration() {
  try {
    const sql = readFileSync('./server/src/db/migrations/005_story_video_blocks.sql', 'utf8');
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
