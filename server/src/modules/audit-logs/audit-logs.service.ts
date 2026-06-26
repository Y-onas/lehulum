import { query } from '../../config/database.js';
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

    logger.info(`Audit: ${data.actorEmail} ${data.action} ${data.entityType}${data.entityId ? ` ${data.entityId}` : ''}`);
  } catch (error) {
    logger.error('Failed to log audit action:', error);
    // Don't throw - audit logging should not break the main flow
  }
}

export async function getAuditLogs(limit = 100, offset = 0) {
  return await query(
    `SELECT id, actor_email, action, entity_type, entity_id, created_at
     FROM audit_logs
     ORDER BY created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
}
