import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import {
  deleteFileRecordByPath,
  getFileByRelativePath,
  renameOrMoveFileRecord,
  searchFileRecords,
  upsertFileRecord,
  type FileRecord,
} from '@/database';
import type { VaultEntry } from '@/types';

const VAULT_ROOT_FOLDER = 'devvault-files';

export interface FolderOption {
  label: string;
  relativePath: string;
}

export function getVaultRootDirectory(): Directory {
  return new Directory(Paths.document, VAULT_ROOT_FOLDER);
}

export function ensureVaultRoot(): Directory {
  const root = getVaultRootDirectory();
  if (!root.exists) {
    root.create({ intermediates: true, idempotent: true });
  }
  return root;
}

export function validateEntryName(rawName: string): string {
  const trimmed = rawName.trim();
  if (trimmed.length === 0) {
    throw new Error('Name cannot be empty.');
  }
  if (trimmed.length > 100) {
    throw new Error('Name must be 100 characters or fewer.');
  }
  if (trimmed === '.' || trimmed === '..') {
    throw new Error('Invalid name.');
  }
  if (/[\\/:*?"<>|\x00-\x1F]/.test(trimmed)) {
    throw new Error('Name contains invalid characters.');
  }
  return trimmed;
}

export function normalizeRelativePath(relativePath: string): string[] {
  const trimmed = relativePath.trim().replace(/^\/+|\/+$/g, '');
  if (!trimmed) {
    return [];
  }
  const segments = trimmed.split('/').filter(Boolean);
  for (const segment of segments) {
    if (segment === '.' || segment === '..') {
      throw new Error('Unsafe path segment is not allowed.');
    }
  }
  return segments;
}

export function joinRelativePath(...parts: string[]): string {
  const segments: string[] = [];
  for (const part of parts) {
    segments.push(...normalizeRelativePath(part));
  }
  return segments.join('/');
}

export function getParentRelativePath(relativePath: string): string {
  const segments = normalizeRelativePath(relativePath);
  if (segments.length <= 1) {
    return '';
  }
  return segments.slice(0, -1).join('/');
}

export function extractExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === filename.length - 1) {
    return '';
  }
  return filename.slice(lastDot).toLowerCase();
}

function splitNameAndExtension(filename: string): { stem: string; ext: string } {
  const ext = extractExtension(filename);
  if (!ext) {
    return { stem: filename, ext: '' };
  }
  return {
    stem: filename.slice(0, filename.length - ext.length),
    ext,
  };
}

function resolveDirectory(relativePath: string): Directory {
  const root = ensureVaultRoot();
  const segments = normalizeRelativePath(relativePath);
  return segments.length === 0 ? root : new Directory(root, ...segments);
}

function resolveFile(relativePath: string): File {
  const root = ensureVaultRoot();
  const segments = normalizeRelativePath(relativePath);
  if (segments.length === 0) {
    throw new Error('File path cannot be empty.');
  }
  return new File(root, ...segments);
}

export function resolveUriFromRelativePath(
  relativePath: string,
  isDirectory = false
): string {
  return isDirectory
    ? resolveDirectory(relativePath).uri
    : resolveFile(relativePath).uri;
}

function toVaultEntry(record: FileRecord, uri: string): VaultEntry {
  return {
    id: record.id,
    name: record.name,
    relativePath: record.relativePath,
    uri,
    extension: record.extension,
    mimeType: record.mimeType,
    size: record.size,
    isDirectory: record.isDirectory,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    attachedSnippetIds: record.attachedSnippetIds,
  };
}

function toIsoDate(timestampMs: number | null | undefined): string {
  if (!timestampMs || !Number.isFinite(timestampMs)) {
    return new Date().toISOString();
  }
  // Expo FileSystem modificationTime may be seconds or ms depending on platform
  const ms = timestampMs < 1e12 ? timestampMs * 1000 : timestampMs;
  return new Date(ms).toISOString();
}

export async function listDirectoryEntries(
  folderRelativePath = ''
): Promise<VaultEntry[]> {
  const dir = resolveDirectory(folderRelativePath);
  if (!dir.exists) {
    throw new Error('Folder does not exist.');
  }

  const rawEntries = dir.list();
  const entries: VaultEntry[] = [];

  for (const item of rawEntries) {
    const isDirectory = item instanceof Directory;
    const relativePath = joinRelativePath(folderRelativePath, item.name);
    const extension = isDirectory ? '' : extractExtension(item.name);
    const size = isDirectory ? 0 : (item.size ?? 0);
    const updatedAt = toIsoDate(
      isDirectory ? undefined : item.modificationTime
    );

    const record = await upsertFileRecord({
      name: item.name,
      relativePath,
      extension,
      mimeType: isDirectory ? null : (item.type ?? null),
      size,
      isDirectory,
      updatedAt,
    });

    entries.push(toVaultEntry(record, item.uri));
  }

  entries.sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) {
      return a.isDirectory ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });

  return entries;
}

