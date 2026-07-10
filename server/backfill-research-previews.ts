/**
 * One-time backfill: download ResearchGate preview images and store on Cloudinary.
 * Run: npm run backfill:research-previews
 */
import { config } from 'dotenv';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '../.env') });

async function main() {
  const { query } = await import('./src/config/database.js');
  const { cachePreviewImageUrl, resolveResearchLinkPreview } = await import(
    './src/modules/link-preview/link-preview.service.js'
  );

  const rows = await query<{
    id: string;
    preview_image_url: string | null;
    publication_url: string | null;
  }>(
    `SELECT id, preview_image_url, publication_url
     FROM research_posts
     WHERE deleted_at IS NULL
       AND publication_url IS NOT NULL
       AND (preview_image_url IS NULL OR preview_image_url NOT LIKE '%res.cloudinary.com%')`
  );

  console.log(`Found ${rows.length} research posts to backfill`);

  for (const row of rows) {
    const cached = row.preview_image_url
      ? await cachePreviewImageUrl(row.preview_image_url)
      : (await resolveResearchLinkPreview(row.publication_url)).previewImageUrl;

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
