import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';

export async function listDonationPackages(filters?: { campaignId?: string; active?: boolean }) {
  let sql = `
    SELECT 
      dp.*,
      c.title as campaign_title
    FROM donation_packages dp
    LEFT JOIN campaigns c ON dp.linked_campaign_id = c.id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (filters?.campaignId) {
    sql += ` AND dp.linked_campaign_id = $${paramIndex}`;
    params.push(filters.campaignId);
    paramIndex++;
  }

  if (filters?.active !== undefined) {
    sql += ` AND dp.active = $${paramIndex}`;
    params.push(filters.active);
    paramIndex++;
  }

  sql += ' ORDER BY dp.sort_order ASC, dp.amount ASC';

  return await query(sql, params);
}

export async function getDonationPackageById(id: string) {
  const pkg = await queryOne(
    `SELECT dp.*, c.title as campaign_title
     FROM donation_packages dp
     LEFT JOIN campaigns c ON dp.linked_campaign_id = c.id
     WHERE dp.id = $1`,
    [id]
  );

  if (!pkg) {
    throw new ApiError(404, 'Donation package not found');
  }

  return pkg;
}

export async function createDonationPackage(data: any) {
  const id = `dp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const baseSlug = slugify(data.title);
  const existingSlugs = await query<{ slug: string }>(
    'SELECT slug FROM donation_packages WHERE slug LIKE $1',
    [`${baseSlug}%`]
  );
  const slug = generateUniqueSlug(baseSlug, existingSlugs.map(s => s.slug));

  await query(
    `INSERT INTO donation_packages 
     (id, title, slug, amount, currency, description, what_it_covers, icon,
      linked_campaign_id, active, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      id, data.title, slug, data.amount, data.currency || 'ETB',
      data.description || null, data.whatItCovers || null, data.icon || null,
      data.linkedCampaignId || null, data.active !== false, data.sortOrder || 0
    ]
  );

  return await getDonationPackageById(id);
}

export async function updateDonationPackage(id: string, data: any) {
  const pkg = await queryOne('SELECT id FROM donation_packages WHERE id = $1', [id]);
  if (!pkg) {
    throw new ApiError(404, 'Donation package not found');
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const allowedFields = [
    'title', 'amount', 'currency', 'description', 'what_it_covers', 'icon',
    'linked_campaign_id', 'active', 'sort_order'
  ];

  for (const field of allowedFields) {
    const camelField = field.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    if (data[camelField] !== undefined) {
      fields.push(`${field} = $${paramIndex}`);
      params.push(data[camelField]);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  await query(
    `UPDATE donation_packages SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await getDonationPackageById(id);
}

export async function deleteDonationPackage(id: string) {
  const result = await query('DELETE FROM donation_packages WHERE id = $1 RETURNING id', [id]);
  
  if (result.length === 0) {
    throw new ApiError(404, 'Donation package not found');
  }

  return { success: true };
}
