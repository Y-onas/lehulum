import type { PoolClient } from 'pg';

import { query, queryOne } from '../../config/database.js';

import { parseVideoUrl } from './video-url.service.js';

import { fetchTikTokThumbnail } from './tiktok.service.js';



export interface LinkedVideoInput {

  url: string;

  caption?: string;

  category?: string;

  platform?: 'youtube' | 'tiktok';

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

  if (!url) return null;



  try {

    const parsed = parseVideoUrl(url);

    let thumbnailUrl = parsed.thumbnailUrl;



    if (parsed.platform === 'tiktok' && !thumbnailUrl) {

      thumbnailUrl = (await fetchTikTokThumbnail(parsed.sourceUrl)) || '';

    }



    const existing = await runQueryOne<{ id: string }>(

      options.client,

      'SELECT id FROM videos WHERE platform = $1 AND youtube_video_id = $2',

      [parsed.platform, parsed.videoId]

    );



    if (existing) {

      await runQuery(options.client, `

        UPDATE videos SET

          youtube_url = $1,

          platform = $2,

          thumbnail_url = COALESCE(NULLIF($3, ''), thumbnail_url),

          title = COALESCE($4, title),

          caption = COALESCE($5, caption),

          category = COALESCE($6, category),

          location_id = COALESCE($7, location_id),

          published = $8,
          synced_from_content = true,
          is_standalone = false,
          updated_at = CURRENT_TIMESTAMP

        WHERE id = $9

      `, [

        parsed.sourceUrl,

        parsed.platform,

        thumbnailUrl,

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
        (id, youtube_url, youtube_video_id, platform, thumbnail_url, title, caption, category, location_id, published, created_by, synced_from_content, is_standalone)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, true, false)

    `, [

      id,

      parsed.sourceUrl,

      parsed.videoId,

      parsed.platform,

      thumbnailUrl || null,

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



/** SQL fragment: true when a video should appear on the public Videos page. */
export const VIDEO_IS_LINKED_SQL = `
  (
    v.is_standalone = true
    OR EXISTS (SELECT 1 FROM work_videos wv WHERE wv.video_id = v.id)
    OR EXISTS (SELECT 1 FROM campaign_videos cv WHERE cv.video_id = v.id)
    OR EXISTS (
      SELECT 1
      FROM story_blocks sb
      INNER JOIN stories s ON s.id = sb.story_id AND s.deleted_at IS NULL
      WHERE sb.type = 'video'
        AND sb.data::text LIKE '%' || v.youtube_video_id || '%'
    )
    OR EXISTS (
      SELECT 1
      FROM tele_health_posts tp
      WHERE tp.deleted_at IS NULL
        AND tp.content_blocks::text LIKE '%' || v.youtube_video_id || '%'
    )
    OR EXISTS (
      SELECT 1
      FROM research_posts rp
      WHERE rp.deleted_at IS NULL
        AND rp.content_blocks::text LIKE '%' || v.youtube_video_id || '%'
    )
  )
`;

const PRUNE_ORPHAN_SQL = `
  DELETE FROM videos v
  WHERE v.is_standalone = false
    AND NOT EXISTS (SELECT 1 FROM work_videos wv WHERE wv.video_id = v.id)
    AND NOT EXISTS (SELECT 1 FROM campaign_videos cv WHERE cv.video_id = v.id)
    AND NOT EXISTS (
      SELECT 1
      FROM story_blocks sb
      INNER JOIN stories s ON s.id = sb.story_id AND s.deleted_at IS NULL
      WHERE sb.type = 'video'
        AND sb.data::text LIKE '%' || v.youtube_video_id || '%'
    )
    AND NOT EXISTS (
      SELECT 1
      FROM tele_health_posts tp
      WHERE tp.deleted_at IS NULL
        AND tp.content_blocks::text LIKE '%' || v.youtube_video_id || '%'
    )
    AND NOT EXISTS (
      SELECT 1
      FROM research_posts rp
      WHERE rp.deleted_at IS NULL
        AND rp.content_blocks::text LIKE '%' || v.youtube_video_id || '%'
    )
  RETURNING v.id
`;



/** Remove auto-synced videos that are no longer linked to any content. */

export async function pruneOrphanSyncedVideos(client?: PoolClient): Promise<number> {

  const rows = await runQuery<{ id: string }>(client, PRUNE_ORPHAN_SQL, []);

  return rows.length;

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



  await pruneOrphanSyncedVideos(client);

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



  await pruneOrphanSyncedVideos(client);

}



export function extractVideoEntriesFromBlocks(

  blocks: Array<{ type?: string; url?: string; youtubeUrl?: string; caption?: string; category?: string; platform?: string }>

) {

  return (blocks || [])

    .filter((block) => block.type === 'video' && (block.url?.trim() || block.youtubeUrl?.trim()))

    .map((block) => {

      const url = (block.url || block.youtubeUrl)!.trim();

      return {

        url,

        caption: block.caption,

        category: block.category,

        platform:

          block.platform === 'tiktok'

            ? ('tiktok' as const)

            : block.platform === 'youtube'

              ? ('youtube' as const)

              : url.includes('tiktok.com')

                ? ('tiktok' as const)

                : undefined,

      };

    });

}



export async function syncContentBlockVideos(

  blocks: Array<{ type?: string; url?: string; caption?: string; category?: string; platform?: string }>,

  options: {

    title?: string;

    category?: string;

    locationId?: string | null;

    published?: boolean;

    createdBy: string;

    client?: PoolClient;

  }

) {

  const entries = extractVideoEntriesFromBlocks(blocks);



  if (entries.length > 0) {

    await syncLinkedVideos(entries, options);

  }



  await pruneOrphanSyncedVideos(options.client);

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



export function isPublishedSectionPostStatus(status?: string) {

  return status === 'published';

}


