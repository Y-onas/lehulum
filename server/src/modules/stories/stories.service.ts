import { pool, query } from '../../config/database.js';
import { nanoid } from 'nanoid';
import { slugify } from '../../shared/utils/slugify.js';
import { CreateStoryInput, UpdateStoryInput, StoryQueryParams, ContentBlock, ImpactStat } from './stories.validation.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import {
  extractVideoEntriesFromBlocks,
  isPublishedStoryStatus,
  pruneOrphanSyncedVideos,
  syncContentBlockVideos,
} from '../videos/video-sync.service.js';
import type { PoolClient } from 'pg';

function nullIfEmpty(value: string | null | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  return value;
}

interface PaginatedResponse<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface Story {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  storyTypeId?: string;
  storyTypeName?: string;
  locationId?: string;
  locationName?: string;
  authorName?: string;
  authorRole?: string;
  authorId?: string;
  publishedDate?: string;
  readTimeMinutes?: number;
  heroImageId?: string;
  heroImageUrl?: string;
  cardImageId?: string;
  cardImageUrl?: string;
  isFeatured: boolean;
  status: string;
  patientConsentConfirmed: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
  topics?: Array<{ id: string; name: string; slug: string }>;
  contentBlocks?: ContentBlock[];
  impactStats?: ImpactStat[];
}

export class StoriesService {
  private async syncStoryVideos(
    client: PoolClient,
    storyId: string,
    userId: string,
    input: {
      title?: string;
      locationId?: string | null;
      status?: string;
      contentBlocks?: ContentBlock[];
    }
  ) {
    const storyResult = await client.query(
      'SELECT title, location_id, status FROM stories WHERE id = $1',
      [storyId]
    );
    const story = storyResult.rows[0];
    if (!story) return;

    let blocks = input.contentBlocks;
    if (!blocks) {
      const blocksResult = await client.query(
        'SELECT type, data FROM story_blocks WHERE story_id = $1 ORDER BY sort_order ASC',
        [storyId]
      );
      blocks = blocksResult.rows.map((row) => {
        const data = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
        return { type: row.type, ...(data || {}) };
      });
    }

    await syncContentBlockVideos(blocks || [], {
      title: input.title || story.title,
      category: 'story',
      locationId: input.locationId ?? story.location_id ?? null,
      published: isPublishedStoryStatus(input.status || story.status),
      createdBy: userId,
      client,
    });
  }

