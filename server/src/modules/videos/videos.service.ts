import { query, queryOne } from '../../config/database.js';
import { parseVideoUrl } from './video-url.service.js';
import { fetchTikTokThumbnail } from './tiktok.service.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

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

  const id = `v-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  await query(
    `INSERT INTO videos 
     (id, youtube_url, youtube_video_id, platform, thumbnail_url, title, description, caption, 
      category, location_id, consent_confirmed, featured, published, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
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

export async function listVideos(filters: {
  published?: boolean;
  featured?: boolean;
  category?: string;
  limit?: number;
  offset?: number;
}) {
  let sql = 'SELECT * FROM videos WHERE 1=1';
  const params: any[] = [];
  let paramIndex = 1;

  if (filters.published !== undefined) {
    sql += ` AND published = $${paramIndex}`;
    params.push(filters.published);
    paramIndex++;
  }

  if (filters.featured !== undefined) {
    sql += ` AND featured = $${paramIndex}`;
    params.push(filters.featured);
    paramIndex++;
  }

  if (filters.category) {
    sql += ` AND category = $${paramIndex}`;
    params.push(filters.category);
    paramIndex++;
  }

  sql += ' ORDER BY created_at DESC';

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

export async function updateVideo(id: string, updates: any) {
  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const allowedFields = ['title', 'description', 'caption', 'category', 'location_id', 
                         'consent_confirmed', 'featured', 'published'];

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      fields.push(`${field} = $${paramIndex}`);
      params.push(updates[field]);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  await query(
    `UPDATE videos SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await queryOne('SELECT * FROM videos WHERE id = $1', [id]);
}

export async function deleteVideo(id: string) {
  await query('DELETE FROM videos WHERE id = $1', [id]);
  return { success: true };
}
