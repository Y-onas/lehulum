import { query, queryOne } from '../../config/database.js';
import { parseVideoUrl } from './video-url.service.js';
import { fetchTikTokThumbnail, isLikelyExpiredTikTokThumbnail, normalizeTikTokUrl } from './tiktok.service.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import { pruneOrphanSyncedVideos, VIDEO_IS_LINKED_SQL } from './video-sync.service.js';
import { isVideoGroup, VIDEO_GROUP_SQL } from '../../shared/video-categories.js';

export interface VideoSource {
  type: 'work' | 'campaign' | 'story' | 'telehealth' | 'research';
  id: string;
  title: string;
  editPath: string;
}

async function getVideoSources(videoId: string, youtubeVideoId: string): Promise<VideoSource[]> {
  const sources: VideoSource[] = [];

  const works = await query<{ id: string; title: string }>(
    `SELECT w.id, w.title
     FROM works w
     INNER JOIN work_videos wv ON w.id = wv.work_id
     WHERE wv.video_id = $1`,
    [videoId]
  );
  for (const row of works) {
    sources.push({
      type: 'work',
      id: row.id,
      title: row.title,
      editPath: `/admin/works/${row.id}/edit`,
    });
  }

  const campaigns = await query<{ id: string; title: string }>(
    `SELECT c.id, c.title
     FROM campaigns c
     INNER JOIN campaign_videos cv ON c.id = cv.campaign_id
     WHERE cv.video_id = $1`,
    [videoId]
  );
  for (const row of campaigns) {
    sources.push({
      type: 'campaign',
      id: row.id,
      title: row.title,
      editPath: `/admin/campaigns/${row.id}/edit`,
    });
  }

  const stories = await query<{ id: string; title: string }>(
    `SELECT DISTINCT s.id, s.title
     FROM stories s
     INNER JOIN story_blocks sb ON sb.story_id = s.id
     WHERE s.deleted_at IS NULL
       AND sb.type = 'video'
       AND sb.data::text LIKE '%' || $1 || '%'`,
    [youtubeVideoId]
  );
  for (const row of stories) {
    sources.push({
      type: 'story',
      id: row.id,
      title: row.title,
      editPath: `/admin/stories/${row.id}/edit`,
    });
  }

  const telehealth = await query<{ id: string; title: string }>(
    `SELECT id, title
     FROM tele_health_posts
     WHERE deleted_at IS NULL
       AND content_blocks::text LIKE '%' || $1 || '%'`,
    [youtubeVideoId]
  );
  for (const row of telehealth) {
    sources.push({
      type: 'telehealth',
      id: row.id,
      title: row.title,
      editPath: `/admin/telehealth/${row.id}/edit`,
    });
  }

  const research = await query<{ id: string; title: string }>(
    `SELECT id, title
     FROM research_posts
     WHERE deleted_at IS NULL
       AND content_blocks::text LIKE '%' || $1 || '%'`,
    [youtubeVideoId]
  );
  for (const row of research) {
    sources.push({
      type: 'research',
      id: row.id,
      title: row.title,
      editPath: `/admin/research/${row.id}/edit`,
    });
  }

  return sources;
}

async function attachSources<T extends { id: string; youtube_video_id: string }>(
  rows: T[]
): Promise<Array<T & { sources: VideoSource[] }>> {
  return Promise.all(
    rows.map(async (row) => ({
      ...row,
      sources: await getVideoSources(row.id, row.youtube_video_id),
    }))
  );
}

async function assertStandaloneVideo(id: string) {
  const video = await queryOne<{ is_standalone: boolean }>(
    'SELECT is_standalone FROM videos WHERE id = $1',
    [id]
  );

  if (!video) {
    throw new ApiError(404, 'Video not found');
  }

  if (!video.is_standalone) {
    throw new ApiError(
      403,
      'This video is synced from content. Edit or remove it from the original Work, Story, or Campaign.'
    );
  }
}

