import { query, queryOne } from '../../config/database.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function listLocations(filters?: { featured?: boolean }) {
  let sql = `
    SELECT l.*, 
      (SELECT COUNT(*) FROM articles WHERE location_id = l.id) as article_count,
      (SELECT COUNT(*) FROM stories WHERE location_id = l.id) as story_count
    FROM locations l
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (filters?.featured !== undefined) {
    sql += ` AND l.featured = $${paramIndex}`;
    params.push(filters.featured);
    paramIndex++;
  }

  sql += ' ORDER BY l.name ASC';

  return await query(sql, params);
}

export async function getLocationById(id: string) {
  const location = await queryOne('SELECT * FROM locations WHERE id = $1', [id]);
  
  if (!location) {
    throw new ApiError(404, 'Location not found');
  }

  return location;
}

export async function createLocation(data: {
  name: string;
  region?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  featured?: boolean;
}) {
  const id = `loc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Generate unique slug
  const baseSlug = slugify(data.name);
  const existingSlugs = await query<{ slug: string}>(
    'SELECT slug FROM locations WHERE slug LIKE $1',
    [`${baseSlug}%`]
  );
  const slug = generateUniqueSlug(baseSlug, existingSlugs.map(s => s.slug));

  await query(
    `INSERT INTO locations (id, name, slug, region, description, latitude, longitude, featured)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      data.name,
      slug,
      data.region || null,
      data.description || null,
      data.latitude ?? null,
      data.longitude ?? null,
      data.featured || false,
    ]
  );

  return await getLocationById(id);
}

export async function updateLocation(id: string, data: any) {
  const location = await queryOne('SELECT id FROM locations WHERE id = $1', [id]);
  
  if (!location) {
    throw new ApiError(404, 'Location not found');
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  const allowedFields = ['name', 'region', 'description', 'latitude', 'longitude', 'featured'];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      fields.push(`${field} = $${paramIndex}`);
      params.push(data[field]);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  await query(
    `UPDATE locations SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await getLocationById(id);
}

export async function deleteLocation(id: string) {
  // Check if location is in use by articles or stories
  const articleUsage = await queryOne<{ count: number }>(
    'SELECT COUNT(*) as count FROM articles WHERE location_id = $1',
    [id]
  );
  
  const storyUsage = await queryOne<{ count: number }>(
    'SELECT COUNT(*) as count FROM stories WHERE location_id = $1',
    [id]
  );

  const totalUsage = (articleUsage?.count || 0) + (storyUsage?.count || 0);

  if (totalUsage > 0) {
    const usageDetails = [];
    if (articleUsage && articleUsage.count > 0) {
      usageDetails.push(`${articleUsage.count} articles`);
    }
    if (storyUsage && storyUsage.count > 0) {
      usageDetails.push(`${storyUsage.count} stories`);
    }
    throw new ApiError(400, `Cannot delete location - it is used by ${usageDetails.join(' and ')}`);
  }

  const result = await query('DELETE FROM locations WHERE id = $1 RETURNING id', [id]);
  
  if (result.length === 0) {
    throw new ApiError(404, 'Location not found');
  }

  return { success: true };
}