export async function listAllFolders(): Promise<FolderOption[]> {
  const root = ensureVaultRoot();
  const folders: FolderOption[] = [{ label: 'Vault Root (/)', relativePath: '' }];

  const walk = (dir: Directory, prefix: string) => {
    for (const item of dir.list()) {
      if (item instanceof Directory) {
        const rel = joinRelativePath(prefix, item.name);
        folders.push({ label: `/${rel}`, relativePath: rel });
        walk(item, rel);
      }
    }
  };

  walk(root, '');
  return folders;
}

export async function createFolder(
  parentRelativePath: string,
  rawFolderName: string
): Promise<VaultEntry> {
  const folderName = validateEntryName(rawFolderName);
  const parentDir = resolveDirectory(parentRelativePath);
  if (!parentDir.exists) {
    throw new Error('Parent folder does not exist.');
  }

  const targetDir = new Directory(parentDir, folderName);
  const relativePath = joinRelativePath(parentRelativePath, folderName);
  const existingFile = new File(parentDir, folderName);

  if (targetDir.exists || existingFile.exists) {
    throw new Error(`An item named "${folderName}" already exists here.`);
  }

  targetDir.create({ intermediates: false, idempotent: false });

  const record = await upsertFileRecord({
    name: folderName,
    relativePath,
    extension: '',
    mimeType: null,
    size: 0,
    isDirectory: true,
  });

  return toVaultEntry(record, targetDir.uri);
}

function getUniqueFileName(targetDir: Directory, desiredName: string): string {
  const { stem, ext } = splitNameAndExtension(desiredName);
  let candidate = desiredName;
  let counter = 1;

  while (
    new File(targetDir, candidate).exists ||
    new Directory(targetDir, candidate).exists
  ) {
    candidate = counter === 1 ? `${stem} (copy)${ext}` : `${stem} (copy ${counter})${ext}`;
    counter += 1;
  }

  return candidate;
}

