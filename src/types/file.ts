export interface VaultEntry {
  id: string;
  name: string;
  relativePath: string;
  uri: string;
  extension: string;
  mimeType: string | null;
  size: number;
  isDirectory: boolean;
  createdAt: string;
  updatedAt: string;
  attachedSnippetIds: string[];
}

export interface FileStats {
  totalFiles: number;
}
