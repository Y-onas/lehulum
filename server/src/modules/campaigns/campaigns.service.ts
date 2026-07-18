import { query, queryOne, transaction } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';
import {
  isPublishedCampaignStatus,
  pruneOrphanSyncedVideos,
  replaceCampaignVideos,
  syncLinkedVideos,
} from '../videos/video-sync.service.js';

const CAMPAIGN_RAISED_FROM_PAYMENTS = `
  COALESCE(
    (
      SELECT SUM(pt.amount::numeric)
      FROM payment_transactions pt
      WHERE pt.campaign_id = c.id AND pt.status = 'success'
    ),
    0
  ) AS raised_amount
`;

export async function listCampaigns(filters: {
  status?: string;
  featured?: boolean;
  locationId?: string;
  limit?: number;
  offset?: number;
}) {
  let sql = `
    SELECT 
      c.*,
      l.name as location_name,
      mh.secure_url as hero_image_url,
      COALESCE(
        (SELECT COUNT(*) FROM donation_packages WHERE linked_campaign_id = c.id AND active = true),
        0
      ) as package_count,
      COALESCE(
        (
          SELECT array_agg(v.id ORDER BY v.created_at)
          FROM videos v
          INNER JOIN campaign_videos cv ON v.id = cv.video_id
          WHERE cv.campaign_id = c.id
        ),
        ARRAY[]::text[]
      ) AS video_ids,
      ${CAMPAIGN_RAISED_FROM_PAYMENTS}
    FROM campaigns c
    LEFT JOIN locations l ON c.location_id = l.id
    LEFT JOIN media_assets mh ON c.hero_image_id = mh.id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (filters.status) {
    sql += ` AND c.status = $${paramIndex}`;
    params.push(filters.status);
    paramIndex++;
  }

  if (filters.featured !== undefined) {
    sql += ` AND c.featured = $${paramIndex}`;
    params.push(filters.featured);
    paramIndex++;
  }

  if (filters.locationId) {
    sql += ` AND c.location_id = $${paramIndex}`;
    params.push(filters.locationId);
    paramIndex++;
  }

  sql += ' ORDER BY c.created_at DESC';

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

export async function getCampaignById(id: string) {
  const campaign = await queryOne(
    `SELECT c.*, l.name as location_name, mh.secure_url as hero_image_url,
            ${CAMPAIGN_RAISED_FROM_PAYMENTS}
     FROM campaigns c
     LEFT JOIN locations l ON c.location_id = l.id
     LEFT JOIN media_assets mh ON c.hero_image_id = mh.id
     WHERE c.id = $1`,
    [id]
  );

  if (!campaign) {
    throw new ApiError(404, 'Campaign not found');
  }

  // Get blocks
  const blocks = await query(
    `SELECT * FROM campaign_blocks
     WHERE campaign_id = $1
     ORDER BY sort_order ASC`,
    [id]
  );

  // Get associated videos
  const videos = await query(
    `SELECT v.* FROM videos v
     JOIN campaign_videos cv ON v.id = cv.video_id
     WHERE cv.campaign_id = $1`,
    [id]
  );

  // Get donation packages
  const packages = await query(
    `SELECT * FROM donation_packages
     WHERE linked_campaign_id = $1 AND active = true
     ORDER BY amount ASC`,
    [id]
  );

  return {
    ...campaign,
    blocks,
    videos,
    donation_packages: packages,
  };
}

export async function createCampaign(data: any, createdBy: string) {
  const id = `c-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Generate unique slug
  const baseSlug = slugify(data.title);
  const existingSlugs = await query<{ slug: string }>(
    'SELECT slug FROM campaigns WHERE slug LIKE $1',
    [`${baseSlug}%`]
  );
  const slug = generateUniqueSlug(baseSlug, existingSlugs.map(s => s.slug));

  await query(
    `INSERT INTO campaigns 
     (id, title, slug, summary, description, hero_image_id, location_id,
      goal_amount, raised_amount_manual, currency, start_date, end_date, featured,
      status, created_by, updated_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $15)`,
    [
      id, data.title, slug, data.summary || null, data.description || null,
      data.heroImageId || null, data.locationId || null,       data.goalAmount || null, 0, data.currency || 'ETB',
      data.startDate || null, data.endDate || null, data.featured || false,
      data.status || 'draft', createdBy
    ]
  );

  if (data.linkedVideos !== undefined) {
    const videoIds = await syncLinkedVideos(data.linkedVideos, {
      title: data.title,
      category: 'campaign',
      locationId: data.locationId || null,
      published: isPublishedCampaignStatus(data.status || 'draft'),
      createdBy,
    });
    await replaceCampaignVideos(id, videoIds);
  }

  return await getCampaignById(id);
}

export async function updateCampaign(id: string, data: any, updatedBy: string) {
  const campaign = await queryOne('SELECT id FROM campaigns WHERE id = $1', [id]);
  if (!campaign) {
    throw new ApiError(404, 'Campaign not found');
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const allowedFields = [
    'title', 'summary', 'description', 'hero_image_id', 'location_id',
    'goal_amount', 'currency', 'start_date', 'end_date',
    'featured', 'status'
  ];

  for (const field of allowedFields) {
    const camelField = field.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    if (data[camelField] !== undefined) {
      fields.push(`${field} = $${paramIndex}`);
      params.push(data[camelField]);
      paramIndex++;
    }
  }

  if (fields.length > 0) {
    fields.push(`updated_by = $${paramIndex}`);
    params.push(updatedBy);
    paramIndex++;

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);

    await query(
      `UPDATE campaigns SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
      params
    );
  }

  if (data.linkedVideos !== undefined) {
    const campaignMeta = await queryOne<{ title: string; location_id: string | null; status: string }>(
      'SELECT title, location_id, status FROM campaigns WHERE id = $1',
      [id]
    );

    const videoIds = await syncLinkedVideos(data.linkedVideos, {
      title: data.title || campaignMeta?.title,
      category: 'campaign',
      locationId: data.locationId ?? campaignMeta?.location_id ?? null,
      published: isPublishedCampaignStatus(data.status || campaignMeta?.status),
      createdBy: updatedBy,
    });
    await replaceCampaignVideos(id, videoIds);
  }

  return await getCampaignById(id);
}

export async function deleteCampaign(id: string) {
  const result = await query('DELETE FROM campaigns WHERE id = $1 RETURNING id', [id]);
  
  if (result.length === 0) {
    throw new ApiError(404, 'Campaign not found');
  }

  await pruneOrphanSyncedVideos();

  return { success: true };
}

export async function addCampaignBlock(campaignId: string, blockData: any) {
  const campaign = await queryOne('SELECT id FROM campaigns WHERE id = $1', [campaignId]);
  if (!campaign) {
    throw new ApiError(404, 'Campaign not found');
  }

  const maxOrder = await queryOne<{ max: number }>(
    'SELECT COALESCE(MAX(sort_order), -1) as max FROM campaign_blocks WHERE campaign_id = $1',
    [campaignId]
  );

  const sortOrder = blockData.sortOrder !== undefined 
    ? blockData.sortOrder 
    : (maxOrder?.max ?? -1) + 1;

  const id = `cb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  await query(
    `INSERT INTO campaign_blocks (id, campaign_id, type, sort_order, data)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, campaignId, blockData.type, sortOrder, JSON.stringify(blockData.data)]
  );

  return await queryOne('SELECT * FROM campaign_blocks WHERE id = $1', [id]);
}