  // List stories with filtering and pagination
  async listStories(params: StoryQueryParams, userId?: string): Promise<PaginatedResponse<Story>> {
    const { 
      page, 
      limit, 
      status, 
      storyTypeId, 
      storyTypeSlug,
      locationId, 
      topicId, 
      isFeatured, 
      search,
      sortBy,
      sortOrder,
      includeDeleted
    } = params;

    const offset = (page - 1) * limit;
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    // Filter by status
    if (status && status !== 'all') {
      conditions.push(`s.status = $${paramIndex++}`);
      values.push(status);
    }

    // Filter deleted
    if (!includeDeleted) {
      conditions.push('s.deleted_at IS NULL');
    }

    // Filter by story type
    if (storyTypeId) {
      conditions.push(`s.story_type_id = $${paramIndex++}`);
      values.push(storyTypeId);
    }

    if (storyTypeSlug) {
      conditions.push(`s.story_type_id = (SELECT id FROM story_types WHERE slug = $${paramIndex++} LIMIT 1)`);
      values.push(storyTypeSlug);
    }

    // Filter by location
    if (locationId) {
      conditions.push(`s.location_id = $${paramIndex++}`);
      values.push(locationId);
    }

    // Filter by topic
    if (topicId) {
      conditions.push(`EXISTS (
        SELECT 1 FROM story_topics st 
        WHERE st.story_id = s.id AND st.topic_id = $${paramIndex++}
      )`);
      values.push(topicId);
    }

    // Filter by featured
    if (isFeatured !== undefined) {
      conditions.push(`s.is_featured = $${paramIndex++}`);
      values.push(isFeatured);
    }

    // Search
    if (search) {
      conditions.push(`(
        s.title ILIKE $${paramIndex} OR 
        s.excerpt ILIKE $${paramIndex} OR 
        s.author_name ILIKE $${paramIndex}
      )`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Determine sort column
    let sortColumn = 's.published_date';
    if (sortBy === 'createdAt') sortColumn = 's.created_at';
    else if (sortBy === 'updatedAt') sortColumn = 's.updated_at';
    else if (sortBy === 'title') sortColumn = 's.title';

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM stories s
      ${whereClause}
    `;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].total, 10);

    // Get stories
    const query = `
      SELECT 
        s.*,
        st.name as story_type_name,
        st.slug as story_type_slug,
        l.name as location_name,
        mh.secure_url as hero_image_url,
        mc.secure_url as card_image_url,
        (
          SELECT json_agg(
            json_build_object('id', t.id, 'name', t.name, 'slug', t.slug)
            ORDER BY t.name
          )
          FROM story_topics stt
          JOIN topics t ON t.id = stt.topic_id
          WHERE stt.story_id = s.id
        ) as topics
      FROM stories s
      LEFT JOIN story_types st ON st.id = s.story_type_id
      LEFT JOIN locations l ON l.id = s.location_id
      LEFT JOIN media_assets mh ON mh.id = s.hero_image_id
      LEFT JOIN media_assets mc ON mc.id = s.card_image_id
      ${whereClause}
      ORDER BY ${sortColumn} ${sortOrder.toUpperCase()}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    
    values.push(limit, offset);
    const result = await pool.query(query, values);

    const stories = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt,
      storyTypeId: row.story_type_id,
      storyTypeName: row.story_type_name,
      storyTypeSlug: row.story_type_slug,
      locationId: row.location_id,
      locationName: row.location_name,
      authorName: row.author_name,
      authorRole: row.author_role,
      authorId: row.author_id,
      publishedDate: row.published_date,
      readTimeMinutes: row.read_time_minutes,
      heroImageId: row.hero_image_id,
      heroImageUrl: row.hero_image_url,
      cardImageId: row.card_image_id,
      cardImageUrl: row.card_image_url,
      isFeatured: row.is_featured,
      status: row.status,
      patientConsentConfirmed: row.patient_consent_confirmed,
      seoTitle: row.seo_title,
      seoDescription: row.seo_description,
      createdBy: row.created_by,
      updatedBy: row.updated_by,
      deletedAt: row.deleted_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      topics: row.topics || []
    }));

