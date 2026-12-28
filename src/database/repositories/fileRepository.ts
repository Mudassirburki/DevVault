import type { FileStats } from '@/types';

import { getDatabase } from '../index';

export interface FileRecord {
  id: string;
  name: string;
  relativePath: string;
  extension: string;
  mimeType: string | null;
  size: number;
  isDirectory: boolean;
  createdAt: string;
  updatedAt: string;
  attachedSnippetIds: string[];
}

interface FileRow {
  id: string;
  name: string;
  relative_path: string;
  extension: string;
  mime_type: string | null;
  size: number;
  is_directory: number;
  created_at: string;
  updated_at: string;
}

export interface UpsertFileInput {
  name: string;
  relativePath: string;
  extension: string;
  mimeType?: string | null;
  size: number;
  isDirectory: boolean;
  updatedAt?: string;
}

function createFileId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `file_${Date.now().toString(36)}_${randomPart}`;
}

function mapRow(row: FileRow, attachedSnippetIds: string[]): FileRecord {
  return {
    id: row.id,
    name: row.name,
    relativePath: row.relative_path,
    extension: row.extension,
    mimeType: row.mime_type,
    size: row.size,
    isDirectory: row.is_directory === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    attachedSnippetIds,
  };
}

async function getSnippetMapForFileIds(
  fileIds: readonly string[]
): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  if (fileIds.length === 0) {
    return map;
  }

  const db = await getDatabase();
  const placeholders = fileIds.map(() => '?').join(', ');
  const rows = await db.getAllAsync<{ file_id: string; snippet_id: string }>(
    `SELECT file_id, snippet_id
     FROM snippet_files
     WHERE file_id IN (${placeholders})`,
    [...fileIds]
  );

  for (const row of rows) {
    const list = map.get(row.file_id);
    if (list) {
      list.push(row.snippet_id);
    } else {
      map.set(row.file_id, [row.snippet_id]);
    }
  }

  return map;
}

