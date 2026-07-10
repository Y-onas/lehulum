import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';
import type { PoolClient } from 'pg';

export interface ResearchTeamMember {
  id: string;
  name: string;
  slug: string;
}

export function inferPublicationSource(url?: string | null): string | null {
  if (!url) return null;
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    const sourceMap: Record<string, string> = {
      'researchgate.net': 'ResearchGate',
      'pubmed.ncbi.nlm.nih.gov': 'PubMed',
      'ncbi.nlm.nih.gov': 'PubMed',
      'scholar.google.com': 'Google Scholar',
      'doi.org': 'DOI',
      'sciencedirect.com': 'ScienceDirect',
      'springer.com': 'Springer',
      'link.springer.com': 'Springer',
      'wiley.com': 'Wiley',
      'onlinelibrary.wiley.com': 'Wiley',
      'bmj.com': 'BMJ',
      'thelancet.com': 'The Lancet',
      'nature.com': 'Nature',
      'frontiersin.org': 'Frontiers',
      'plos.org': 'PLOS',
      'journals.plos.org': 'PLOS',
    };

    for (const [domain, label] of Object.entries(sourceMap)) {
      if (hostname === domain || hostname.endsWith(`.${domain}`)) {
        return label;
      }
    }

    const root = hostname.split('.').slice(-2).join('.');
    const label = root.split('.')[0];
    return label.charAt(0).toUpperCase() + label.slice(1);
  } catch {
    return null;
  }
}

export function assertResearchPublishable(data: {
  status?: string;
  publicationUrl?: string | null;
  teamMemberIds?: string[];
}) {
  if (!data.teamMemberIds?.length) {
    throw new ApiError(400, 'At least one team member must be selected');
  }

  if (data.status !== 'published') return;

  if (!data.publicationUrl?.trim()) {
    throw new ApiError(400, 'Publication link is required to publish research');
  }
}

export async function getTeamMembersForResearchPost(postId: string): Promise<ResearchTeamMember[]> {
  return await query<ResearchTeamMember>(
    `SELECT tm.id, tm.name, tm.slug
     FROM research_post_team_members rptm
     JOIN team_members tm ON tm.id = rptm.team_member_id
     WHERE rptm.research_post_id = $1
     ORDER BY tm.name ASC`,
    [postId]
  );
}

export async function attachTeamMembersToResearchPosts<T extends { id: string }>(
  posts: T[]
): Promise<Array<T & { teamMembers: ResearchTeamMember[]; teamMemberIds: string[] }>> {
  if (posts.length === 0) return [];

  const postIds = posts.map((post) => post.id);
  const rows = await query<{
    research_post_id: string;
    id: string;
    name: string;
    slug: string;
  }>(
    `SELECT rptm.research_post_id, tm.id, tm.name, tm.slug
     FROM research_post_team_members rptm
     JOIN team_members tm ON tm.id = rptm.team_member_id
     WHERE rptm.research_post_id = ANY($1::varchar[])
     ORDER BY tm.name ASC`,
    [postIds]
  );

  const byPost = new Map<string, ResearchTeamMember[]>();
  for (const row of rows) {
    const list = byPost.get(row.research_post_id) || [];
    list.push({ id: row.id, name: row.name, slug: row.slug });
    byPost.set(row.research_post_id, list);
  }

  return posts.map((post) => {
    const teamMembers = byPost.get(post.id) || [];
    return {
      ...post,
      teamMembers,
      teamMemberIds: teamMembers.map((member) => member.id),
    };
  });
}

export async function syncResearchTeamMembers(
  postId: string,
  teamMemberIds: string[] | undefined,
  client?: PoolClient
) {
  if (teamMemberIds === undefined) return;

  const run = async (text: string, params: unknown[]) => {
    if (client) {
      await client.query(text, params);
      return;
    }
    await query(text, params);
  };

  await run('DELETE FROM research_post_team_members WHERE research_post_id = $1', [postId]);

  const uniqueIds = [...new Set(teamMemberIds.filter(Boolean))];
  for (const teamMemberId of uniqueIds) {
    await run(
      `INSERT INTO research_post_team_members (research_post_id, team_member_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [postId, teamMemberId]
    );
  }
}

export async function resolveTeamMemberId(teamMemberIdOrSlug: string): Promise<string | null> {
  const row = await queryOne<{ id: string }>(
    `SELECT id FROM team_members
     WHERE (id = $1 OR slug = $1) AND published = true
     LIMIT 1`,
    [teamMemberIdOrSlug]
  );
  return row?.id || null;
}

export async function listResearchByTeamMember(
  teamMemberIdOrSlug: string,
  options?: { limit?: number; offset?: number; publishedOnly?: boolean }
) {
  const teamMemberId = await resolveTeamMemberId(teamMemberIdOrSlug);
  if (!teamMemberId) {
    throw new ApiError(404, 'Team member not found');
  }

  const member = await queryOne<{ id: string; name: string; slug: string }>(
    'SELECT id, name, slug FROM team_members WHERE id = $1',
    [teamMemberId]
  );

  const conditions = ['p.deleted_at IS NULL', 'rptm.team_member_id = $1'];
  const values: unknown[] = [teamMemberId];

  if (options?.publishedOnly !== false) {
    conditions.push(`p.status = 'published'`);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const countResult = await query<{ total: string }>(
    `SELECT COUNT(*)::text AS total
     FROM research_posts p
     JOIN research_post_team_members rptm ON rptm.research_post_id = p.id
     ${whereClause}`,
    values
  );
  const total = Number.parseInt(countResult[0]?.total || '0', 10);

  const limit = options?.limit ?? 20;
  const offset = options?.offset ?? 0;

  const rows = await query(
    `SELECT p.*
     FROM research_posts p
     JOIN research_post_team_members rptm ON rptm.research_post_id = p.id
     ${whereClause}
     ORDER BY p.published_date DESC NULLS LAST, p.created_at DESC
     LIMIT $2 OFFSET $3`,
    [teamMemberId, limit, offset]
  );

  const mapped = rows.map((row: any) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    publicationUrl: row.publication_url,
    publicationSource: row.publication_source,
    previewImageUrl: row.preview_image_url,
    previewDescription: row.preview_description,
    publishedDate: row.published_date,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const items = await attachTeamMembersToResearchPosts(mapped);

  return {
    teamMember: member,
    items,
    total,
    page: Math.floor(offset / limit) + 1,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}