    return {
      items: stories,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    };
  }

  // Get story by ID or slug
  async getStory(idOrSlug: string, includeDeleted: boolean = false): Promise<Story> {
    const query = `
      SELECT 
        s.*,
        st.name as story_type_name,
        st.slug as story_type_slug,
        l.name as location_name,
        l.region as location_region,
        mh.secure_url as hero_image_url,
        mc.secure_url as card_image_url,
        (
          SELECT json_agg(
            json_build_object('id', t.id, 'name', t.name, 'slug', t.slug)
            ORDER BY t.name
          )
          FROM story_topics stt
          JOIN topics t ON t.id = stt.topic_id
          WHERE stt.story_id = s.id
        ) as topics
      FROM stories s
      LEFT JOIN story_types st ON st.id = s.story_type_id
      LEFT JOIN locations l ON l.id = s.location_id
      LEFT JOIN media_assets mh ON mh.id = s.hero_image_id
      LEFT JOIN media_assets mc ON mc.id = s.card_image_id
      WHERE (s.id = $1 OR s.slug = $1)
      ${!includeDeleted ? 'AND s.deleted_at IS NULL' : ''}
      LIMIT 1
    `;

    const result = await pool.query(query, [idOrSlug]);
    
    if (result.rows.length === 0) {
      throw new ApiError(404, 'Story not found');
    }

    const row = result.rows[0];

    // Get content blocks
    const blocksQuery = `
      SELECT type, sort_order, data
      FROM story_blocks
      WHERE story_id = $1
      ORDER BY sort_order ASC
    `;
    const blocksResult = await pool.query(blocksQuery, [row.id]);
    const contentBlocks = blocksResult.rows.map(b => ({
      type: b.type,
      ...b.data
    }));

    // Get impact stats
    const statsQuery = `
      SELECT number, label
      FROM story_impact_stats
      WHERE story_id = $1
      ORDER BY sort_order ASC
    `;
    const statsResult = await pool.query(statsQuery, [row.id]);
    const impactStats = statsResult.rows;

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt,
      storyTypeId: row.story_type_id,
      storyTypeName: row.story_type_name,
      storyTypeSlug: row.story_type_slug,
      locationId: row.location_id,
      locationName: row.location_name,
      authorName: row.author_name,
      authorRole: row.author_role,
      authorId: row.author_id,
      publishedDate: row.published_date,
      readTimeMinutes: row.read_time_minutes,
      heroImageId: row.hero_image_id,
      heroImageUrl: row.hero_image_url,
      cardImageId: row.card_image_id,
      cardImageUrl: row.card_image_url,
      isFeatured: row.is_featured,
      status: row.status,
      patientConsentConfirmed: row.patient_consent_confirmed,
      seoTitle: row.seo_title,
      seoDescription: row.seo_description,
      createdBy: row.created_by,
      updatedBy: row.updated_by,
      deletedAt: row.deleted_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      topics: row.topics || [],
      contentBlocks,
      impactStats
    };
  }

  // Create story
  async createStory(input: CreateStoryInput, userId: string): Promise<Story> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const id = `st-${nanoid()}`;
      const slug = input.slug || slugify(input.title);

      // Check slug uniqueness
      const slugCheck = await client.query(
        'SELECT id FROM stories WHERE slug = $1',
        [slug]
      );
      if (slugCheck.rows.length > 0) {
        throw new ApiError(400, 'Slug already exists');
      }

      // Insert story
      const insertQuery = `
        INSERT INTO stories (
          id, title, slug, excerpt, story_type_id, location_id,
          author_name, author_role, author_id, published_date, read_time_minutes,
          hero_image_id, card_image_id, is_featured, status, patient_consent_confirmed,
          seo_title, seo_description, created_by, updated_by
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
        )
        RETURNING *
      `;

      const result = await client.query(insertQuery, [
        id,
        input.title,
        slug,
        input.excerpt ?? null,
        nullIfEmpty(input.storyTypeId) ?? null,
        nullIfEmpty(input.locationId) ?? null,
        input.authorName ?? null,
        input.authorRole ?? null,
        nullIfEmpty(input.authorId) ?? null,
        input.publishedDate ?? null,
        input.readTimeMinutes ?? null,
        nullIfEmpty(input.heroImageId) ?? null,
        nullIfEmpty(input.cardImageId) ?? null,
        input.isFeatured,
        input.status,
        input.patientConsentConfirmed,
        input.seoTitle ?? null,
        input.seoDescription ?? null,
        userId,
        userId,
      ]);

      // Insert topics
      if (input.topicIds && input.topicIds.length > 0) {
        for (const topicId of input.topicIds) {
          await client.query(
            'INSERT INTO story_topics (story_id, topic_id) VALUES ($1, $2)',
            [id, topicId]
          );
        }
      }

      // Insert content blocks
      if (input.contentBlocks && input.contentBlocks.length > 0) {
        for (let i = 0; i < input.contentBlocks.length; i++) {
          const block = input.contentBlocks[i];
          await client.query(
            'INSERT INTO story_blocks (id, story_id, type, sort_order, data) VALUES ($1, $2, $3, $4, $5)',
            [nanoid(), id, block.type, i, JSON.stringify(block)]
          );
        }
      }

      // Insert impact stats
      if (input.impactStats && input.impactStats.length > 0) {
        for (let i = 0; i < input.impactStats.length; i++) {
          const stat = input.impactStats[i];
          await client.query(
            'INSERT INTO story_impact_stats (id, story_id, number, label, sort_order) VALUES ($1, $2, $3, $4, $5)',
            [nanoid(), id, stat.number, stat.label, i]
          );
        }
      }

      await this.syncStoryVideos(client, id, userId, {
        title: input.title,
        locationId: input.locationId,
        status: input.status,
        contentBlocks: input.contentBlocks,
      });

      await client.query('COMMIT');
      return this.getStory(id);
    } catch (error) {
      await client.query('ROLLBACK');
      if ((error as { code?: string })?.code === '23503') {
        throw new ApiError(
          400,
          'Story references invalid related data (story type, location, image, or author). Please review the form and try again.'
        );
      }
      throw error;
    } finally {
      client.release();
    }
  }

  // Update story
  async updateStory(id: string, input: UpdateStoryInput, userId: string): Promise<Story> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Check story exists
      const existingCheck = await client.query(
        'SELECT id FROM stories WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );
      if (existingCheck.rows.length === 0) {
        throw new ApiError(404, 'Story not found');
      }

      // Check slug uniqueness if slug is being updated
      if (input.slug) {
        const slugCheck = await client.query(
          'SELECT id FROM stories WHERE slug = $1 AND id != $2',
          [input.slug, id]
        );
        if (slugCheck.rows.length > 0) {
          throw new ApiError(400, 'Slug already exists');
        }
      }

      // Build update query
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (input.title !== undefined) {
        updates.push(`title = $${paramIndex++}`);
        values.push(input.title);
      }
      if (input.slug !== undefined) {
        updates.push(`slug = $${paramIndex++}`);
        values.push(input.slug);
      }
      if (input.excerpt !== undefined) {
        updates.push(`excerpt = $${paramIndex++}`);
        values.push(input.excerpt);
      }
      if (input.storyTypeId !== undefined) {
        updates.push(`story_type_id = $${paramIndex++}`);
        values.push(nullIfEmpty(input.storyTypeId));
      }
      if (input.locationId !== undefined) {
        updates.push(`location_id = $${paramIndex++}`);
        values.push(nullIfEmpty(input.locationId));
      }
      if (input.authorName !== undefined) {
        updates.push(`author_name = $${paramIndex++}`);
        values.push(input.authorName);
      }
      if (input.authorRole !== undefined) {
        updates.push(`author_role = $${paramIndex++}`);
        values.push(input.authorRole);
      }
      if (input.authorId !== undefined) {
        updates.push(`author_id = $${paramIndex++}`);
        values.push(nullIfEmpty(input.authorId));
      }
      if (input.publishedDate !== undefined) {
        updates.push(`published_date = $${paramIndex++}`);
        values.push(input.publishedDate);
      }
      if (input.readTimeMinutes !== undefined) {
        updates.push(`read_time_minutes = $${paramIndex++}`);
        values.push(input.readTimeMinutes);
      }
      if (input.heroImageId !== undefined) {
        updates.push(`hero_image_id = $${paramIndex++}`);
        values.push(nullIfEmpty(input.heroImageId));
      }
      if (input.cardImageId !== undefined) {
        updates.push(`card_image_id = $${paramIndex++}`);
        values.push(nullIfEmpty(input.cardImageId));
      }
      if (input.isFeatured !== undefined) {
        updates.push(`is_featured = $${paramIndex++}`);
        values.push(input.isFeatured);
      }
      if (input.status !== undefined) {
        updates.push(`status = $${paramIndex++}`);
        values.push(input.status);
      }
      if (input.patientConsentConfirmed !== undefined) {
        updates.push(`patient_consent_confirmed = $${paramIndex++}`);
        values.push(input.patientConsentConfirmed);
      }
      if (input.seoTitle !== undefined) {
        updates.push(`seo_title = $${paramIndex++}`);
        values.push(input.seoTitle);
      }
      if (input.seoDescription !== undefined) {
        updates.push(`seo_description = $${paramIndex++}`);
        values.push(input.seoDescription);
      }

      updates.push(`updated_by = $${paramIndex++}`);
      values.push(userId);
      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      if (updates.length > 0) {
        const updateQuery = `
          UPDATE stories
          SET ${updates.join(', ')}
          WHERE id = $${paramIndex}
        `;
        await client.query(updateQuery, values);
      }

      // Update topics
      if (input.topicIds !== undefined) {
        await client.query('DELETE FROM story_topics WHERE story_id = $1', [id]);
        for (const topicId of input.topicIds) {
          await client.query(
            'INSERT INTO story_topics (story_id, topic_id) VALUES ($1, $2)',
            [id, topicId]
          );
        }
      }

      // Update content blocks
      if (input.contentBlocks !== undefined) {
        await client.query('DELETE FROM story_blocks WHERE story_id = $1', [id]);
        for (let i = 0; i < input.contentBlocks.length; i++) {
          const block = input.contentBlocks[i];
          await client.query(
            'INSERT INTO story_blocks (id, story_id, type, sort_order, data) VALUES ($1, $2, $3, $4, $5)',
            [nanoid(), id, block.type, i, JSON.stringify(block)]
          );
        }
      }

      // Update impact stats
      if (input.impactStats !== undefined) {
        await client.query('DELETE FROM story_impact_stats WHERE story_id = $1', [id]);
        for (let i = 0; i < input.impactStats.length; i++) {
          const stat = input.impactStats[i];
          await client.query(
            'INSERT INTO story_impact_stats (id, story_id, number, label, sort_order) VALUES ($1, $2, $3, $4, $5)',
            [nanoid(), id, stat.number, stat.label, i]
          );
        }
      }

      await this.syncStoryVideos(client, id, userId, {
        title: input.title,
        locationId: input.locationId,
        status: input.status,
        contentBlocks: input.contentBlocks,
      });

      await client.query('COMMIT');
      return this.getStory(id);
    } catch (error) {
      await client.query('ROLLBACK');
      if ((error as { code?: string })?.code === '23503') {
        throw new ApiError(
          400,
          'Story references invalid related data (story type, location, image, or author). Please review the form and try again.'
        );
      }
      throw error;
    } finally {
      client.release();
    }
  }

  // Soft delete story
  async deleteStory(id: string): Promise<void> {
    const result = await pool.query(
      'UPDATE stories SET deleted_at = CURRENT_TIMESTAMP, status = $1 WHERE id = $2 AND deleted_at IS NULL',
      ['deleted', id]
    );

    if (!result.rowCount || result.rowCount === 0) {
      throw new ApiError(404, 'Story not found or already deleted');
    }

    await pruneOrphanSyncedVideos();
  }

  // Restore story from trash
  async restoreStory(id: string): Promise<Story> {
    const result = await pool.query(
      'UPDATE stories SET deleted_at = NULL, status = $1 WHERE id = $2 AND deleted_at IS NOT NULL RETURNING *',
      ['draft', id]
    );

    if (!result.rowCount || result.rowCount === 0) {
      throw new ApiError(404, 'Story not found in trash');
    }

    return this.getStory(id, true);
  }

  // Permanently delete story
  async permanentlyDeleteStory(id: string): Promise<void> {
    const result = await pool.query(
      'DELETE FROM stories WHERE id = $1 AND deleted_at IS NOT NULL',
      [id]
    );

    if (!result.rowCount || result.rowCount === 0) {
      throw new ApiError(404, 'Story not found in trash');
    }

    await pruneOrphanSyncedVideos();
  }

  // Duplicate story
  async duplicateStory(id: string, userId: string): Promise<Story> {
    const original = await this.getStory(id);
    
    const duplicateInput: CreateStoryInput = {
      title: `${original.title} (Copy)`,
      slug: `${original.slug}-copy-${nanoid(6)}`,
      excerpt: original.excerpt,
      storyTypeId: original.storyTypeId,
      locationId: original.locationId,
      authorName: original.authorName,
      authorRole: original.authorRole,
      authorId: original.authorId,
      readTimeMinutes: original.readTimeMinutes,
      heroImageId: original.heroImageId,
      cardImageId: original.cardImageId,
      isFeatured: false,
      status: 'draft',
      patientConsentConfirmed: original.patientConsentConfirmed,
      seoTitle: original.seoTitle,
      seoDescription: original.seoDescription,
      topicIds: original.topics?.map(t => t.id),
      contentBlocks: original.contentBlocks,
      impactStats: original.impactStats
    };

    return this.createStory(duplicateInput, userId);
  }

  // Get story types
  async getStoryTypes(): Promise<any[]> {
    const result = await pool.query(`
      SELECT id, name, slug, description, icon
      FROM story_types
      ORDER BY name ASC
    `);
    return result.rows;
  }

  async createStoryType(input: {
    name: string;
    slug?: string;
    description?: string;
    icon?: string;
  }): Promise<any> {
    const id = `type_${nanoid(10)}`;
    const slug = input.slug?.trim() || slugify(input.name);

    const existing = await pool.query(
      'SELECT id FROM story_types WHERE LOWER(name) = LOWER($1) OR slug = $2 LIMIT 1',
      [input.name.trim(), slug]
    );
    if (existing.rows.length > 0) {
      throw new ApiError(400, 'Story type with same name or slug already exists');
    }

    const result = await pool.query(
      `INSERT INTO story_types (id, name, slug, description, icon, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, name, slug, description, icon, created_at, updated_at`,
      [id, input.name.trim(), slug, input.description || null, input.icon || null]
    );
    return result.rows[0];
  }

  async updateStoryType(
    id: string,
    input: {
      name?: string;
      slug?: string;
      description?: string;
      icon?: string;
    }
  ): Promise<any> {
    const existing = await pool.query('SELECT id, name FROM story_types WHERE id = $1 LIMIT 1', [id]);
    if (existing.rows.length === 0) {
      throw new ApiError(404, 'Story type not found');
    }

    const nextName = input.name?.trim() || existing.rows[0].name;
    const nextSlug = input.slug?.trim() || slugify(nextName);

    const duplicate = await pool.query(
      'SELECT id FROM story_types WHERE (LOWER(name) = LOWER($1) OR slug = $2) AND id != $3 LIMIT 1',
      [nextName, nextSlug, id]
    );
    if (duplicate.rows.length > 0) {
      throw new ApiError(400, 'Another story type with same name or slug already exists');
    }

    const result = await pool.query(
      `UPDATE story_types
       SET name = $1, slug = $2, description = $3, icon = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING id, name, slug, description, icon, created_at, updated_at`,
      [nextName, nextSlug, input.description || null, input.icon || null, id]
    );
    return result.rows[0];
  }

  async deleteStoryType(id: string): Promise<void> {
    const existing = await pool.query('SELECT id FROM story_types WHERE id = $1 LIMIT 1', [id]);
    if (existing.rows.length === 0) {
      throw new ApiError(404, 'Story type not found');
    }

    const usage = await pool.query(
      `SELECT COUNT(*) as count
       FROM stories
       WHERE story_type_id = $1 AND deleted_at IS NULL`,
      [id]
    );

    if (Number(usage.rows[0]?.count || 0) > 0) {
      throw new ApiError(400, 'Cannot delete story type that is used by stories');
    }

    await pool.query('DELETE FROM story_types WHERE id = $1', [id]);
  }

  async backfillAllStoryVideos(): Promise<number> {
    const result = await pool.query(`
      SELECT id, title, location_id, status, created_by
      FROM stories
      WHERE deleted_at IS NULL
        AND EXISTS (
          SELECT 1 FROM story_blocks sb
          WHERE sb.story_id = stories.id AND sb.type = 'video'
        )
    `);

    let synced = 0;

    for (const story of result.rows) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await this.syncStoryVideos(client, story.id, story.created_by || 'system', {
          title: story.title,
          locationId: story.location_id,
          status: story.status,
        });
        await client.query('COMMIT');
        synced += 1;
      } catch {
        await client.query('ROLLBACK');
      } finally {
        client.release();
      }
    }

    return synced;
  }
}
