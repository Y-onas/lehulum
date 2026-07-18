import { query, queryOne, transaction } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';
import {
  isPublishedWorkStatus,
  pruneOrphanSyncedVideos,
  replaceWorkVideos,
  syncLinkedVideos,
} from '../videos/video-sync.service.js';

export async function listWorks(filters: {
  status?: string;
  locationId?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
}) {
  let sql = `
    SELECT 
      w.*,
      l.name as location_name,
      l.region as location_region,
      mh.secure_url as hero_image_url,
      COALESCE(
        (
          SELECT array_agg(v.id ORDER BY v.created_at)
          FROM videos v
          INNER JOIN work_videos wv ON v.id = wv.video_id
          WHERE wv.work_id = w.id
        ),
        ARRAY[]::text[]
      ) AS video_ids
    FROM works w
    LEFT JOIN locations l ON w.location_id = l.id
    LEFT JOIN media_assets mh ON w.hero_image_id = mh.id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (filters.status) {
    sql += ` AND w.status = $${paramIndex}`;
    params.push(filters.status);
    paramIndex++;
  }

  if (filters.locationId) {
    sql += ` AND w.location_id = $${paramIndex}`;
    params.push(filters.locationId);
    paramIndex++;
  }

  if (filters.featured !== undefined) {
    sql += ` AND w.featured = $${paramIndex}`;
    params.push(filters.featured);
    paramIndex++;
  }

  sql += ' ORDER BY w.date_started DESC, w.created_at DESC';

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

export async function getWorkById(id: string) {
  const work = await queryOne(
    `SELECT w.*, l.name as location_name, l.region as location_region,
            mh.secure_url as hero_image_url
     FROM works w
     LEFT JOIN locations l ON w.location_id = l.id
     LEFT JOIN media_assets mh ON w.hero_image_id = mh.id
     WHERE w.id = $1`,
    [id]
  );

  if (!work) {
    throw new ApiError(404, 'Work not found');
  }

  // Get associated videos
  const videos = await query(
    `SELECT v.* FROM videos v
     JOIN work_videos wv ON v.id = wv.video_id
     WHERE wv.work_id = $1`,
    [id]
  );

  return {
    ...work,
    videos,
  };
}

export async function createWork(data: any, createdBy: string) {
  const id = `w-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const baseSlug = slugify(data.title);
  const existingSlugs = await query<{ slug: string }>(
    'SELECT slug FROM works WHERE slug LIKE $1',
    [`${baseSlug}%`]
  );
  const slug = generateUniqueSlug(baseSlug, existingSlugs.map(s => s.slug));

  await transaction(async (client) => {
    await client.query(
      `INSERT INTO works 
       (id, title, slug, project_type, location_id, date_started, date_completed, summary, description,
        hero_image_id, services_provided, patients_screened, consultations_completed,
       referrals_made, procedures_supported, status, featured, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $18)`,
      [
        id, data.title, slug, data.projectType || 'Mission', data.locationId || null, data.dateStarted || null,
        data.dateCompleted || null, data.summary || null, data.description || null,
        data.heroImageId || null, data.servicesProvided ? JSON.stringify(data.servicesProvided) : null,
        data.patientsScreened || null, data.consultationsCompleted || null,
        data.referralsMade || null, data.proceduresSupported || null,
        data.status || 'active', data.featured || false, createdBy
      ]
    );

    // Link videos if provided
    if (data.linkedVideos !== undefined) {
      const videoIds = await syncLinkedVideos(data.linkedVideos, {
        title: data.title,
        category: 'work',
        locationId: data.locationId || null,
        published: isPublishedWorkStatus(data.status || 'active'),
        createdBy,
        client,
      });
      await replaceWorkVideos(id, videoIds, client);
    } else if (data.videoIds && data.videoIds.length > 0) {
      for (const videoId of data.videoIds) {
        await client.query(
          'INSERT INTO work_videos (work_id, video_id) VALUES ($1, $2)',
          [id, videoId]
        );
      }
    }
  });

  return await getWorkById(id);
}

export async function updateWork(id: string, data: any, updatedBy: string) {
  const work = await queryOne('SELECT id FROM works WHERE id = $1', [id]);
  if (!work) {
    throw new ApiError(404, 'Work not found');
  }

  await transaction(async (client) => {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    const allowedFields = [
      'title', 'project_type', 'location_id', 'date_started', 'date_completed', 'summary', 'description',
      'hero_image_id', 'services_provided', 'patients_screened', 'consultations_completed',
      'referrals_made', 'procedures_supported', 'status', 'featured'
    ];

    for (const field of allowedFields) {
      const camelField = field.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      if (data[camelField] !== undefined) {
        if (field === 'services_provided' && data[camelField]) {
          fields.push(`${field} = $${paramIndex}`);
          params.push(JSON.stringify(data[camelField]));
        } else {
          fields.push(`${field} = $${paramIndex}`);
          params.push(data[camelField]);
        }
        paramIndex++;
      }
    }

    if (fields.length > 0) {
      fields.push(`updated_by = $${paramIndex}`);
      params.push(updatedBy);
      paramIndex++;

      fields.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(id);

      await client.query(
        `UPDATE works SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
        params
      );
    }

    // Update videos if provided
    if (data.linkedVideos !== undefined) {
      const workMeta = await client.query(
        'SELECT title, location_id, status FROM works WHERE id = $1',
        [id]
      );
      const meta = workMeta.rows[0];

      const videoIds = await syncLinkedVideos(data.linkedVideos, {
        title: data.title || meta?.title,
        category: 'work',
        locationId: data.locationId ?? meta?.location_id ?? null,
        published: isPublishedWorkStatus(data.status || meta?.status),
        createdBy: updatedBy,
        client,
      });
      await replaceWorkVideos(id, videoIds, client);
    } else if (data.videoIds !== undefined) {
      await client.query('DELETE FROM work_videos WHERE work_id = $1', [id]);
      
      if (data.videoIds.length > 0) {
        for (const videoId of data.videoIds) {
          await client.query(
            'INSERT INTO work_videos (work_id, video_id) VALUES ($1, $2)',
            [id, videoId]
          );
        }
      }

      await pruneOrphanSyncedVideos(client);
    }
  });

  return await getWorkById(id);
}

export async function deleteWork(id: string) {
  const result = await query('DELETE FROM works WHERE id = $1 RETURNING id', [id]);
  
  if (result.length === 0) {
    throw new ApiError(404, 'Work not found');
  }

  await pruneOrphanSyncedVideos();

  return { success: true };
}
