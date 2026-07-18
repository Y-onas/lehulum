import { query, queryOne, transaction } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import { slugify, generateUniqueSlug } from '../../shared/utils/slugify.js';
import {
  isPublishedSectionPostStatus,
  pruneOrphanSyncedVideos,
  syncContentBlockVideos,
} from '../videos/video-sync.service.js';
import {
  attachTeamMembersToResearchPosts,
  getTeamMembersForResearchPost,
  inferPublicationSource,
  syncResearchTeamMembers,
} from './research-team.service.js';
import { resolveResearchLinkPreview, normalizePreviewUrl, isCachedPreviewImage } from '../link-preview/link-preview.service.js';

function normalizeManualPreviewUrl(url?: string | null): string | null {
  const trimmed = url?.trim();
  return trimmed || null;
}

async function buildResearchPreviewData(
  data: {
    previewImageUrl?: string | null;
    publicationUrl?: string | null;
    publicationSource?: string | null;
  },
  existing?: {
    publication_url?: string | null;
    preview_image_url?: string | null;
    preview_description?: string | null;
    publication_source?: string | null;
  }
): Promise<{
  publicationUrl: string | null;
  previewImageUrl: string | null;
  previewDescription: string | null;
  publicationSource: string | null;
}> {
  const manualPreview = normalizeManualPreviewUrl(data.previewImageUrl);
  const normalizedPublicationUrl = data.publicationUrl !== undefined
    ? data.publicationUrl?.trim()
      ? normalizePreviewUrl(data.publicationUrl)
      : null
    : existing?.publication_url
      ? normalizePreviewUrl(existing.publication_url)
      : null;

  const previousPublicationUrl = existing?.publication_url
    ? normalizePreviewUrl(existing.publication_url)
    : null;
  const publicationUrlChanged = normalizedPublicationUrl !== previousPublicationUrl;

  const resolvePublicationSource = (fetchedSource?: string | null): string | null => {
    if (data.publicationSource) {
      return data.publicationSource;
    }
    if (fetchedSource) {
      return fetchedSource;
    }
    if (!publicationUrlChanged && existing?.publication_source) {
      return existing.publication_source;
    }
    return inferPublicationSource(normalizedPublicationUrl) || null;
  };

  if (manualPreview) {
    return {
      publicationUrl: normalizedPublicationUrl,
      previewImageUrl: manualPreview,
      previewDescription: existing?.preview_description ?? null,
      publicationSource: resolvePublicationSource(),
    };
  }

  if (!normalizedPublicationUrl) {
    return {
      publicationUrl: null,
      previewImageUrl: null,
      previewDescription: null,
      publicationSource: resolvePublicationSource(),
    };
  }

  const existingPreviewImageUrl = existing?.preview_image_url ?? null;
  const shouldFetchPreview = publicationUrlChanged || !isCachedPreviewImage(existingPreviewImageUrl);

  if (!shouldFetchPreview && existingPreviewImageUrl) {
    return {
      publicationUrl: normalizedPublicationUrl,
      previewImageUrl: existingPreviewImageUrl,
      previewDescription: existing?.preview_description ?? null,
      publicationSource: resolvePublicationSource(),
    };
  }

  const fetched = await resolveResearchLinkPreview(normalizedPublicationUrl);

  return {
    publicationUrl: normalizedPublicationUrl,
    previewImageUrl: fetched.previewImageUrl,
    previewDescription: fetched.previewDescription,
    publicationSource: resolvePublicationSource(fetched.publicationSource),
  };
}

export type SectionPostTable = 'tele_health_posts' | 'research_posts';

const TABLE_META: Record<
  SectionPostTable,
  { idPrefix: string; entityType: string }
> = {
  tele_health_posts: {
    idPrefix: 'th',
    entityType: 'tele_health',
  },
  research_posts: {
    idPrefix: 'rs',
    entityType: 'research',
  },
};

