import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { pool } from './src/config/database.js';

// Load environment variables
config({ path: '../.env' });

async function runStoriesMigration() {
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
      process.exit(0);
    }
    
    // Read and execute migration
    const sql = readFileSync('./server/src/db/migrations/004_stories_system.sql', 'utf8');
    await pool.query(sql);
    
    console.log('✅ Stories migration completed successfully!');
    console.log('Tables created:');
    console.log('  - story_types (with 4 default types)');
    console.log('  - stories');
    console.log('  - story_topics');
    console.log('  - story_blocks');
    console.log('  - story_impact_stats');
    
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

runStoriesMigration();
