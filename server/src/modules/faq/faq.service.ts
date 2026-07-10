import { query, queryOne } from '../../config/database.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export async function listFaqItems(options?: { publishedOnly?: boolean }) {
  let sql = 'SELECT * FROM faq_items';
  const params: unknown[] = [];

  if (options?.publishedOnly) {
    sql += ' WHERE published = true';
  }

  sql += ' ORDER BY sort_order ASC, created_at ASC';

  return await query(sql, params);
}

export async function getFaqItemById(id: string) {
  const item = await queryOne('SELECT * FROM faq_items WHERE id = $1', [id]);

  if (!item) {
    throw new ApiError(404, 'FAQ item not found');
  }

  return item;
}

export async function createFaqItem(data: {
  question: string;
  answer: string;
  category?: string;
  sortOrder?: number;
  published?: boolean;
}) {
  const id = `faq-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const maxOrder = await queryOne<{ max: number | null }>(
    'SELECT MAX(sort_order) as max FROM faq_items'
  );
  const sortOrder = data.sortOrder ?? (maxOrder?.max != null ? maxOrder.max + 1 : 0);

  await query(
    `INSERT INTO faq_items (id, question, answer, category, sort_order, published)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      id,
      data.question,
      data.answer,
      data.category || null,
      sortOrder,
      data.published !== false,
    ]
  );

  return await getFaqItemById(id);
}

export async function updateFaqItem(
  id: string,
  data: {
    question?: string;
    answer?: string;
    category?: string;
    sortOrder?: number;
    published?: boolean;
  }
) {
  const item = await queryOne('SELECT id FROM faq_items WHERE id = $1', [id]);

  if (!item) {
    throw new ApiError(404, 'FAQ item not found');
  }

  const fields: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (data.question !== undefined) {
    fields.push(`question = $${paramIndex}`);
    params.push(data.question);
    paramIndex++;
  }

  if (data.answer !== undefined) {
    fields.push(`answer = $${paramIndex}`);
    params.push(data.answer);
    paramIndex++;
  }

  if (data.category !== undefined) {
    fields.push(`category = $${paramIndex}`);
    params.push(data.category || null);
    paramIndex++;
  }

  if (data.sortOrder !== undefined) {
    fields.push(`sort_order = $${paramIndex}`);
    params.push(data.sortOrder);
    paramIndex++;
  }

  if (data.published !== undefined) {
    fields.push(`published = $${paramIndex}`);
    params.push(data.published);
    paramIndex++;
  }

  if (fields.length === 0) {
    throw new ApiError(400, 'No updates provided');
  }

  fields.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  await query(
    `UPDATE faq_items SET ${fields.join(', ')} WHERE id = $${paramIndex}`,
    params
  );

  return await getFaqItemById(id);
}

export async function deleteFaqItem(id: string) {
  const result = await query('DELETE FROM faq_items WHERE id = $1 RETURNING id', [id]);

  if (result.length === 0) {
    throw new ApiError(404, 'FAQ item not found');
  }

  return { success: true };
}
