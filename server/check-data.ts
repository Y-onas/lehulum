import { config } from 'dotenv';
import { pool } from './src/config/database.js';

// Load environment variables
config({ path: '../.env' });

interface DataIssue {
  table: string;
  issue: string;
  count: number;
  details?: any;
}

async function checkData() {
  const issues: DataIssue[] = [];
  
  console.log('\n🔍 Checking database data for frontend compatibility issues...\n');
  
  try {
    // Check Articles
    console.log('📝 Checking articles...');
    const articlesResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE publish_date IS NULL) as null_dates,
        COUNT(*) FILTER (WHERE hero_image_id IS NULL) as no_image,
        COUNT(*) FILTER (WHERE slug IS NULL OR slug = '') as no_slug,
        COUNT(*) FILTER (WHERE title IS NULL OR title = '') as no_title
      FROM articles
    `);
    
    const articles = articlesResult.rows[0];
    console.log(`   Total articles: ${articles.total}`);
    
    if (parseInt(articles.null_dates) > 0) {
      issues.push({
        table: 'articles',
        issue: 'Articles with NULL publish_date',
        count: parseInt(articles.null_dates)
      });
      console.log(`   ⚠️  ${articles.null_dates} articles have NULL publish_date`);
    }
    
    if (parseInt(articles.no_image) > 0) {
      issues.push({
        table: 'articles',
        issue: 'Articles with missing hero_image_id',
        count: parseInt(articles.no_image)
      });
      console.log(`   ⚠️  ${articles.no_image} articles have no hero_image_id`);
    }
    
    if (parseInt(articles.no_slug) > 0) {
      issues.push({
        table: 'articles',
        issue: 'Articles with missing slug',
        count: parseInt(articles.no_slug)
      });
      console.log(`   ⚠️  ${articles.no_slug} articles have no slug`);
    }
    
    if (parseInt(articles.no_title) > 0) {
      issues.push({
        table: 'articles',
        issue: 'Articles with missing title',
        count: parseInt(articles.no_title)
      });
      console.log(`   ⚠️  ${articles.no_title} articles have no title`);
    }

    // Check Campaigns
    console.log('\n💰 Checking campaigns...');
    const campaignsResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE raised_amount_manual IS NULL) as null_raised,
        COUNT(*) FILTER (WHERE goal_amount IS NULL) as null_goal,
        COUNT(*) FILTER (WHERE hero_image_id IS NULL) as no_image,
        COUNT(*) FILTER (WHERE slug IS NULL OR slug = '') as no_slug
      FROM campaigns
    `);
    
    const campaigns = campaignsResult.rows[0];
    console.log(`   Total campaigns: ${campaigns.total}`);
    
    if (parseInt(campaigns.null_raised) > 0) {
      issues.push({
        table: 'campaigns',
        issue: 'Campaigns with NULL raised_amount_manual',
        count: parseInt(campaigns.null_raised)
      });
      console.log(`   ⚠️  ${campaigns.null_raised} campaigns have NULL raised_amount_manual`);
    }
    
    if (parseInt(campaigns.null_goal) > 0) {
      issues.push({
        table: 'campaigns',
        issue: 'Campaigns with NULL goal_amount',
        count: parseInt(campaigns.null_goal)
      });
      console.log(`   ⚠️  ${campaigns.null_goal} campaigns have NULL goal_amount`);
    }

    if (parseInt(campaigns.no_image) > 0) {
      issues.push({
        table: 'campaigns',
        issue: 'Campaigns with missing hero_image_id',
        count: parseInt(campaigns.no_image)
      });
      console.log(`   ⚠️  ${campaigns.no_image} campaigns have no hero_image_id`);
    }

    if (parseInt(campaigns.no_slug) > 0) {
      issues.push({
        table: 'campaigns',
        issue: 'Campaigns with missing slug',
        count: parseInt(campaigns.no_slug)
      });
      console.log(`   ⚠️  ${campaigns.no_slug} campaigns have no slug`);
    }

    // Check Team Members
    console.log('\n👥 Checking team members...');
    const teamResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE image_id IS NULL) as no_photo,
        COUNT(*) FILTER (WHERE slug IS NULL OR slug = '') as no_slug
      FROM team_members
    `);
    
    const team = teamResult.rows[0];
    console.log(`   Total team members: ${team.total}`);
    
    if (parseInt(team.no_photo) > 0) {
      issues.push({
        table: 'team_members',
        issue: 'Team members with missing photo',
        count: parseInt(team.no_photo)
      });
      console.log(`   ⚠️  ${team.no_photo} team members have no photo`);
    }

    if (parseInt(team.no_slug) > 0) {
      issues.push({
        table: 'team_members',
        issue: 'Team members with missing slug',
        count: parseInt(team.no_slug)
      });
      console.log(`   ⚠️  ${team.no_slug} team members have no slug`);
    }

    // Check Videos
    console.log('\n🎥 Checking videos...');
    const videosResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE youtube_url IS NULL OR youtube_url = '') as no_url,
        COUNT(*) FILTER (WHERE thumbnail_url IS NULL OR thumbnail_url = '') as no_thumbnail
      FROM videos
    `);
    
    const videos = videosResult.rows[0];
    console.log(`   Total videos: ${videos.total}`);
    
    if (parseInt(videos.no_url) > 0) {
      issues.push({
        table: 'videos',
        issue: 'Videos with missing youtube_url',
        count: parseInt(videos.no_url)
      });
      console.log(`   ⚠️  ${videos.no_url} videos have no youtube_url`);
    }

    if (parseInt(videos.no_thumbnail) > 0) {
      issues.push({
        table: 'videos',
        issue: 'Videos with missing thumbnail_url',
        count: parseInt(videos.no_thumbnail)
      });
      console.log(`   ⚠️  ${videos.no_thumbnail} videos have no thumbnail_url`);
    }

    // Check Locations
    console.log('\n📍 Checking locations...');
    const locationsResult = await pool.query(`
      SELECT COUNT(*) as total FROM locations
    `);
    console.log(`   Total locations: ${locationsResult.rows[0].total}`);

    // Check Topics
    console.log('\n🏷️  Checking topics...');
    const topicsResult = await pool.query(`
      SELECT COUNT(*) as total FROM topics
    `);
    console.log(`   Total topics: ${topicsResult.rows[0].total}`);

    // Check Works
    console.log('\n🏗️  Checking works (our work)...');
    const worksResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE hero_image_id IS NULL) as no_image
      FROM works
    `);
    const works = worksResult.rows[0];
    console.log(`   Total works: ${works.total}`);

    if (parseInt(works.no_image) > 0) {
      issues.push({
        table: 'works',
        issue: 'Works with missing hero_image_id',
        count: parseInt(works.no_image)
      });
      console.log(`   ⚠️  ${works.no_image} works have no hero_image_id`);
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    if (issues.length === 0) {
      console.log('✅ No data issues found! Database is clean.');
    } else {
      console.log(`⚠️  Found ${issues.length} data issue(s) that may affect frontend:`);
      console.log('');
      issues.forEach((issue, idx) => {
        console.log(`${idx + 1}. [${issue.table}] ${issue.issue}: ${issue.count} records`);
      });
      console.log('\n💡 These issues should be fixed to prevent frontend errors.');
    }
    console.log('='.repeat(60) + '\n');

  } catch (error: any) {
    console.error('❌ Error checking data:', error.message);
  } finally {
    await pool.end();
  }
}

checkData();
