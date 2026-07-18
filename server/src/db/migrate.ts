import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../config/database.js';
import { logger } from '../config/logger.js';

// Load environment variables from .env
config({ path: '.env' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const LEGACY_MIGRATIONS = [
  '001_init_schema.sql',
  '002_additional_tables.sql',
  '003_add_social_links.sql',
  '004_stories_system.sql',
];

async function ensureMigrationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function maybeBackfillLegacyMigrations() {
  const existing = await pool.query('SELECT COUNT(*)::int AS count FROM schema_migrations');
  if (existing.rows[0]?.count > 0) return;

  const hasAdminUsers = await pool.query(`
    SELECT EXISTS (
      SELECT FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name = 'admin_users'
    ) AS exists
  `);

  if (!hasAdminUsers.rows[0]?.exists) return;

  for (const migration of LEGACY_MIGRATIONS) {
    await pool.query(
      `INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
      [migration]
    );
  }
}

async function runMigration(filename: string) {
  const isApplied = await pool.query(
    'SELECT 1 FROM schema_migrations WHERE name = $1 LIMIT 1',
    [filename]
  );
  if (isApplied.rows.length > 0) {
    logger.info(`↷ Migration skipped (already applied): ${filename}`);
    return;
  }

  const filePath = join(__dirname, 'migrations', filename);
  const sql = readFileSync(filePath, 'utf8');
  
  logger.info(`Running migration: ${filename}`);
  
  try {
    await pool.query(sql);
    await pool.query(
      `INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
      [filename]
    );
    logger.info(`✓ Migration complete: ${filename}`);
  } catch (error: any) {
    // If error is "already exists", just skip
    if (
      error.code === '42P07' || // duplicate_table
      error.code === '42710' || // duplicate_object
      error.code === '42701' || // duplicate_column
      error.message?.includes('already exists')
    ) {
      await pool.query(
        `INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
        [filename]
      );
      logger.info(`↷ Migration skipped (already applied): ${filename}`);
      return;
    }
    logger.error(`✗ Migration failed: ${filename}`, error);
    throw error;
  }
}

export async function runMigrations() {
  logger.info('Starting database migrations...');
  await ensureMigrationsTable();
  await maybeBackfillLegacyMigrations();
  
  const migrations = [
    '001_init_schema.sql',
    '002_additional_tables.sql',
    '003_add_social_links.sql',
    '004_stories_system.sql',
    '005_story_video_blocks.sql',
    '006_add_work_project_type.sql',
    '007_site_about_fields.sql',
    '008_site_motto.sql',
    '009_telehealth_research_story_types.sql',
    '010_telehealth_research_posts.sql',
    '011_work_campaign_date_checks.sql',
    '012_about_page_config.sql',
    '013_team_departments.sql',
    '014_contact_page_config.sql',
    '015_video_synced_from_content.sql',
    '016_video_platform.sql',
    '017_seed_faq_items.sql',
    '018_partners.sql',
    '019_research_team_members.sql',
    '020_research_link_preview.sql',
    '021_video_standalone.sql',
    '022_seed_donation_packages.sql',
    '023_chapa_payments.sql',
    '024_usd_to_etb_rate.sql',
    '026_home_page_config.sql',
    '027_home_page_impact_help_images.sql',
    '028_footer_links_marquee.sql',
  ];

  for (const migration of migrations) {
    await runMigration(migration);
  }

  await backfillStoryVideos();

  logger.info('✓ All migrations completed');
}

async function backfillStoryVideos() {
  const name = 'backfill_story_videos_v1';
  const isApplied = await pool.query(
    'SELECT 1 FROM schema_migrations WHERE name = $1 LIMIT 1',
    [name]
  );
  if (isApplied.rows.length > 0) {
    logger.info(`↷ Backfill skipped (already applied): ${name}`);
    return;
  }

  const { StoriesService } = await import('../modules/stories/stories.service.js');
  const storiesService = new StoriesService();
  const synced = await storiesService.backfillAllStoryVideos();
  logger.info(`✓ Backfilled videos from ${synced} stories`);

  await pool.query(
    `INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING`,
    [name]
  );
}
