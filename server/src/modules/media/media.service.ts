import { query, queryOne } from '../../config/database.js';
import { uploadImage, deleteImage } from './cloudinary.service.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function createMediaAsset(
  file: Express.Multer.File,
  metadata: {
    altText?: string;
    caption?: string;
    credit?: string;
    folder?: string;
    tags?: string[];
    uploadedBy: string;
  }
) {
  // Upload to Cloudinary
  const result = await uploadImage(
    file.buffer,
    metadata.folder || 'cms',
    file.originalname,
  );

  // Save to database
  const id = `m-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  await query(
    `INSERT INTO media_assets 
     (id, cloudinary_public_id, url, secure_url, resource_type, format, width, height, bytes, 
      alt_text, caption, credit, folder, tags, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
    [
      id,
      result.public_id,
      result.url,
      result.secure_url,
      result.resource_type,
      result.format,
      result.width,
      result.height,
      result.bytes,
      metadata.altText || null,
      metadata.caption || null,
      metadata.credit || null,
      metadata.folder || 'cms',
      metadata.tags || [],
      metadata.uploadedBy,
    ]
  );

  return await queryOne('SELECT * FROM media_assets WHERE id = $1', [id]);
}

export async function listMedia(filters: {
  folder?: string;
  tags?: string[];
  limit?: number;
  offset?: number;
}) {
  let sql = 'SELECT * FROM media_assets WHERE 1=1';
  const params: any[] = [];
  let paramIndex = 1;

  if (filters.folder) {
    sql += ` AND folder = $${paramIndex}`;
    params.push(filters.folder);
    paramIndex++;
  }

  if (filters.tags && filters.tags.length > 0) {
    sql += ` AND tags && $${paramIndex}`;
    params.push(filters.tags);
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

export async function getMediaById(id: string) {
  const media = await queryOne('SELECT * FROM media_assets WHERE id = $1', [id]);

  if (!media) {
    throw new ApiError(404, 'Media not found');
  }

  return media;
}

export async function updateMedia(
  id: string,
  updates: {
    altText?: string;
    caption?: string;
    credit?: string;
    tags?: string[];
  }
) {
  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  if (updates.altText !== undefined) {
    fields.push(`alt_text = $${paramIndex}`);
    params.push(updates.altText);
    paramIndex++;
  }

  if (updates.caption !== undefined) {
    fields.push(`caption = $${paramIndex}`);
    params.push(updates.caption);
    paramIndex++;
  }

  if (updates.credit !== undefined) {
    fields.push(`credit = $${paramIndex}`);
    params.push(updates.credit);
    paramIndex++;
  }

  if (updates.tags !== undefined) {
    fields.push(`tags = $${paramIndex}`);
    params.push(updates.tags);
    paramIndex++;
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  await query(
    `UPDATE media_assets SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await queryOne('SELECT * FROM media_assets WHERE id = $1', [id]);
}

async function countMediaReferences(id: string): Promise<number> {
  // Only tables/columns that exist in this project's schema.
  // videos uses thumbnail_url (YouTube), not hero_image_id.
  const references = [
    { table: 'team_members', column: 'image_id' },
    { table: 'stories', column: 'hero_image_id' },
    { table: 'stories', column: 'card_image_id' },
    { table: 'works', column: 'hero_image_id' },
    { table: 'campaigns', column: 'hero_image_id' },
    { table: 'articles', column: 'hero_image_id' },
    { table: 'reports', column: 'cover_image_id' },
    { table: 'site_settings', column: 'logo_media_id' },
  ];

  let total = 0;

  for (const { table, column } of references) {
    try {
      const result = await queryOne<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM ${table} WHERE ${column} = $1`,
        [id]
      );
      total += Number(result?.count || 0);
    } catch {
      // Skip if a legacy table/column is not present in this database.
    }
  }

  return total;
}

export async function deleteMedia(id: string) {
  const media = await queryOne<any>('SELECT cloudinary_public_id FROM media_assets WHERE id = $1', [id]);

  if (!media) {
    throw new ApiError(404, 'Media not found');
  }

  const references = await countMediaReferences(id);
  if (references > 0) {
    throw new ApiError(
      409,
      'This image is still used by content on the site. Remove it from team members, stories, campaigns, or other pages first.'
    );
  }

  await deleteImage(media.cloudinary_public_id);
  await query('DELETE FROM media_assets WHERE id = $1', [id]);

  return { success: true };
}