export async function createVideo(data: {
  youtubeUrl: string;
  title?: string;
  description?: string;
  caption?: string;
  category?: string;
  locationId?: string;
  consentConfirmed?: boolean;
  featured?: boolean;
  published?: boolean;
  createdBy: string;
}) {
  const parsed = parseVideoUrl(data.youtubeUrl);
  let thumbnailUrl = parsed.thumbnailUrl;
  if (parsed.platform === 'tiktok' && !thumbnailUrl) {
    thumbnailUrl = (await fetchTikTokThumbnail(parsed.sourceUrl)) || '';
  }

  const existing = await queryOne<{ id: string; is_standalone: boolean }>(
    'SELECT id, is_standalone FROM videos WHERE platform = $1 AND youtube_video_id = $2',
    [parsed.platform, parsed.videoId]
  );

  if (existing && !existing.is_standalone) {
    throw new ApiError(
      409,
      'This video URL is already linked to content. Manage it from the original Work, Story, or Campaign.'
    );
  }

  if (existing) {
    await query(
      `UPDATE videos SET
         youtube_url = $1,
         thumbnail_url = COALESCE(NULLIF($2, ''), thumbnail_url),
         title = COALESCE($3, title),
         description = COALESCE($4, description),
         caption = COALESCE($5, caption),
         category = COALESCE($6, category),
         location_id = COALESCE($7, location_id),
         consent_confirmed = COALESCE($8, consent_confirmed),
         featured = COALESCE($9, featured),
         published = COALESCE($10, published),
         is_standalone = true,
         synced_from_content = false,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $11`,
      [
        parsed.sourceUrl,
        thumbnailUrl || null,
        data.title || null,
        data.description || null,
        data.caption || null,
        data.category || null,
        data.locationId || null,
        data.consentConfirmed ?? null,
        data.featured ?? null,
        data.published ?? null,
        existing.id,
      ]
    );
    return await queryOne('SELECT * FROM videos WHERE id = $1', [existing.id]);
  }

  const id = `v-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  await query(
    `INSERT INTO videos
     (id, youtube_url, youtube_video_id, platform, thumbnail_url, title, description, caption,
      category, location_id, consent_confirmed, featured, published, created_by, synced_from_content, is_standalone)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, false, true)`,
    [
      id,
      parsed.sourceUrl,
      parsed.videoId,
      parsed.platform,
      thumbnailUrl || null,
      data.title || null,
      data.description || null,
      data.caption || null,
      data.category || null,
      data.locationId || null,
      data.consentConfirmed || false,
      data.featured || false,
      data.published || false,
      data.createdBy,
    ]
  );

  return await queryOne('SELECT * FROM videos WHERE id = $1', [id]);
}

export async function listPublicVideos(filters: {
  featured?: boolean;
  category?: string;
  limit?: number;
  offset?: number;
}) {
  await pruneOrphanSyncedVideos();

  let sql = `SELECT v.*, (${VIDEO_GROUP_SQL}) AS video_group FROM videos v WHERE v.published = true AND ${VIDEO_IS_LINKED_SQL}`;
  const params: any[] = [];
  let paramIndex = 1;

  if (filters.featured !== undefined) {
    sql += ` AND v.featured = $${paramIndex}`;
    params.push(filters.featured);
    paramIndex++;
  }

  if (filters.category) {
    if (isVideoGroup(filters.category)) {
      sql += ` AND (${VIDEO_GROUP_SQL}) = $${paramIndex}`;
    } else {
      sql += ` AND v.category = $${paramIndex}`;
    }
    params.push(filters.category);
    paramIndex++;
  }

  sql += ' ORDER BY v.created_at DESC';

  if (filters.limit) {
    sql += ` LIMIT $${paramIndex}`;
    params.push(filters.limit);
    paramIndex++;
  }

  if (filters.offset) {
    sql += ` OFFSET $${paramIndex}`;
    params.push(filters.offset);
  }

  return await query(sql, params);
}

export async function listAdminVideos(filters: {
  published?: boolean;
  featured?: boolean;
  category?: string;
  limit?: number;
  offset?: number;
}) {
  await pruneOrphanSyncedVideos();

  let sql = 'SELECT v.* FROM videos v WHERE 1=1';
  const params: any[] = [];
  let paramIndex = 1;

  if (filters.published !== undefined) {
    sql += ` AND v.published = $${paramIndex}`;
    params.push(filters.published);
    paramIndex++;
  }

  if (filters.featured !== undefined) {
    sql += ` AND v.featured = $${paramIndex}`;
    params.push(filters.featured);
    paramIndex++;
  }

  if (filters.category) {
    sql += ` AND v.category = $${paramIndex}`;
    params.push(filters.category);
    paramIndex++;
  }

  sql += ' ORDER BY v.is_standalone DESC, v.created_at DESC';

  if (filters.limit) {
    sql += ` LIMIT $${paramIndex}`;
    params.push(filters.limit);
    paramIndex++;
  }

  if (filters.offset) {
    sql += ` OFFSET $${paramIndex}`;
    params.push(filters.offset);
  }

  const rows = await query(sql, params);
  return attachSources(rows);
}

/** @deprecated Use listPublicVideos or listAdminVideos */
export async function listVideos(filters: {
  published?: boolean;
  featured?: boolean;
  category?: string;
  limit?: number;
  offset?: number;
}) {
  if (filters.published === true) {
    return listPublicVideos(filters);
  }
  return listAdminVideos(filters);
}

export async function updateVideo(id: string, updates: any) {
  await assertStandaloneVideo(id);

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const fieldMap: Record<string, string> = {
    title: 'title',
    description: 'description',
    caption: 'caption',
    category: 'category',
    locationId: 'location_id',
    location_id: 'location_id',
    consentConfirmed: 'consent_confirmed',
    consent_confirmed: 'consent_confirmed',
    featured: 'featured',
    published: 'published',
  };

  for (const [key, column] of Object.entries(fieldMap)) {
    if (updates[key] !== undefined) {
      fields.push(`${column} = $${paramIndex}`);
      params.push(updates[key]);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  await query(`UPDATE videos SET ${fields.join(', ')} WHERE id = $${paramIndex}`, params);

  const video = await queryOne('SELECT * FROM videos WHERE id = $1', [id]);
  const sources = await getVideoSources(id, video.youtube_video_id);
  return { ...video, sources };
}

export async function resolveTikTokThumbnail(videoId: string): Promise<string | null> {
  const video = await queryOne<{ id: string; platform: string; youtube_url: string; thumbnail_url: string | null }>(
    'SELECT id, platform, youtube_url, thumbnail_url FROM videos WHERE id = $1',
    [videoId]
  );

  if (!video || video.platform !== 'tiktok') {
    return null;
  }

  const canonicalUrl = normalizeTikTokUrl(video.youtube_url);
  const cached = video.thumbnail_url;
  if (cached && !isLikelyExpiredTikTokThumbnail(cached)) {
    return cached;
  }

  const fresh = await fetchTikTokThumbnail(canonicalUrl);
  if (!fresh) {
    return cached;
  }

  await query(
    `UPDATE videos
     SET youtube_url = $1,
         thumbnail_url = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3`,
    [canonicalUrl, fresh, videoId]
  );

  return fresh;
}

export async function deleteVideo(id: string) {
  await assertStandaloneVideo(id);
  await query('DELETE FROM videos WHERE id = $1', [id]);
  return { success: true };
}
