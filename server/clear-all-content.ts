import { config } from 'dotenv';
import { pool } from './src/config/database.js';

// Load environment variables
config({ path: '../.env' });

async function clearAllContent() {
  console.log('\n🗑️  Clearing all content from database...\n');
  
  try {
    // Delete in order to respect foreign key constraints
    
    // 0. Donation packages (references campaigns)
    console.log('� Clearing donation packages...');
    const packagesResult = await pool.query('DELETE FROM donation_packages RETURNING title');
    console.log(`   ✓ Deleted ${packagesResult.rowCount} donation packages`);
    
    // 1. Campaign-related
    console.log('\n📋 Clearing campaigns...');
    await pool.query('DELETE FROM campaign_blocks');
    await pool.query('DELETE FROM campaign_videos');
    const campaignsResult = await pool.query('DELETE FROM campaigns RETURNING title');
    console.log(`   ✓ Deleted ${campaignsResult.rowCount} campaigns`);
    
    // 2. Work-related
    console.log('\n🏗️  Clearing works...');
    await pool.query('DELETE FROM work_videos');
    const worksResult = await pool.query('DELETE FROM works RETURNING title');
    console.log(`   ✓ Deleted ${worksResult.rowCount} works`);
    
    // 3. Videos
    console.log('\n🎥 Clearing videos...');
    const videosResult = await pool.query('DELETE FROM videos RETURNING title');
    console.log(`   ✓ Deleted ${videosResult.rowCount} videos`);
    
    // 4. Team members
    console.log('\n👥 Clearing team members...');
    const teamResult = await pool.query('DELETE FROM team_members RETURNING name');
    console.log(`   ✓ Deleted ${teamResult.rowCount} team members`);
    
    // 5. Topics
    console.log('\n🏷️  Clearing topics...');
    const topicsResult = await pool.query('DELETE FROM topics RETURNING name');
    console.log(`   ✓ Deleted ${topicsResult.rowCount} topics`);
    
    // 6. Locations
    console.log('\n📍 Clearing locations...');
    const locationsResult = await pool.query('DELETE FROM locations RETURNING name');
    console.log(`   ✓ Deleted ${locationsResult.rowCount} locations`);
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ All content successfully removed from database');
    console.log('='.repeat(60) + '\n');
    
    console.log('Summary:');
    console.log(`   • Donation packages: ${packagesResult.rowCount}`);
    console.log(`   • Campaigns: ${campaignsResult.rowCount}`);
    console.log(`   • Works: ${worksResult.rowCount}`);
    console.log(`   • Videos: ${videosResult.rowCount}`);
    console.log(`   • Team members: ${teamResult.rowCount}`);
    console.log(`   • Topics: ${topicsResult.rowCount}`);
    console.log(`   • Locations: ${locationsResult.rowCount}`);
    console.log('');
    
  } catch (error: any) {
    console.error('❌ Error clearing content:', error.message);
    console.error(error);
  } finally {
    await pool.end();
  }
}

clearAllContent();
