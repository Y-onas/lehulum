import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function addBlock(articleId: string, blockData: any) {
  // Verify article exists
  const article = await queryOne('SELECT id FROM articles WHERE id = $1', [articleId]);
  if (!article) {
    throw new ApiError(404, 'Article not found');
  }

  // Get max sort order
  const maxOrder = await queryOne<{ max: number }>(
    'SELECT COALESCE(MAX(sort_order), -1) as max FROM article_blocks WHERE article_id = $1',
    [articleId]
  );

  const sortOrder = blockData.sortOrder !== undefined 
    ? blockData.sortOrder 
    : (maxOrder?.max ?? -1) + 1;

  const id = `b-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  await query(
    `INSERT INTO article_blocks (id, article_id, type, sort_order, data)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, articleId, blockData.type, sortOrder, JSON.stringify(blockData.data)]
  );

  return await queryOne('SELECT * FROM article_blocks WHERE id = $1', [id]);
}

export async function updateBlock(articleId: string, blockId: string, updates: any) {
  const block = await queryOne(
    'SELECT id FROM article_blocks WHERE id = $1 AND article_id = $2',
    [blockId, articleId]
  );

  if (!block) {
    throw new ApiError(404, 'Block not found');
  }

  const fields: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  if (updates.type !== undefined) {
    fields.push(`type = $${paramIndex}`);
    params.push(updates.type);
    paramIndex++;
  }

  if (updates.data !== undefined) {
    fields.push(`data = $${paramIndex}`);
    params.push(JSON.stringify(updates.data));
    paramIndex++;
  }

  if (updates.sortOrder !== undefined) {
    fields.push(`sort_order = $${paramIndex}`);
    params.push(updates.sortOrder);
    paramIndex++;
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(blockId);

  await query(
    `UPDATE article_blocks SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await queryOne('SELECT * FROM article_blocks WHERE id = $1', [blockId]);
}

export async function deleteBlock(articleId: string, blockId: string) {
  const result = await query(
    'DELETE FROM article_blocks WHERE id = $1 AND article_id = $2 RETURNING id',
    [blockId, articleId]
  );

  if (result.length === 0) {
    throw new ApiError(404, 'Block not found');
  }

  return { success: true };
}

export async function reorderBlocks(articleId: string, blockIds: string[]) {
  // Verify article exists
  const article = await queryOne('SELECT id FROM articles WHERE id = $1', [articleId]);
  if (!article) {
    throw new ApiError(404, 'Article not found');
  }

  // Update each block's sort order
  for (let i = 0; i < blockIds.length; i++) {
    await query(
      `UPDATE article_blocks 
       SET sort_order = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND article_id = $3`,
      [i, blockIds[i], articleId]
    );
  }

  return await query(
    'SELECT * FROM article_blocks WHERE article_id = $1 ORDER BY sort_order ASC',
    [articleId]
  );
}

export async function duplicateBlock(articleId: string, blockId: string) {
  const original = await queryOne<any>(
    'SELECT * FROM article_blocks WHERE id = $1 AND article_id = $2',
    [blockId, articleId]
  );

  if (!original) {
    throw new ApiError(404, 'Block not found');
  }

  const newId = `b-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  await query(
    `INSERT INTO article_blocks (id, article_id, type, sort_order, data)
     VALUES ($1, $2, $3, $4, $5)`,
    [newId, articleId, original.type, original.sort_order + 1, original.data]
  );

  // Shift subsequent blocks
  await query(
    `UPDATE article_blocks 
     SET sort_order = sort_order + 1
     WHERE article_id = $1 AND sort_order > $2 AND id != $3`,
    [articleId, original.sort_order, newId]
  );

  return await queryOne('SELECT * FROM article_blocks WHERE id = $1', [newId]);
}
