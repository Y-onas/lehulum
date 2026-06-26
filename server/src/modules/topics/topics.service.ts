import { query, queryOne } from '../../config/database.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function listTopics() {
  return await query(
    `SELECT t.*, 
      (SELECT COUNT(*) FROM article_topics WHERE topic_id = t.id) as article_count,
      (SELECT COUNT(*) FROM story_topics WHERE topic_id = t.id) as story_count
     FROM topics t
     ORDER BY t.name ASC`
  );
}

export async function getTopicById(id: string) {
  const topic = await queryOne('SELECT * FROM topics WHERE id = $1', [id]);
  
  if (!topic) {
    throw new ApiError(404, 'Topic not found');
  }

  return topic;
}

export async function createTopic(data: { name: string; description?: string; color?: string }) {
  const id = `t-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Generate unique slug
  const baseSlug = slugify(data.name);
  const existingSlugs = await query<{ slug: string }>(
    'SELECT slug FROM topics WHERE slug LIKE $1',
    [`${baseSlug}%`]
  );
  const slug = generateUniqueSlug(baseSlug, existingSlugs.map(s => s.slug));

  await query(
    `INSERT INTO topics (id, name, slug, description, color)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, data.name, slug, data.description || null, data.color || null]
  );

  return await getTopicById(id);
}

export async function updateTopic(id: string, data: any) {
  const topic = await queryOne('SELECT id FROM topics WHERE id = $1', [id]);
  
  if (!topic) {
    throw new ApiError(404, 'Topic not found');
  }

  const fields: string[] = [];
  const params: any[] = [];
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

  if (data.color !== undefined) {
    fields.push(`color = $${paramIndex}`);
    params.push(data.color);
    paramIndex++;
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  await query(
    `UPDATE topics SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await getTopicById(id);
}

export async function deleteTopic(id: string) {
  // Check if topic is in use by articles or stories
  const articleUsage = await queryOne<{ count: number }>(
    'SELECT COUNT(*) as count FROM article_topics WHERE topic_id = $1',
    [id]
  );
  
  const storyUsage = await queryOne<{ count: number }>(
    'SELECT COUNT(*) as count FROM story_topics WHERE topic_id = $1',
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
    throw new ApiError(400, `Cannot delete topic - it is used by ${usageDetails.join(' and ')}`);
  }

  const result = await query('DELETE FROM topics WHERE id = $1 RETURNING id', [id]);
  
  if (result.length === 0) {
    throw new ApiError(404, 'Topic not found');
  }

  return { success: true };
}