export async function upsertFileRecord(input: UpsertFileInput): Promise<FileRecord> {
  const db = await getDatabase();
  const now = input.updatedAt ?? new Date().toISOString();

  const existing = await db.getFirstAsync<FileRow>(
    `SELECT id, name, relative_path, extension, mime_type, size, is_directory, created_at, updated_at
     FROM files
     WHERE relative_path = ?`,
    [input.relativePath]
  );

  if (existing) {
    await db.runAsync(
      `UPDATE files
       SET name = ?, extension = ?, mime_type = ?, size = ?, is_directory = ?, updated_at = ?
       WHERE id = ?`,
      [
        input.name,
        input.extension,
        input.mimeType ?? existing.mime_type,
        input.size,
        input.isDirectory ? 1 : 0,
        now,
        existing.id,
      ]
    );
    const snippetMap = await getSnippetMapForFileIds([existing.id]);
    return mapRow(
      {
        ...existing,
        name: input.name,
        extension: input.extension,
        mime_type: input.mimeType ?? existing.mime_type,
        size: input.size,
        is_directory: input.isDirectory ? 1 : 0,
        updated_at: now,
      },
      snippetMap.get(existing.id) ?? []
    );
  }

  const id = createFileId();
  await db.runAsync(
    `INSERT INTO files (id, name, relative_path, extension, mime_type, size, is_directory, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.name,
      input.relativePath,
      input.extension,
      input.mimeType ?? null,
      input.size,
      input.isDirectory ? 1 : 0,
      now,
      now,
    ]
  );

  return {
    id,
    name: input.name,
    relativePath: input.relativePath,
    extension: input.extension,
    mimeType: input.mimeType ?? null,
    size: input.size,
    isDirectory: input.isDirectory,
    createdAt: now,
    updatedAt: now,
    attachedSnippetIds: [],
  };
}

export async function getFileByRelativePath(
  relativePath: string
): Promise<FileRecord | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<FileRow>(
    `SELECT id, name, relative_path, extension, mime_type, size, is_directory, created_at, updated_at
     FROM files
     WHERE relative_path = ?`,
    [relativePath]
  );

  if (!row) {
    return null;
  }

  const snippetMap = await getSnippetMapForFileIds([row.id]);
  return mapRow(row, snippetMap.get(row.id) ?? []);
}

export async function renameOrMoveFileRecord(
  oldRelativePath: string,
  newRelativePath: string,
  newName: string,
  newExtension: string
): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.withExclusiveTransactionAsync(async (txn) => {
    await txn.runAsync(
      `UPDATE files
       SET relative_path = ?, name = ?, extension = ?, updated_at = ?
       WHERE relative_path = ?`,
      [newRelativePath, newName, newExtension, now, oldRelativePath]
    );

    const oldPrefix = `${oldRelativePath}/`;
    const newPrefix = `${newRelativePath}/`;
    const descendants = await txn.getAllAsync<{ id: string; relative_path: string }>(
      `SELECT id, relative_path FROM files WHERE relative_path LIKE ?`,
      [`${oldPrefix}%`]
    );

    for (const child of descendants) {
      const updatedChildPath = newPrefix + child.relative_path.slice(oldPrefix.length);
      await txn.runAsync(
        `UPDATE files SET relative_path = ?, updated_at = ? WHERE id = ?`,
        [updatedChildPath, now, child.id]
      );
    }
  });
}

export async function deleteFileRecordByPath(
  relativePath: string,
  isDirectory: boolean
): Promise<void> {
  const db = await getDatabase();
  await db.withExclusiveTransactionAsync(async (txn) => {
    await txn.runAsync('DELETE FROM files WHERE relative_path = ?', [relativePath]);
    if (isDirectory) {
      await txn.runAsync('DELETE FROM files WHERE relative_path LIKE ?', [
        `${relativePath}/%`,
      ]);
    }
  });
}

export async function searchFileRecords(query: string): Promise<FileRecord[]> {
  const db = await getDatabase();
  const likePattern = `%${query.trim()}%`;
  const rows = await db.getAllAsync<FileRow>(
    `SELECT id, name, relative_path, extension, mime_type, size, is_directory, created_at, updated_at
     FROM files
     WHERE name LIKE ? COLLATE NOCASE
     ORDER BY is_directory DESC, name ASC`,
    [likePattern]
  );

  const snippetMap = await getSnippetMapForFileIds(rows.map((r) => r.id));
  return rows.map((row) => mapRow(row, snippetMap.get(row.id) ?? []));
}

export async function attachFileToSnippet(
  fileId: string,
  snippetId: string
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR IGNORE INTO snippet_files (snippet_id, file_id) VALUES (?, ?)',
    [snippetId, fileId]
  );
}

export async function detachFileFromSnippet(
  fileId: string,
  snippetId: string
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'DELETE FROM snippet_files WHERE snippet_id = ? AND file_id = ?',
    [snippetId, fileId]
  );
}

export async function getFilesForSnippet(snippetId: string): Promise<FileRecord[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<FileRow>(
    `SELECT f.id, f.name, f.relative_path, f.extension, f.mime_type, f.size, f.is_directory, f.created_at, f.updated_at
     FROM files f
     INNER JOIN snippet_files sf ON sf.file_id = f.id
     WHERE sf.snippet_id = ?
     ORDER BY f.name ASC`,
    [snippetId]
  );

  const snippetMap = await getSnippetMapForFileIds(rows.map((r) => r.id));
  return rows.map((row) => mapRow(row, snippetMap.get(row.id) ?? []));
}

export async function getFileStats(): Promise<FileStats> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ total_files: number | null }>(
    'SELECT COUNT(*) AS total_files FROM files WHERE is_directory = 0'
  );
  return {
    totalFiles: row?.total_files ?? 0,
  };
}
