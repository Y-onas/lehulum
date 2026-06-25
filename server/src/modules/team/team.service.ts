import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';

export async function listTeamMembers(filters?: { featured?: boolean; published?: boolean }) {
  let sql = `
    SELECT t.*, m.secure_url as image_url
    FROM team_members t
    LEFT JOIN media_assets m ON t.image_id = m.id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (filters?.featured !== undefined) {
    sql += ` AND t.featured = $${paramIndex}`;
    params.push(filters.featured);
    paramIndex++;
  }

  if (filters?.published !== undefined) {
    sql += ` AND t.published = $${paramIndex}`;
    params.push(filters.published);
    paramIndex++;
  }

  sql += ' ORDER BY t.sort_order ASC, t.name ASC';

  return await query(sql, params);
}

export async function getTeamMemberById(id: string) {
  const member = await queryOne(
    `SELECT t.*, m.secure_url as image_url
     FROM team_members t
     LEFT JOIN media_assets m ON t.image_id = m.id
     WHERE t.id = $1`,
    [id]
  );

  if (!member) {
    throw new ApiError(404, 'Team member not found');
  }

  return member;
}

export async function createTeamMember(data: any) {
  const id = `tm-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const baseSlug = slugify(data.name);
  const existingSlugs = await query<{ slug: string }>(
    'SELECT slug FROM team_members WHERE slug LIKE $1',
    [`${baseSlug}%`]
  );
  const slug = generateUniqueSlug(baseSlug, existingSlugs.map(s => s.slug));

  await query(
    `INSERT INTO team_members 
     (id, name, slug, role, specialty, bio, image_id, email, phone, department,
      qualifications, years_experience, featured, published, sort_order, social_links)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
    [
      id, data.name, slug, data.role || null, data.specialty || null,
      data.bio || null, data.imageId || null, data.email || null,
      data.phone || null, data.department || null, data.qualifications || null,
      data.yearsExperience || null, data.featured || false,
      data.published !== false, data.sortOrder || 0,
      JSON.stringify(data.socialLinks || [])
    ]
  );

  return await getTeamMemberById(id);
}

export async function updateTeamMember(id: string, data: any) {
  const member = await queryOne('SELECT id FROM team_members WHERE id = $1', [id]);
  if (!member) {
    throw new ApiError(404, 'Team member not found');
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const allowedFields = [
    'name', 'role', 'specialty', 'bio', 'image_id', 'email', 'phone', 'department',
    'qualifications', 'years_experience', 'featured', 'published', 'sort_order', 'social_links'
  ];

  for (const field of allowedFields) {
    const camelField = field.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    if (data[camelField] !== undefined) {
      // Special handling for social_links - convert to JSON
      if (field === 'social_links') {
        fields.push(`${field} = $${paramIndex}`);
        params.push(JSON.stringify(data[camelField]));
      } else {
        fields.push(`${field} = $${paramIndex}`);
        params.push(data[camelField]);
      }
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  await query(
    `UPDATE team_members SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await getTeamMemberById(id);
}

export async function deleteTeamMember(id: string) {
  const result = await query('DELETE FROM team_members WHERE id = $1 RETURNING id', [id]);
  
  if (result.length === 0) {
    throw new ApiError(404, 'Team member not found');
  }

  return { success: true };
}
