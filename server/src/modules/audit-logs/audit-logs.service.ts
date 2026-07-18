import { query, queryOne } from '../../config/database.js';
import { logger } from '../../config/logger.js';

interface AuditLogData {
  actorId: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  beforeData?: any;
  afterData?: any;
  ipAddress?: string;
  userAgent?: string;
}

export interface AuditLogFilters {
  limit?: number;
  offset?: number;
  action?: string;
  search?: string;
}

function buildAuditLogWhere(filters: AuditLogFilters) {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (filters.action && filters.action !== 'all') {
    conditions.push(`action = $${paramIndex++}`);
    params.push(filters.action);
  }

  if (filters.search?.trim()) {
    const term = `%${filters.search.trim()}%`;
    conditions.push(`(
      actor_email ILIKE $${paramIndex} OR
      entity_type ILIKE $${paramIndex} OR
      COALESCE(entity_id, '') ILIKE $${paramIndex} OR
      action ILIKE $${paramIndex}
    )`);
    params.push(term);
    paramIndex++;
  }

  return {
    where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
    nextIndex: paramIndex,
  };
}

export async function logAuditAction(data: AuditLogData) {
  try {
    const id = `al-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    await query(
      `INSERT INTO audit_logs
       (id, actor_id, actor_email, action, entity_type, entity_id, before_data, after_data, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        id,
        data.actorId,
        data.actorEmail,
        data.action,
        data.entityType,
        data.entityId || null,
        data.beforeData ? JSON.stringify(data.beforeData) : null,
        data.afterData ? JSON.stringify(data.afterData) : null,
        data.ipAddress || null,
        data.userAgent || null,
      ]
    );

    logger.info(
      `Audit: ${data.actorEmail} ${data.action} ${data.entityType}${data.entityId ? ` ${data.entityId}` : ''}`
    );
  } catch (error) {
    logger.error('Failed to log audit action:', error);
  }
}

export async function getAuditLogs(filters: AuditLogFilters = {}) {
  const limit = filters.limit ?? 100;
  const offset = filters.offset ?? 0;
  const { where, params, nextIndex } = buildAuditLogWhere(filters);

  const logs = await query(
    `SELECT id, actor_email, action, entity_type, entity_id, ip_address, before_data, after_data, created_at
     FROM audit_logs
     ${where}
     ORDER BY created_at DESC
     LIMIT $${nextIndex} OFFSET $${nextIndex + 1}`,
    [...params, limit, offset]
  );

  const countRow = await queryOne<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM audit_logs ${where}`,
    params
  );

  return {
    logs,
    total: Number.parseInt(countRow?.count || '0', 10),
  };
}
