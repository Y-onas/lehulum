import { query, queryOne } from '../../config/database.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function listTeamDepartments() {
  return await query(
    `SELECT td.*,
      (SELECT COUNT(*) FROM team_members WHERE department_id = td.id) AS member_count
     FROM team_departments td
     ORDER BY td.sort_order ASC, td.name ASC`
  );
}

export async function getTeamDepartmentById(id: string) {
  const department = await queryOne('SELECT * FROM team_departments WHERE id = $1', [id]);

  if (!department) {
    throw new ApiError(404, 'Team department not found');
  }

  return department;
}

export async function createTeamDepartment(data: {
  name: string;
  description?: string;
  sortOrder?: number;
}) {
  const id = `dept-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const baseSlug = slugify(data.name);
  const existingSlugs = await query<{ slug: string }>(
    'SELECT slug FROM team_departments WHERE slug LIKE $1',
    [`${baseSlug}%`]
  );
  const slug = generateUniqueSlug(baseSlug, existingSlugs.map((row) => row.slug));

  await query(
    `INSERT INTO team_departments (id, name, slug, description, sort_order)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, data.name, slug, data.description || null, data.sortOrder ?? 0]
  );

  return await getTeamDepartmentById(id);
}

export async function updateTeamDepartment(
  id: string,
  data: { name?: string; description?: string; sortOrder?: number }
) {
  const department = await queryOne('SELECT id FROM team_departments WHERE id = $1', [id]);

  if (!department) {
    throw new ApiError(404, 'Team department not found');
  }

  const fields: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (data.name !== undefined) {
    fields.push(`name = $${paramIndex}`);
    params.push(data.name);
    paramIndex++;
  }

  if (data.description !== undefined) {
    fields.push(`description = $${paramIndex}`);
    params.push(data.description);
    paramIndex++;
  }

  if (data.sortOrder !== undefined) {
    fields.push(`sort_order = $${paramIndex}`);
    params.push(data.sortOrder);
    paramIndex++;
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  await query(
    `UPDATE team_departments SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  if (data.name !== undefined) {
    await query(
      `UPDATE team_members SET department = $1, updated_at = CURRENT_TIMESTAMP WHERE department_id = $2`,
      [data.name, id]
    );
  }

  return await getTeamDepartmentById(id);
}

export async function deleteTeamDepartment(id: string) {
  const usage = await queryOne<{ count: number }>(
    'SELECT COUNT(*)::int AS count FROM team_members WHERE department_id = $1',
    [id]
  );

  if ((usage?.count || 0) > 0) {
    throw new ApiError(400, `Cannot delete department — it is assigned to ${usage?.count} team member(s)`);
  }

  const result = await query('DELETE FROM team_departments WHERE id = $1 RETURNING id', [id]);

  if (result.length === 0) {
    throw new ApiError(404, 'Team department not found');
  }

  return { success: true };
}

export async function resolveDepartmentFields(data: {
  departmentId?: string | null;
  department?: string | null;
}) {
  if (data.departmentId) {
    const department = await getTeamDepartmentById(data.departmentId);
    return {
      departmentId: department.id,
      departmentName: department.name as string,
    };
  }

  if (data.department?.trim()) {
    const name = data.department.trim();
    const existing = await queryOne<{ id: string; name: string }>(
      'SELECT id, name FROM team_departments WHERE LOWER(name) = LOWER($1) LIMIT 1',
      [name]
    );

    if (existing) {
      return { departmentId: existing.id, departmentName: existing.name };
    }

    return { departmentId: null, departmentName: name };
  }

  return { departmentId: null, departmentName: null };
}
