import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function listPartners(options?: { publishedOnly?: boolean }) {
  let sql = 'SELECT * FROM partners';
  const params: unknown[] = [];

  if (options?.publishedOnly) {
    sql += ' WHERE published = true';
  }

  sql += ' ORDER BY sort_order ASC, created_at ASC';

  return await query(sql, params);
}

export async function getPartnerById(id: string) {
  const partner = await queryOne('SELECT * FROM partners WHERE id = $1', [id]);

  if (!partner) {
    throw new ApiError(404, 'Partner not found');
  }

  return partner;
}

export async function createPartner(data: {
  name: string;
  logo?: string;
  websiteUrl?: string;
  sortOrder?: number;
  published?: boolean;
}) {
  const id = `partner-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const maxOrder = await queryOne<{ max: number | null }>(
    'SELECT MAX(sort_order) as max FROM partners'
  );
  const sortOrder = data.sortOrder ?? (maxOrder?.max != null ? maxOrder.max + 1 : 0);

  await query(
    `INSERT INTO partners (id, name, logo, website_url, sort_order, published)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      id,
      data.name,
      data.logo || null,
      data.websiteUrl || null,
      sortOrder,
      data.published !== false,
    ]
  );

  return await getPartnerById(id);
}

export async function updatePartner(
  id: string,
  data: {
    name?: string;
    logo?: string;
    websiteUrl?: string;
    sortOrder?: number;
    published?: boolean;
  }
) {
  const partner = await queryOne('SELECT id FROM partners WHERE id = $1', [id]);

  if (!partner) {
    throw new ApiError(404, 'Partner not found');
  }

  const fields: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (data.name !== undefined) {
    fields.push(`name = $${paramIndex}`);
    params.push(data.name);
    paramIndex++;
  }

  if (data.logo !== undefined) {
    fields.push(`logo = $${paramIndex}`);
    params.push(data.logo || null);
    paramIndex++;
  }

  if (data.websiteUrl !== undefined) {
    fields.push(`website_url = $${paramIndex}`);
    params.push(data.websiteUrl || null);
    paramIndex++;
  }

  if (data.sortOrder !== undefined) {
    fields.push(`sort_order = $${paramIndex}`);
    params.push(data.sortOrder);
    paramIndex++;
  }

  if (data.published !== undefined) {
    fields.push(`published = $${paramIndex}`);
    params.push(data.published);
    paramIndex++;
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  await query(
    `UPDATE partners SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await getPartnerById(id);
}

export async function deletePartner(id: string) {
  const result = await query('DELETE FROM partners WHERE id = $1 RETURNING id', [id]);

  if (result.length === 0) {
    throw new ApiError(404, 'Partner not found');
  }

  return { success: true };
}
