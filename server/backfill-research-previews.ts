/**
 * One-time backfill: download ResearchGate preview images and store on Cloudinary.
 * Run: npm run backfill:research-previews
 */
import 'dotenv/config';
import { query } from './src/db/client.js';
import { cachePreviewImageUrl } from './src/modules/link-preview/link-preview.service.js';

async function main() {
  const { rows } = await query<{ id: string; preview_image_url: string | null }>(
    `SELECT id, preview_image_url
     FROM research_posts
     WHERE preview_image_url IS NOT NULL
       AND preview_image_url NOT LIKE '%res.cloudinary.com%'`
  );

  console.log(`Found ${rows.length} research posts to backfill`);

  for (const row of rows) {
    const cached = await cachePreviewImageUrl(row.preview_image_url);
    if (cached && cached !== row.preview_image_url) {
      await query('UPDATE research_posts SET preview_image_url = $1 WHERE id = $2', [
        cached,
        row.id,
      ]);
      console.log(`Updated ${row.id}`);
    } else {
      console.log(`Skipped ${row.id} (no change)`);
    }
  }

  console.log('Done');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
