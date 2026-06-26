import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function createOutreachRequest(data: {
  town: string;
  region: string;
  contactPerson: string;
  phone: string;
  email?: string;
  mainNeed: string;
  expectedPatients?: number;
  message?: string;
}) {
  const id = `or-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  await query(
    `INSERT INTO outreach_requests 
     (id, town, region, contact_person, phone, email, main_need, expected_patients, message, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      id,
      data.town,
      data.region,
      data.contactPerson,
      data.phone,
      data.email || null,
      data.mainNeed,
      data.expectedPatients || null,
      data.message || null,
      'new'
    ]
  );

  return await queryOne('SELECT * FROM outreach_requests WHERE id = $1', [id]);
}

export async function listOutreachRequests(filters?: {
  status?: string;
  limit?: number;
  offset?: number;
}) {
  let sql = `
    SELECT 
      orq.*,
      au.name as assigned_to_name
    FROM outreach_requests orq
    LEFT JOIN admin_users au ON orq.assigned_to = au.id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (filters?.status) {
    sql += ` AND orq.status = $${paramIndex}`;
    params.push(filters.status);
    paramIndex++;
  }

  sql += ' ORDER BY orq.created_at DESC';

  if (filters?.limit) {
    sql += ` LIMIT $${paramIndex}`;
    params.push(filters.limit);
    paramIndex++;
  }

  if (filters?.offset) {
    sql += ` OFFSET $${paramIndex}`;
    params.push(filters.offset);
  }

  return await query(sql, params);
}

export async function updateOutreachRequest(
  id: string,
  data: {
    status?: string;
    assignedTo?: string;
    notes?: string;
  }
) {
  const request = await queryOne('SELECT id FROM outreach_requests WHERE id = $1', [id]);
  if (!request) {
    throw new ApiError(404, 'Outreach request not found');
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  if (data.status) {
    fields.push(`status = $${paramIndex}`);
    params.push(data.status);
    paramIndex++;
  }

  if (data.assignedTo !== undefined) {
    fields.push(`assigned_to = $${paramIndex}`);
    params.push(data.assignedTo);
    paramIndex++;
  }

  if (data.notes !== undefined) {
    fields.push(`notes = $${paramIndex}`);
    params.push(data.notes);
    paramIndex++;
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  await query(
    `UPDATE outreach_requests SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await queryOne('SELECT * FROM outreach_requests WHERE id = $1', [id]);
}
