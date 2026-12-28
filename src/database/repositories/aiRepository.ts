import { getDatabase } from '../index';

export interface AIExplanationRecord {
  id: string;
  snippetId: string;
  action: string;
  response: string;
  createdAt: string;
}

interface AIExplanationRow {
  id: string;
  snippet_id: string;
  action: string;
  response: string;
  created_at: string;
}

export interface SaveAIExplanationInput {
  snippetId: string;
  action: string;
  response: string;
}

function createExplanationId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `ai_${Date.now().toString(36)}_${randomPart}`;
}

function mapRow(row: AIExplanationRow): AIExplanationRecord {
  return {
    id: row.id,
    snippetId: row.snippet_id,
    action: row.action,
    response: row.response,
    createdAt: row.created_at,
  };
}

export async function saveAIExplanation(
  input: SaveAIExplanationInput
): Promise<AIExplanationRecord> {
  const db = await getDatabase();
  const id = createExplanationId();
  const createdAt = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO ai_explanations (id, snippet_id, action, response, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [id, input.snippetId, input.action, input.response, createdAt]
  );

  return {
    id,
    snippetId: input.snippetId,
    action: input.action,
    response: input.response,
    createdAt,
  };
}

export async function getAIExplanationsForSnippet(
  snippetId: string
): Promise<AIExplanationRecord[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<AIExplanationRow>(
    `SELECT id, snippet_id, action, response, created_at
     FROM ai_explanations
     WHERE snippet_id = ?
     ORDER BY created_at DESC`,
    [snippetId]
  );
  return rows.map(mapRow);
}

export async function deleteAIExplanation(id: string): Promise<boolean> {
  const db = await getDatabase();
  const result = await db.runAsync('DELETE FROM ai_explanations WHERE id = ?', [id]);
  return result.changes > 0;
}

export async function deleteAIExplanationsForSnippet(
  snippetId: string
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM ai_explanations WHERE snippet_id = ?', [snippetId]);
}

export async function getAIHistoryCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ total: number | null }>(
    'SELECT COUNT(*) AS total FROM ai_explanations'
  );
  return row?.total ?? 0;
}

export async function clearAllAIHistory(): Promise<number> {
  const db = await getDatabase();
  const result = await db.runAsync('DELETE FROM ai_explanations');
  return result.changes;
}
