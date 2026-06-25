import { query, queryOne, transaction } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';

export async function listArticles(filters: {
  status?: string;
  topicId?: string;
  locationId?: string;
  featured?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  let sql = `
    SELECT 
      a.*,
      l.name as location_name,
      COALESCE(
        json_agg(
          DISTINCT jsonb_build_object('id', t.id, 'name', t.name, 'slug', t.slug)
        ) FILTER (WHERE t.id IS NOT NULL),
        '[]'
      ) as topics
    FROM articles a
    LEFT JOIN locations l ON a.location_id = l.id
    LEFT JOIN article_topics at ON a.id = at.article_id
    LEFT JOIN topics t ON at.topic_id = t.id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIndex = 1;

  if (filters.status) {
    sql += ` AND a.status = $${paramIndex}`;
    params.push(filters.status);
    paramIndex++;
  }

  if (filters.topicId) {
    sql += ` AND EXISTS (
      SELECT 1 FROM article_topics 
      WHERE article_id = a.id AND topic_id = $${paramIndex}
    )`;
    params.push(filters.topicId);
    paramIndex++;
  }

  if (filters.locationId) {
    sql += ` AND a.location_id = $${paramIndex}`;
    params.push(filters.locationId);
    paramIndex++;
  }

  if (filters.featured !== undefined) {
    sql += ` AND a.featured = $${paramIndex}`;
    params.push(filters.featured);
    paramIndex++;
  }

  if (filters.search) {
    sql += ` AND (
      a.title ILIKE $${paramIndex} OR 
      a.excerpt ILIKE $${paramIndex} OR
      a.author_name ILIKE $${paramIndex}
    )`;
    params.push(`%${filters.search}%`);
    paramIndex++;
  }

  sql += ` GROUP BY a.id, l.name ORDER BY a.created_at DESC`;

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

export async function getArticleById(id: string) {
  const article = await queryOne(
    `SELECT a.*, l.name as location_name
     FROM articles a
     LEFT JOIN locations l ON a.location_id = l.id
     WHERE a.id = $1`,
    [id]
  );

  if (!article) {
    throw new ApiError(404, 'Article not found');
  }

  // Get topics
  const topics = await query(
    `SELECT t.id, t.name, t.slug
     FROM topics t
     JOIN article_topics at ON t.id = at.topic_id
     WHERE at.article_id = $1`,
    [id]
  );

  // Get blocks
  const blocks = await query(
    `SELECT * FROM article_blocks
     WHERE article_id = $1
     ORDER BY sort_order ASC`,
    [id]
  );

  return {
    ...article,
    topics,
    blocks,
  };
}

export async function createArticle(data: any, createdBy: string) {
  const id = `a-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Generate unique slug
  const baseSlug = slugify(data.title);
  const existingSlugs = await query<{ slug: string }>(
    'SELECT slug FROM articles WHERE slug LIKE $1',
    [`${baseSlug}%`]
  );
  const slug = generateUniqueSlug(baseSlug, existingSlugs.map(s => s.slug));

  await transaction(async (client) => {
    // Insert article
    await client.query(
      `INSERT INTO articles 
       (id, title, slug, excerpt, article_type, location_id, author_name, author_role,
        hero_image_id, hero_video_url, featured, patient_consent_confirmed,
        seo_title, seo_description, created_by, updated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $15)`,
      [
        id, data.title, slug, data.excerpt || null, data.articleType || 'article',
        data.locationId || null, data.authorName || null, data.authorRole || null,
        data.heroImageId || null, data.heroVideoUrl || null, data.featured || false,
        data.patientConsentConfirmed || false, data.seoTitle || null,
        data.seoDescription || null, createdBy
      ]
    );

    // Insert topics
    if (data.topicIds && data.topicIds.length > 0) {
      for (const topicId of data.topicIds) {
        await client.query(
          'INSERT INTO article_topics (article_id, topic_id) VALUES ($1, $2)',
          [id, topicId]
        );
      }
    }
  });

  return await getArticleById(id);
}

export async function updateArticle(id: string, data: any, updatedBy: string) {
  const article = await queryOne('SELECT id FROM articles WHERE id = $1', [id]);
  if (!article) {
    throw new ApiError(404, 'Article not found');
  }

  await transaction(async (client) => {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    const allowedFields = [
      'title', 'excerpt', 'article_type', 'location_id', 'author_name', 'author_role',
      'hero_image_id', 'hero_video_url', 'featured', 'patient_consent_confirmed',
      'medical_reviewed', 'privacy_reviewed', 'seo_title', 'seo_description', 'publish_date'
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

      await client.query(
        `UPDATE articles SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
        params
      );
    }

    // Update topics if provided
    if (data.topicIds !== undefined) {
      await client.query('DELETE FROM article_topics WHERE article_id = $1', [id]);
      
      if (data.topicIds.length > 0) {
        for (const topicId of data.topicIds) {
          await client.query(
            'INSERT INTO article_topics (article_id, topic_id) VALUES ($1, $2)',
            [id, topicId]
          );
        }
      }
    }
  });

  return await getArticleById(id);
}

export async function deleteArticle(id: string) {
  const result = await query('DELETE FROM articles WHERE id = $1 RETURNING id', [id]);
  
  if (result.length === 0) {
    throw new ApiError(404, 'Article not found');
  }

  return { success: true };
}

export async function changeArticleStatus(
  id: string, 
  newStatus: string, 
  updatedBy: string
) {
  const validStatuses = [
    'draft', 'ready_for_review', 'needs_changes', 'medical_review',
    'approved', 'scheduled', 'published', 'archived'
  ];

  if (!validStatuses.includes(newStatus)) {
    throw new ApiError(400, 'Invalid status');
  }

  await query(
    `UPDATE articles 
     SET status = $1, updated_by = $2, updated_at = CURRENT_TIMESTAMP
     WHERE id = $3`,
    [newStatus, updatedBy, id]
  );

  return await getArticleById(id);
}
