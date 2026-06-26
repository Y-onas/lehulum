import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function createContactSubmission(data: {
  fullName: string;
  email: string;
  phone?: string;
  reason?: string;
  message: string;
}) {
  const id = `cs-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  await query(
    `INSERT INTO contact_submissions 
     (id, full_name, email, phone, reason, message, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      data.fullName,
      data.email,
      data.phone || null,
      data.reason || null,
      data.message,
      'new'
    ]
  );

  return await queryOne('SELECT * FROM contact_submissions WHERE id = $1', [id]);
}

export async function listContactSubmissions(filters?: {
  status?: string;
  limit?: number;
  offset?: number;
}) {
  let sql = `
    SELECT 
      cs.*,
      au.name as assigned_to_name
    FROM contact_submissions cs
    LEFT JOIN admin_users au ON cs.assigned_to = au.id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (filters?.status) {
    sql += ` AND cs.status = $${paramIndex}`;
    params.push(filters.status);
    paramIndex++;
  }

  sql += ' ORDER BY cs.created_at DESC';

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

export async function updateContactSubmission(
  id: string,
  data: {
    status?: string;
    assignedTo?: string;
    notes?: string;
  }
) {
  const submission = await queryOne('SELECT id FROM contact_submissions WHERE id = $1', [id]);
  if (!submission) {
    throw new ApiError(404, 'Contact submission not found');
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
    `UPDATE contact_submissions SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await queryOne('SELECT * FROM contact_submissions WHERE id = $1', [id]);
}
