import type { PoolClient } from 'pg';
import { query, queryOne } from '../../config/database.js';
import { parseYouTubeUrl } from './youtube.service.js';

export interface LinkedVideoInput {
  url: string;
  caption?: string;
  category?: string;
}

interface UpsertVideoOptions {
  url: string;
  title?: string;
  caption?: string;
  category?: string;
  locationId?: string | null;
  published?: boolean;
  createdBy: string;
  client?: PoolClient;
}

async function runQuery<T = any>(
  client: PoolClient | undefined,
  sql: string,
  params: any[]
): Promise<T[]> {
  if (client) {
    const result = await client.query(sql, params);
    return result.rows as T[];
  }
  return query<T>(sql, params);
}

async function runQueryOne<T = any>(
  client: PoolClient | undefined,
  sql: string,
  params: any[]
): Promise<T | null> {
  if (client) {
    const result = await client.query(sql, params);
    return (result.rows[0] as T) ?? null;
  }
  return queryOne<T>(sql, params);
}

export async function upsertVideoFromUrl(options: UpsertVideoOptions): Promise<string | null> {
  const url = options.url?.trim();
  if (!url || url.includes('tiktok.com')) {
    return null;
  }

  try {
    const parsed = parseYouTubeUrl(url);
    const existing = await runQueryOne<{ id: string }>(
      options.client,
      'SELECT id FROM videos WHERE youtube_video_id = $1',
      [parsed.videoId]
    );

    if (existing) {
      await runQuery(options.client, `
        UPDATE videos SET
          youtube_url = $1,
          thumbnail_url = $2,
          title = COALESCE($3, title),
          caption = COALESCE($4, caption),
          category = COALESCE($5, category),
          location_id = COALESCE($6, location_id),
          published = $7,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $8
      `, [
        url,
        parsed.thumbnailUrl,
        options.title || null,
        options.caption || null,
        options.category || null,
        options.locationId || null,
        options.published ?? false,
        existing.id,
      ]);
      return existing.id;
    }

    const id = `v-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    await runQuery(options.client, `
      INSERT INTO videos
        (id, youtube_url, youtube_video_id, thumbnail_url, title, caption, category, location_id, published, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `, [
      id,
      url,
      parsed.videoId,
      parsed.thumbnailUrl,
      options.title || null,
      options.caption || null,
      options.category || null,
      options.locationId || null,
      options.published ?? false,
      options.createdBy,
    ]);

    return id;
  } catch {
    return null;
  }
}

export async function syncLinkedVideos(
  entries: LinkedVideoInput[],
  options: {
    title?: string;
    category?: string;
    locationId?: string | null;
    published?: boolean;
    createdBy: string;
    client?: PoolClient;
  }
): Promise<string[]> {
  const ids: string[] = [];

  for (const entry of entries) {
    const videoId = await upsertVideoFromUrl({
      url: entry.url,
      title: options.title,
      caption: entry.caption,
      category: entry.category || options.category,
      locationId: options.locationId,
      published: options.published,
      createdBy: options.createdBy,
      client: options.client,
    });

    if (videoId) {
      ids.push(videoId);
    }
  }

  return ids;
}

export async function replaceCampaignVideos(
  campaignId: string,
  videoIds: string[],
  client?: PoolClient
) {
  await runQuery(client, 'DELETE FROM campaign_videos WHERE campaign_id = $1', [campaignId]);

  for (const videoId of videoIds) {
    await runQuery(
      client,
      'INSERT INTO campaign_videos (campaign_id, video_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [campaignId, videoId]
    );
  }
}

export async function replaceWorkVideos(
  workId: string,
  videoIds: string[],
  client?: PoolClient
) {
  await runQuery(client, 'DELETE FROM work_videos WHERE work_id = $1', [workId]);

  for (const videoId of videoIds) {
    await runQuery(
      client,
      'INSERT INTO work_videos (work_id, video_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [workId, videoId]
    );
  }
}

export function extractVideoEntriesFromBlocks(blocks: Array<{ type?: string; url?: string; caption?: string; category?: string }>) {
  return (blocks || [])
    .filter((block) => block.type === 'video' && block.url?.trim())
    .map((block) => ({
      url: block.url!.trim(),
      caption: block.caption,
      category: block.category,
    }));
}

export function isPublishedCampaignStatus(status?: string) {
  return status === 'active' || status === 'completed';
}

export function isPublishedWorkStatus(status?: string) {
  return status === 'active' || status === 'completed';
}

export function isPublishedStoryStatus(status?: string) {
  return status === 'published';
}
