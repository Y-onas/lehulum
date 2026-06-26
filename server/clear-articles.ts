import { config } from 'dotenv';
import { pool } from './src/config/database.js';

// Load environment variables
config({ path: '../.env' });

async function clearArticles() {
  console.log('\n🗑️  Clearing all articles from database...\n');
  
  try {
    // Delete all article blocks first (foreign key constraint)
    const blocksResult = await pool.query('DELETE FROM article_blocks RETURNING id');
    console.log(`   ✓ Deleted ${blocksResult.rowCount} article blocks`);
    
    // Delete all article topics (many-to-many)
    const topicsResult = await pool.query('DELETE FROM article_topics');
    console.log(`   ✓ Deleted ${topicsResult.rowCount} article-topic relationships`);
    
    // Delete all articles
    const articlesResult = await pool.query('DELETE FROM articles RETURNING id, title');
    console.log(`   ✓ Deleted ${articlesResult.rowCount} articles:`);
    
    articlesResult.rows.forEach((article, idx) => {
      console.log(`      ${idx + 1}. ${article.title}`);
    });
    
    console.log('\n✅ All articles successfully removed from database\n');
    
  } catch (error: any) {
    console.error('❌ Error clearing articles:', error.message);
  } finally {
    await pool.end();
  }
}

clearArticles();
