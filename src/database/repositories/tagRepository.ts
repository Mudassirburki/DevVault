import type { SQLiteDatabase } from 'expo-sqlite';

import { getDatabase } from '../index';

export type SQLExecutor = Pick<
  SQLiteDatabase,
  'runAsync' | 'getAllAsync' | 'getFirstAsync'
>;

export interface TagRecord {
  id: string;
  name: string;
}

function createTagId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `tag_${Date.now().toString(36)}_${randomPart}`;
}

export function normalizeTagNames(tagNames: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const raw of tagNames) {
    const clean = raw.trim().toLowerCase();
    if (clean.length > 0 && !seen.has(clean)) {
      seen.add(clean);
      normalized.push(clean);
    }
  }

  return normalized;
}

export async function getTagsForSnippet(
  snippetId: string,
  executor?: SQLExecutor
): Promise<string[]> {
  const db = executor ?? (await getDatabase());
  const rows = await db.getAllAsync<{ name: string }>(
    `SELECT t.name
     FROM tags t
     INNER JOIN snippet_tags st ON st.tag_id = t.id
     WHERE st.snippet_id = ?
     ORDER BY t.name ASC`,
    [snippetId]
  );
  return rows.map((row) => row.name);
}

export async function getTagsBySnippetIds(
  snippetIds: readonly string[],
  executor?: SQLExecutor
): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  if (snippetIds.length === 0) {
    return map;
  }

  const db = executor ?? (await getDatabase());
  const placeholders = snippetIds.map(() => '?').join(', ');
  const rows = await db.getAllAsync<{ snippet_id: string; name: string }>(
    `SELECT st.snippet_id, t.name
     FROM snippet_tags st
     INNER JOIN tags t ON t.id = st.tag_id
     WHERE st.snippet_id IN (${placeholders})
     ORDER BY t.name ASC`,
    [...snippetIds]
  );

  for (const row of rows) {
    const existing = map.get(row.snippet_id);
    if (existing) {
      existing.push(row.name);
    } else {
      map.set(row.snippet_id, [row.name]);
    }
  }

  return map;
}

export async function getAllTags(executor?: SQLExecutor): Promise<TagRecord[]> {
  const db = executor ?? (await getDatabase());
  return db.getAllAsync<TagRecord>('SELECT id, name FROM tags ORDER BY name ASC');
}

export async function replaceSnippetTags(
  snippetId: string,
  tagNames: readonly string[],
  executor?: SQLExecutor
): Promise<string[]> {
  const db = executor ?? (await getDatabase());
  const normalized = normalizeTagNames(tagNames);

  await db.runAsync('DELETE FROM snippet_tags WHERE snippet_id = ?', [snippetId]);

  for (const name of normalized) {
    let existing = await db.getFirstAsync<TagRecord>(
      'SELECT id, name FROM tags WHERE name = ?',
      [name]
    );

    if (!existing) {
      const id = createTagId();
      await db.runAsync('INSERT INTO tags (id, name) VALUES (?, ?)', [id, name]);
      existing = { id, name };
    }

    await db.runAsync(
      'INSERT OR IGNORE INTO snippet_tags (snippet_id, tag_id) VALUES (?, ?)',
      [snippetId, existing.id]
    );
  }

  await deleteOrphanTags(db);
  return normalized;
}

export async function deleteOrphanTags(executor?: SQLExecutor): Promise<void> {
  const db = executor ?? (await getDatabase());
  await db.runAsync(
    `DELETE FROM tags
     WHERE id NOT IN (SELECT DISTINCT tag_id FROM snippet_tags)`
  );
}
