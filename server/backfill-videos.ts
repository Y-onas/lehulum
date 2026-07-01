import { config } from 'dotenv';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '../.env') });

async function backfillVideos() {
  const { query } = await import('./src/config/database.js');
  const {
    extractVideoEntriesFromBlocks,
    isPublishedSectionPostStatus,
    isPublishedStoryStatus,
    syncContentBlockVideos,
    syncLinkedVideos,
    isPublishedWorkStatus,
    isPublishedCampaignStatus,
  } = await import('./src/modules/videos/video-sync.service.js');

  const systemUser =
    (await query<{ id: string }>('SELECT id FROM admin_users ORDER BY created_at ASC LIMIT 1'))[0]?.id ||
    'system';

  let synced = 0;

  const storyBlocks = await query<{
    story_id: string;
    title: string;
    location_id: string | null;
    status: string;
    type: string;
    data: unknown;
  }>(`
    SELECT sb.story_id, s.title, s.location_id, s.status, sb.type, sb.data
    FROM story_blocks sb
    INNER JOIN stories s ON s.id = sb.story_id AND s.deleted_at IS NULL
    WHERE sb.type = 'video'
  `);

  const blocksByStory = new Map<string, { title: string; locationId: string | null; status: string; blocks: any[] }>();
  for (const row of storyBlocks) {
    const data = typeof row.data === 'string' ? JSON.parse(row.data) : row.data || {};
    const entry = blocksByStory.get(row.story_id) || {
      title: row.title,
      locationId: row.location_id,
      status: row.status,
      blocks: [],
    };
    entry.blocks.push({ type: 'video', ...data });
    blocksByStory.set(row.story_id, entry);
  }

  for (const [, story] of blocksByStory) {
    const entries = extractVideoEntriesFromBlocks(story.blocks);
    if (entries.length === 0) continue;
    await syncLinkedVideos(entries, {
      title: story.title,
      locationId: story.locationId,
      published: isPublishedStoryStatus(story.status),
      createdBy: systemUser,
    });
    synced += entries.length;
  }

  for (const table of ['tele_health_posts', 'research_posts'] as const) {
    const posts = await query<{
      id: string;
      title: string;
      location_id: string | null;
      status: string;
      content_blocks: unknown;
    }>(`
      SELECT id, title, location_id, status, content_blocks
      FROM ${table}
      WHERE deleted_at IS NULL
    `);

    for (const post of posts) {
      const blocks = Array.isArray(post.content_blocks) ? post.content_blocks : [];
      const entries = extractVideoEntriesFromBlocks(blocks);
      if (entries.length === 0) continue;
      await syncContentBlockVideos(blocks, {
        title: post.title,
        locationId: post.location_id,
        published: isPublishedSectionPostStatus(post.status),
        createdBy: systemUser,
      });
      synced += entries.length;
    }
  }

  const works = await query<{
    id: string;
    title: string;
    location_id: string | null;
    status: string;
    youtube_url: string;
    caption: string | null;
    category: string | null;
  }>(`
    SELECT w.id, w.title, w.location_id, w.status, v.youtube_url, v.caption, v.category
    FROM works w
    INNER JOIN work_videos wv ON wv.work_id = w.id
    INNER JOIN videos v ON v.id = wv.video_id
  `);

  const workVideos = new Map<string, { title: string; locationId: string | null; status: string; entries: any[] }>();
  for (const row of works) {
    const entry = workVideos.get(row.id) || {
      title: row.title,
      locationId: row.location_id,
      status: row.status,
      entries: [],
    };
    entry.entries.push({ url: row.youtube_url, caption: row.caption || '', category: row.category || '' });
    workVideos.set(row.id, entry);
  }

  for (const [, work] of workVideos) {
    await syncLinkedVideos(work.entries, {
      title: work.title,
      locationId: work.locationId,
      published: isPublishedWorkStatus(work.status),
      createdBy: systemUser,
    });
    synced += work.entries.length;
  }

  const campaigns = await query<{
    id: string;
    title: string;
    location_id: string | null;
    status: string;
    youtube_url: string;
    caption: string | null;
    category: string | null;
  }>(`
    SELECT c.id, c.title, c.location_id, c.status, v.youtube_url, v.caption, v.category
    FROM campaigns c
    INNER JOIN campaign_videos cv ON cv.campaign_id = c.id
    INNER JOIN videos v ON v.id = cv.video_id
  `);

  const campaignVideos = new Map<
    string,
    { title: string; locationId: string | null; status: string; entries: any[] }
  >();
  for (const row of campaigns) {
    const entry = campaignVideos.get(row.id) || {
      title: row.title,
      locationId: row.location_id,
      status: row.status,
      entries: [],
    };
    entry.entries.push({ url: row.youtube_url, caption: row.caption || '', category: row.category || '' });
    campaignVideos.set(row.id, entry);
  }

  for (const [, campaign] of campaignVideos) {
    await syncLinkedVideos(campaign.entries, {
      title: campaign.title,
      locationId: campaign.locationId,
      published: isPublishedCampaignStatus(campaign.status),
      createdBy: systemUser,
    });
    synced += campaign.entries.length;
  }

  console.log(`Backfill complete. Processed ${synced} video link(s).`);
}

backfillVideos()
  .then(async () => {
    const { pool } = await import('./src/config/database.js');
    await pool.end();
  })
  .catch(async (error) => {
    console.error('Backfill failed:', error);
    try {
      const { pool } = await import('./src/config/database.js');
      await pool.end();
    } catch {
      // ignore
    }
    process.exit(1);
  });
