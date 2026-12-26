import type { CodeLanguage, Snippet, SnippetDraft } from '@/types';

import { getDatabase } from '../index';
import {
  deleteOrphanTags,
  getTagsBySnippetIds,
  getTagsForSnippet,
  replaceSnippetTags,
  type SQLExecutor,
} from './tagRepository';

interface SnippetRow {
  id: string;
  title: string;
  code: string;
  language: CodeLanguage;
  description: string | null;
  is_favorite: number;
  created_at: string;
  updated_at: string;
}

export interface SnippetStats {
  totalSnippets: number;
  favoriteSnippets: number;
}

export interface SnippetQueryOptions {
  language?: CodeLanguage | null;
  favoritesOnly?: boolean;
  limit?: number;
}

function createSnippetId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `snip_${Date.now().toString(36)}_${randomPart}`;
}

function mapRowToSnippet(row: SnippetRow, tags: string[]): Snippet {
  return {
    id: row.id,
    title: row.title,
    code: row.code,
    language: row.language,
    description: row.description ?? undefined,
    tags,
    isFavorite: row.is_favorite === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function attachTagsToRows(
  rows: SnippetRow[],
  executor: SQLExecutor
): Promise<Snippet[]> {
  if (rows.length === 0) {
    return [];
  }
  const tagMap = await getTagsBySnippetIds(
    rows.map((row) => row.id),
    executor
  );
  return rows.map((row) => mapRowToSnippet(row, tagMap.get(row.id) ?? []));
}

export async function createSnippet(draft: SnippetDraft): Promise<Snippet> {
  const db = await getDatabase();
  const id = createSnippetId();
  const now = new Date().toISOString();
  const title = draft.title.trim();
  const description = draft.description?.trim() || null;

  let savedTags: string[] = [];

  await db.withExclusiveTransactionAsync(async (txn) => {
    await txn.runAsync(
      `INSERT INTO snippets (id, title, code, language, description, is_favorite, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
      [id, title, draft.code, draft.language, description, now, now]
    );
    savedTags = await replaceSnippetTags(id, draft.tags, txn);
  });

  return {
    id,
    title,
    code: draft.code,
    language: draft.language,
    description: description ?? undefined,
    tags: savedTags,
    isFavorite: false,
    createdAt: now,
    updatedAt: now,
  };
}

export async function getSnippetById(id: string): Promise<Snippet | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<SnippetRow>(
    `SELECT id, title, code, language, description, is_favorite, created_at, updated_at
     FROM snippets
     WHERE id = ?`,
    [id]
  );

  if (!row) {
    return null;
  }

  const tags = await getTagsForSnippet(row.id, db);
  return mapRowToSnippet(row, tags);
}

export async function getAllSnippets(
  options: SnippetQueryOptions = {}
): Promise<Snippet[]> {
  const db = await getDatabase();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options.language) {
    conditions.push('language = ?');
    params.push(options.language);
  }

  if (options.favoritesOnly) {
    conditions.push('is_favorite = 1');
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitClause = options.limit ? `LIMIT ${Math.max(1, Math.floor(options.limit))}` : '';

  const rows = await db.getAllAsync<SnippetRow>(
    `SELECT id, title, code, language, description, is_favorite, created_at, updated_at
     FROM snippets
     ${whereClause}
     ORDER BY updated_at DESC
     ${limitClause}`,
    params
  );

  return attachTagsToRows(rows, db);
}

export async function updateSnippet(id: string, draft: SnippetDraft): Promise<Snippet> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const title = draft.title.trim();
  const description = draft.description?.trim() || null;

  let updatedRow: SnippetRow | null = null;
  let savedTags: string[] = [];

  await db.withExclusiveTransactionAsync(async (txn) => {
    const result = await txn.runAsync(
      `UPDATE snippets
       SET title = ?, code = ?, language = ?, description = ?, updated_at = ?
       WHERE id = ?`,
      [title, draft.code, draft.language, description, now, id]
    );

    if (result.changes === 0) {
      throw new Error(`Snippet "${id}" not found.`);
    }

    savedTags = await replaceSnippetTags(id, draft.tags, txn);

    updatedRow = await txn.getFirstAsync<SnippetRow>(
      `SELECT id, title, code, language, description, is_favorite, created_at, updated_at
       FROM snippets
       WHERE id = ?`,
      [id]
    );
  });

  if (!updatedRow) {
    throw new Error(`Failed to reload updated snippet "${id}".`);
  }

  return mapRowToSnippet(updatedRow, savedTags);
}

export async function deleteSnippet(id: string): Promise<boolean> {
  const db = await getDatabase();
  let deleted = false;

  await db.withExclusiveTransactionAsync(async (txn) => {
    const result = await txn.runAsync('DELETE FROM snippets WHERE id = ?', [id]);
    deleted = result.changes > 0;
    if (deleted) {
      await deleteOrphanTags(txn);
    }
  });

  return deleted;
}

export async function searchSnippets(
  query: string,
  options: SnippetQueryOptions = {}
): Promise<Snippet[]> {
  const trimmed = query.trim();
  if (trimmed.length === 0) {
    return getAllSnippets(options);
  }

  const db = await getDatabase();
  const likePattern = `%${trimmed}%`;
  const conditions: string[] = [
    `(
      s.title LIKE ? COLLATE NOCASE
      OR s.code LIKE ? COLLATE NOCASE
      OR s.language LIKE ? COLLATE NOCASE
      OR EXISTS (
        SELECT 1
        FROM snippet_tags st
        INNER JOIN tags t ON t.id = st.tag_id
        WHERE st.snippet_id = s.id AND t.name LIKE ? COLLATE NOCASE
      )
    )`,
  ];
  const params: (string | number)[] = [
    likePattern,
    likePattern,
    likePattern,
    likePattern,
  ];

  if (options.language) {
    conditions.push('s.language = ?');
    params.push(options.language);
  }

  if (options.favoritesOnly) {
    conditions.push('s.is_favorite = 1');
  }

  const limitClause = options.limit ? `LIMIT ${Math.max(1, Math.floor(options.limit))}` : '';

  const rows = await db.getAllAsync<SnippetRow>(
    `SELECT s.id, s.title, s.code, s.language, s.description, s.is_favorite, s.created_at, s.updated_at
     FROM snippets s
     WHERE ${conditions.join(' AND ')}
     ORDER BY s.updated_at DESC
     ${limitClause}`,
    params
  );

  return attachTagsToRows(rows, db);
}

export async function getFavoriteSnippets(): Promise<Snippet[]> {
  return getAllSnippets({ favoritesOnly: true });
}

export async function toggleFavorite(id: string): Promise<Snippet | null> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.runAsync(
    `UPDATE snippets
     SET is_favorite = CASE WHEN is_favorite = 1 THEN 0 ELSE 1 END,
         updated_at = ?
     WHERE id = ?`,
    [now, id]
  );

  return getSnippetById(id);
}

export async function getSnippetStats(): Promise<SnippetStats> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{
    total_snippets: number;
    favorite_snippets: number | null;
  }>(
    `SELECT
       COUNT(*) AS total_snippets,
       SUM(CASE WHEN is_favorite = 1 THEN 1 ELSE 0 END) AS favorite_snippets
     FROM snippets`
  );

  return {
    totalSnippets: row?.total_snippets ?? 0,
    favoriteSnippets: row?.favorite_snippets ?? 0,
  };
}