export async function importImageFromPicker(
  targetFolderRelativePath = ''
): Promise<VaultEntry | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error(
      'Media library permission is required to import images or screenshots.'
    );
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: false,
    quality: 1,
  });

  if (result.canceled || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  const targetDir = resolveDirectory(targetFolderRelativePath);
  if (!targetDir.exists) {
    throw new Error('Target folder does not exist.');
  }

  const rawName =
    asset.fileName?.trim() ||
    `image_${Date.now()}${extractExtension(asset.uri) || '.jpg'}`;
  const safeBaseName = rawName.replace(/[\\/:*?"<>|\x00-\x1F]/g, '_');
  const finalName = getUniqueFileName(targetDir, safeBaseName);

  const sourceFile = new File(asset.uri);
  const destinationFile = new File(targetDir, finalName);
  sourceFile.copy(destinationFile);

  const relativePath = joinRelativePath(targetFolderRelativePath, finalName);
  const record = await upsertFileRecord({
    name: finalName,
    relativePath,
    extension: extractExtension(finalName),
    mimeType: asset.mimeType ?? destinationFile.type ?? 'image/jpeg',
    size: destinationFile.size ?? asset.fileSize ?? 0,
    isDirectory: false,
  });

  return toVaultEntry(record, destinationFile.uri);
}

export async function renameEntry(
  relativePath: string,
  rawNewName: string,
  isDirectory: boolean
): Promise<void> {
  const newName = validateEntryName(rawNewName);
  const parentPath = getParentRelativePath(relativePath);
  const parentDir = resolveDirectory(parentPath);
  const newRelativePath = joinRelativePath(parentPath, newName);

  if (newRelativePath === relativePath) {
    return;
  }

  if (
    new File(parentDir, newName).exists ||
    new Directory(parentDir, newName).exists
  ) {
    throw new Error(`An item named "${newName}" already exists in this folder.`);
  }

  if (isDirectory) {
    const dir = resolveDirectory(relativePath);
    if (!dir.exists) {
      throw new Error('Folder no longer exists.');
    }
    dir.rename(newName);
    await renameOrMoveFileRecord(relativePath, newRelativePath, newName, '');
  } else {
    const file = resolveFile(relativePath);
    if (!file.exists) {
      throw new Error('File no longer exists.');
    }
    file.rename(newName);
    await renameOrMoveFileRecord(
      relativePath,
      newRelativePath,
      newName,
      extractExtension(newName)
    );
  }
}

export async function copyFileToFolder(
  sourceRelativePath: string,
  targetFolderRelativePath: string
): Promise<VaultEntry> {
  const sourceFile = resolveFile(sourceRelativePath);
  if (!sourceFile.exists) {
    throw new Error('Source file does not exist.');
  }

  const targetDir = resolveDirectory(targetFolderRelativePath);
  if (!targetDir.exists) {
    throw new Error('Destination folder does not exist.');
  }

  const finalName = getUniqueFileName(targetDir, sourceFile.name);
  const destinationFile = new File(targetDir, finalName);
  sourceFile.copy(destinationFile);

  const newRelativePath = joinRelativePath(targetFolderRelativePath, finalName);
  const existingMeta = await getFileByRelativePath(sourceRelativePath);
  const record = await upsertFileRecord({
    name: finalName,
    relativePath: newRelativePath,
    extension: extractExtension(finalName),
    mimeType: existingMeta?.mimeType ?? destinationFile.type ?? null,
    size: destinationFile.size ?? 0,
    isDirectory: false,
  });

  return toVaultEntry(record, destinationFile.uri);
}

export async function saveTextFileToVault(
  desiredFilename: string,
  content: string,
  mimeType: string,
  targetFolderRelativePath = 'exports'
): Promise<VaultEntry> {
  const safeName = validateEntryName(desiredFilename);
  const root = ensureVaultRoot();
  const segments = normalizeRelativePath(targetFolderRelativePath);
  const targetDir =
    segments.length === 0 ? root : new Directory(root, ...segments);

  if (!targetDir.exists) {
    targetDir.create({ intermediates: true, idempotent: true });
    if (segments.length > 0) {
      await upsertFileRecord({
        name: segments[segments.length - 1],
        relativePath: segments.join('/'),
        extension: '',
        mimeType: null,
        size: 0,
        isDirectory: true,
      });
    }
  }

  const finalName = getUniqueFileName(targetDir, safeName);
  const destinationFile = new File(targetDir, finalName);
  destinationFile.create();
  destinationFile.write(content);

  const relativePath = joinRelativePath(targetFolderRelativePath, finalName);
  const record = await upsertFileRecord({
    name: finalName,
    relativePath,
    extension: extractExtension(finalName),
    mimeType,
    size: destinationFile.size ?? content.length,
    isDirectory: false,
  });

  return toVaultEntry(record, destinationFile.uri);
}

export async function moveFileToFolder(
  sourceRelativePath: string,
  targetFolderRelativePath: string
): Promise<void> {
  const sourceFile = resolveFile(sourceRelativePath);
  if (!sourceFile.exists) {
    throw new Error('Source file does not exist.');
  }

  const targetDir = resolveDirectory(targetFolderRelativePath);
  if (!targetDir.exists) {
    throw new Error('Destination folder does not exist.');
  }

  const newRelativePath = joinRelativePath(
    targetFolderRelativePath,
    sourceFile.name
  );
  if (newRelativePath === sourceRelativePath) {
    return;
  }

  const destinationFile = new File(targetDir, sourceFile.name);
  if (destinationFile.exists || new Directory(targetDir, sourceFile.name).exists) {
    throw new Error(
      `A file named "${sourceFile.name}" already exists in the destination folder.`
    );
  }

  sourceFile.move(destinationFile);
  await renameOrMoveFileRecord(
    sourceRelativePath,
    newRelativePath,
    sourceFile.name,
    extractExtension(sourceFile.name)
  );
}

export async function deleteEntry(
  relativePath: string,
  isDirectory: boolean
): Promise<void> {
  if (isDirectory) {
    const dir = resolveDirectory(relativePath);
    if (dir.exists) {
      dir.delete();
    }
  } else {
    const file = resolveFile(relativePath);
    if (file.exists) {
      file.delete();
    }
  }

  await deleteFileRecordByPath(relativePath, isDirectory);
}

export async function searchVaultEntries(query: string): Promise<VaultEntry[]> {
  ensureVaultRoot();
  const records = await searchFileRecords(query);
  const results: VaultEntry[] = [];

  for (const record of records) {
    try {
      const exists = record.isDirectory
        ? resolveDirectory(record.relativePath).exists
        : resolveFile(record.relativePath).exists;
      if (exists) {
        results.push(
          toVaultEntry(
            record,
            resolveUriFromRelativePath(record.relativePath, record.isDirectory)
          )
        );
      }
    } catch {
      // Skip invalid paths safely
    }
  }

  return results;
}

export function clearAppCacheDirectory(): { clearedItems: number } {
  const cacheDir = new Directory(Paths.cache);
  if (!cacheDir.exists) {
    return { clearedItems: 0 };
  }

  let clearedItems = 0;
  for (const item of cacheDir.list()) {
    try {
      item.delete();
      clearedItems += 1;
    } catch {
      // Skip locked or system-managed cache entries safely
    }
  }

  return { clearedItems };
}