function mapRow(table: SectionPostTable, row: any) {
  const base = {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    summary: row.summary,
    heroImageId: row.hero_image_id,
    cardImageId: row.card_image_id,
    heroImageUrl: row.hero_image_url,
    cardImageUrl: row.card_image_url,
    authorName: row.author_name,
    authorRole: row.author_role,
    locationId: row.location_id,
    locationName: row.location_name,
    publishedDate: row.published_date,
    readTimeMinutes: row.read_time_minutes,
    status: row.status,
    isFeatured: row.is_featured,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    contentBlocks: row.content_blocks || [],
    createdBy: row.created_by,
    updatedBy: row.updated_by,
    deletedAt: row.deleted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  if (table === 'tele_health_posts') {
    return {
      ...base,
      accessInfo: row.access_info,
      contactEmail: row.contact_email,
    };
  }

  return {
    ...base,
    methodology: row.methodology,
    findingsSummary: row.findings_summary,
    publicationUrl: row.publication_url,
    publicationSource: row.publication_source,
    previewImageUrl: row.preview_image_url,
    previewDescription: row.preview_description,
  };
}

function buildSelectSql(table: SectionPostTable) {
  return `
    SELECT p.*,
           l.name as location_name,
           mh.secure_url as hero_image_url,
           mc.secure_url as card_image_url
    FROM ${table} p
    LEFT JOIN locations l ON l.id = p.location_id
    LEFT JOIN media_assets mh ON mh.id = p.hero_image_id
    LEFT JOIN media_assets mc ON mc.id = p.card_image_id
  `;
}

export function createSectionPostsService(table: SectionPostTable) {
  const meta = TABLE_META[table];

  async function listPosts(filters: {
    status?: string;
    search?: string;
    isFeatured?: boolean;
    limit?: number;
    offset?: number;
    includeDeleted?: boolean;
  }) {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (!filters.includeDeleted) {
      conditions.push('p.deleted_at IS NULL');
    }

    if (filters.status && filters.status !== 'all') {
      conditions.push(`p.status = $${paramIndex++}`);
      values.push(filters.status);
    }

    if (filters.isFeatured !== undefined) {
      conditions.push(`p.is_featured = $${paramIndex++}`);
      values.push(filters.isFeatured);
    }

    if (filters.search) {
      conditions.push(`(
        p.title ILIKE $${paramIndex} OR
        p.excerpt ILIKE $${paramIndex} OR
        p.summary ILIKE $${paramIndex}
      )`);
      values.push(`%${filters.search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query<{ total: string }>(
      `SELECT COUNT(*)::text as total FROM ${table} p ${whereClause}`,
      values
    );
    const total = parseInt(countResult[0]?.total || '0', 10);

    const limit = filters.limit ?? 20;
    const offset = filters.offset ?? 0;

    const rows = await query(
      `${buildSelectSql(table)}
       ${whereClause}
       ORDER BY p.published_date DESC NULLS LAST, p.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, limit, offset]
    );

    const mappedItems = rows.map((row) => mapRow(table, row));
    const items =
      table === 'research_posts'
        ? await attachTeamMembersToResearchPosts(mappedItems)
        : mappedItems;

    return {
      items,
      total,
      page: Math.floor(offset / limit) + 1,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async function getPostByIdOrSlug(idOrSlug: string, includeDeleted = false) {
    const row = await queryOne(
      `${buildSelectSql(table)}
       WHERE (p.id = $1 OR p.slug = $1)
       ${includeDeleted ? '' : 'AND p.deleted_at IS NULL'}
       LIMIT 1`,
      [idOrSlug]
    );

    if (!row) {
      throw new ApiError(404, 'Post not found');
    }

    const mapped = mapRow(table, row);
    if (table === 'research_posts') {
      const teamMembers = await getTeamMembersForResearchPost(mapped.id);
      return {
        ...mapped,
        teamMembers,
        teamMemberIds: teamMembers.map((member) => member.id),
      };
    }

    return mapped;
  }

  async function syncPostVideos(postId: string, userId: string, client?: import('pg').PoolClient) {
    const sql = `SELECT title, location_id, status, content_blocks FROM ${table} WHERE id = $1`;
    const row = client
      ? (await client.query(sql, [postId])).rows[0]
      : await queryOne<{
          title: string;
          location_id: string | null;
          status: string;
          content_blocks: any;
        }>(sql, [postId]);

    if (!row) return;

    const blocks = Array.isArray(row.content_blocks) ? row.content_blocks : [];

    await syncContentBlockVideos(blocks, {
      title: row.title,
      locationId: row.location_id,
      published: isPublishedSectionPostStatus(row.status),
      createdBy: userId,
      client,
    });
  }

  async function createPost(data: any, userId: string) {
    const id = `${meta.idPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const baseSlug = slugify(data.title);
    const existingSlugs = await query<{ slug: string }>(
      `SELECT slug FROM ${table} WHERE slug LIKE $1`,
      [`${baseSlug}%`]
    );
    const slug = data.slug || generateUniqueSlug(baseSlug, existingSlugs.map((s) => s.slug));

    const previewData =
      table === 'research_posts'
        ? await buildResearchPreviewData({
            previewImageUrl: data.previewImageUrl,
            publicationUrl: data.publicationUrl,
            publicationSource: data.publicationSource,
          })
        : null;

    await transaction(async (client) => {
      if (table === 'tele_health_posts') {
        await client.query(
          `INSERT INTO ${table}
            (id, title, slug, excerpt, summary, access_info, contact_email,
             hero_image_id, card_image_id, author_name, author_role, location_id,
             published_date, read_time_minutes, status, is_featured, seo_title, seo_description,
             content_blocks, created_by, updated_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$20)`,
          [
            id,
            data.title,
            slug,
            data.excerpt || null,
            data.summary || null,
            data.accessInfo || null,
            data.contactEmail || null,
            data.heroImageId || null,
            data.cardImageId || null,
            data.authorName || null,
            data.authorRole || null,
            data.locationId || null,
            data.publishedDate || null,
            data.readTimeMinutes || null,
            data.status || 'draft',
            data.isFeatured || false,
            data.seoTitle || null,
            data.seoDescription || null,
            JSON.stringify(data.contentBlocks || []),
            userId,
          ]
        );
      } else {
        await client.query(
          `INSERT INTO ${table}
            (id, title, slug, excerpt, summary, methodology, findings_summary, publication_url, publication_source,
             preview_image_url, preview_description,
             hero_image_id, card_image_id, author_name, author_role, location_id,
             published_date, read_time_minutes, status, is_featured, seo_title, seo_description,
             content_blocks, created_by, updated_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$24)`,
          [
            id,
            data.title,
            slug,
            data.excerpt || null,
            data.summary || null,
            data.methodology || null,
            data.findingsSummary || null,
            previewData!.publicationUrl,
            previewData!.publicationSource,
            previewData!.previewImageUrl,
            previewData!.previewDescription,
            data.heroImageId || null,
            data.cardImageId || null,
            data.authorName || null,
            data.authorRole || null,
            data.locationId || null,
            data.publishedDate || null,
            data.readTimeMinutes || null,
            data.status || 'draft',
            data.isFeatured || false,
            data.seoTitle || null,
            data.seoDescription || null,
            JSON.stringify(data.contentBlocks || []),
            userId,
          ]
        );

        await syncResearchTeamMembers(id, data.teamMemberIds, client);
      }

      await syncPostVideos(id, userId, client);
    });

    return getPostByIdOrSlug(id);
  }

  async function updatePost(id: string, data: any, userId: string) {
    const existing = await queryOne(
      table === 'research_posts'
        ? `SELECT id, publication_url, preview_image_url, preview_description, publication_source
           FROM ${table} WHERE id = $1 AND deleted_at IS NULL`
        : `SELECT id FROM ${table} WHERE id = $1 AND deleted_at IS NULL`,
      [id]
    );
    if (!existing) {
      throw new ApiError(404, 'Post not found');
    }

    const previewFieldsTouched =
      table === 'research_posts' &&
      (data.publicationUrl !== undefined || data.previewImageUrl !== undefined);

    let previewData: Awaited<ReturnType<typeof buildResearchPreviewData>> | null = null;
    if (previewFieldsTouched) {
      previewData = await buildResearchPreviewData(
        {
          previewImageUrl: data.previewImageUrl,
          publicationUrl:
            data.publicationUrl !== undefined
              ? data.publicationUrl
              : existing.publication_url,
          publicationSource: data.publicationSource,
        },
        existing
      );
    }

    const commonFields: Record<string, string> = {
      title: 'title',
      slug: 'slug',
      excerpt: 'excerpt',
      summary: 'summary',
      heroImageId: 'hero_image_id',
      cardImageId: 'card_image_id',
      authorName: 'author_name',
      authorRole: 'author_role',
      locationId: 'location_id',
      publishedDate: 'published_date',
      readTimeMinutes: 'read_time_minutes',
      status: 'status',
      isFeatured: 'is_featured',
      seoTitle: 'seo_title',
      seoDescription: 'seo_description',
    };

    const teleHealthFields: Record<string, string> = {
      accessInfo: 'access_info',
      contactEmail: 'contact_email',
    };

    const researchFields: Record<string, string> = {
      methodology: 'methodology',
      findingsSummary: 'findings_summary',
      ...(previewFieldsTouched ? {} : { publicationSource: 'publication_source' }),
    };

    const fieldMap = {
      ...commonFields,
      ...(table === 'tele_health_posts' ? teleHealthFields : researchFields),
    };

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    for (const [camel, snake] of Object.entries(fieldMap)) {
      if (data[camel] !== undefined) {
        updates.push(`${snake} = $${paramIndex++}`);
        values.push(data[camel]);
      }
    }

    if (data.contentBlocks !== undefined) {
      updates.push(`content_blocks = $${paramIndex++}`);
      values.push(JSON.stringify(data.contentBlocks));
    }

    const hasResearchTeamUpdate = table === 'research_posts' && data.teamMemberIds !== undefined;
    const hasPublicationSourceOnlyUpdate =
      table === 'research_posts' &&
      !previewFieldsTouched &&
      data.publicationSource !== undefined;
    const hasPreviewOnlyUpdate =
      table === 'research_posts' && previewData !== null && updates.length === 0;

    if (previewData && !hasPreviewOnlyUpdate) {
      updates.push(`publication_url = $${paramIndex++}`);
      values.push(previewData.publicationUrl);
      updates.push(`preview_image_url = $${paramIndex++}`);
      values.push(previewData.previewImageUrl);
      updates.push(`preview_description = $${paramIndex++}`);
      values.push(previewData.previewDescription);
      updates.push(`publication_source = $${paramIndex++}`);
      values.push(previewData.publicationSource);
    }

    if (
      updates.length === 0 &&
      !hasResearchTeamUpdate &&
      !hasPublicationSourceOnlyUpdate &&
      !hasPreviewOnlyUpdate
    ) {
      return getPostByIdOrSlug(id);
    }

    await transaction(async (client) => {
      if (updates.length > 0) {
        updates.push(`updated_by = $${paramIndex++}`);
        values.push(userId);
        updates.push(`updated_at = CURRENT_TIMESTAMP`);
        const whereId = paramIndex++;
        values.push(id);

        await client.query(
          `UPDATE ${table} SET ${updates.join(', ')} WHERE id = $${whereId}`,
          values
        );
      } else if (hasPreviewOnlyUpdate && previewData) {
        await client.query(
          `UPDATE research_posts
           SET publication_url = $1,
               preview_image_url = $2,
               preview_description = $3,
               publication_source = $4,
               updated_by = $5,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $6`,
          [
            previewData.publicationUrl,
            previewData.previewImageUrl,
            previewData.previewDescription,
            previewData.publicationSource,
            userId,
            id,
          ]
        );
      } else if (hasPublicationSourceOnlyUpdate) {
        await client.query(
          `UPDATE research_posts
           SET publication_source = $1, updated_by = $2, updated_at = CURRENT_TIMESTAMP
           WHERE id = $3`,
          [data.publicationSource || null, userId, id]
        );
      }

      if (table === 'research_posts') {
        await syncResearchTeamMembers(id, data.teamMemberIds, client);
      }

      await syncPostVideos(id, userId, client);
    });

    return getPostByIdOrSlug(id);
  }

  async function deletePost(id: string) {
    const result = await query(
      `UPDATE ${table} SET deleted_at = CURRENT_TIMESTAMP, status = 'archived' WHERE id = $1 AND deleted_at IS NULL RETURNING id`,
      [id]
    );
    if (result.length === 0) {
      throw new ApiError(404, 'Post not found');
    }

    await pruneOrphanSyncedVideos();

    return { success: true };
  }

  return {
    listPosts,
    getPostByIdOrSlug,
    createPost,
    updatePost,
    deletePost,
    entityType: meta.entityType,
  };
}

export const teleHealthService = createSectionPostsService('tele_health_posts');
export const researchService = createSectionPostsService('research_posts');

export { listResearchByTeamMember } from './research-team.service.js';
