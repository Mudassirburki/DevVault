import { useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Button,
  EmptyState,
  ScreenContainer,
  SearchInput,
  SectionHeader,
} from '@/components';
import { useDebounce } from '@/hooks/useDebounce';
import {
  copyFileToFolder,
  createFolder,
  deleteEntry,
  getParentRelativePath,
  importImageFromPicker,
  listAllFolders,
  listDirectoryEntries,
  moveFileToFolder,
  renameEntry,
  searchVaultEntries,
  type FolderOption,
} from '@/services/filesystem';
import { colors, radii, spacing, typography } from '@/theme';
import type { VaultEntry } from '@/types';

import {
  FileDetailsModal,
  FileEntryRow,
  FileOptionsModal,
  FolderPickerModal,
  SnippetAttachModal,
  TextPromptModal,
  type FileOptionAction,
} from './components';

export function FileManagerOverview() {
  const [currentPath, setCurrentPath] = useState('');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 250);
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [activeEntry, setActiveEntry] = useState<VaultEntry | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [folderPickerMode, setFolderPickerMode] = useState<'copy' | 'move' | null>(
    null
  );
  const [availableFolders, setAvailableFolders] = useState<FolderOption[]>([]);

  const loadEntries = useCallback(async () => {
    setError(null);
    try {
      const trimmed = debouncedQuery.trim();
      const list =
        trimmed.length > 0
          ? await searchVaultEntries(trimmed)
          : await listDirectoryEntries(currentPath);
      setEntries(list);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load files.');
    } finally {
      setLoading(false);
    }
  }, [currentPath, debouncedQuery]);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [loadEntries])
  );

  const folders = useMemo(
    () => entries.filter((item) => item.isDirectory),
    [entries]
  );
  const files = useMemo(
    () => entries.filter((item) => !item.isDirectory),
    [entries]
  );

  const handleNavigateParent = () => {
    setCurrentPath((prev) => getParentRelativePath(prev));
  };

  const handlePressEntry = (entry: VaultEntry) => {
    if (entry.isDirectory) {
      setQuery('');
      setCurrentPath(entry.relativePath);
    } else {
      setActiveEntry(entry);
      setDetailsOpen(true);
    }
  };

  const handleCreateFolder = async (folderName: string) => {
    setCreatingFolder(true);
    try {
      await createFolder(currentPath, folderName);
      setCreateFolderOpen(false);
      await loadEntries();
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleImportImage = async () => {
    setImporting(true);
    setError(null);
    try {
      const imported = await importImageFromPicker(currentPath);
      if (imported) {
        await loadEntries();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to import image.');
    } finally {
      setImporting(false);
    }
  };

  const handleOptionAction = async (
    action: FileOptionAction,
    entry: VaultEntry
  ) => {
    setOptionsOpen(false);
    setActiveEntry(entry);

    if (action === 'details') {
      setDetailsOpen(true);
      return;
    }

    if (action === 'rename') {
      setRenameOpen(true);
      return;
    }

    if (action === 'attach') {
      setAttachOpen(true);
      return;
    }

    if (action === 'copy' || action === 'move') {
      const folderList = await listAllFolders();
      setAvailableFolders(folderList);
      setFolderPickerMode(action);
      return;
    }

    if (action === 'delete') {
      Alert.alert(
        `Delete ${entry.isDirectory ? 'Folder' : 'File'}`,
        `Are you sure you want to delete "${entry.name}"?${
          entry.isDirectory ? ' All contents inside will be removed.' : ''
        }`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteEntry(entry.relativePath, entry.isDirectory);
                await loadEntries();
              } catch (err: unknown) {
                Alert.alert(
                  'Error',
                  err instanceof Error ? err.message : 'Failed to delete item.'
                );
              }
            },
          },
        ]
      );
    }
  };

  const handleRename = async (newName: string) => {
    if (!activeEntry) return;
    setRenaming(true);
    try {
      await renameEntry(activeEntry.relativePath, newName, activeEntry.isDirectory);
      setRenameOpen(false);
      await loadEntries();
    } finally {
      setRenaming(false);
    }
  };

  const handleSelectTargetFolder = async (targetFolderPath: string) => {
    if (!activeEntry || !folderPickerMode) return;
    const mode = folderPickerMode;
    setFolderPickerMode(null);

    try {
      if (mode === 'copy') {
        await copyFileToFolder(activeEntry.relativePath, targetFolderPath);
      } else {
        await moveFileToFolder(activeEntry.relativePath, targetFolderPath);
      }
      await loadEntries();
    } catch (err: unknown) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : `Failed to ${mode} file.`
      );
    }
  };

  const isSearching = debouncedQuery.trim().length > 0;

  return (
    <ScreenContainer>
      <View style={styles.breadcrumbBar}>
        {currentPath.length > 0 && !isSearching ? (
          <Pressable
            onPress={handleNavigateParent}
            accessibilityRole="button"
            accessibilityLabel="Go to parent folder"
            style={styles.backButton}>
            <SymbolView
              name={{
                ios: 'chevron.left',
                android: 'arrow_back',
                web: 'arrow_back',
              }}
              size={16}
              tintColor={colors.accentLight}
            />
            <Text style={styles.backLabel}>Up</Text>
          </Pressable>
        ) : null}

        <Text style={styles.pathText} numberOfLines={1}>
          {isSearching
            ? `Search: "${debouncedQuery.trim()}"`
            : currentPath
              ? `/${currentPath}`
              : 'Vault Root (/)'}
        </Text>
      </View>

      <SearchInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search files and folders by name..."
      />

      <View style={styles.actionsRow}>
        <Button
          label="New Folder"
          variant="secondary"
          onPress={() => setCreateFolderOpen(true)}
          style={styles.actionButton}
        />
        <Button
          label={importing ? 'Importing...' : 'Import Image'}
          variant="primary"
          loading={importing}
          onPress={handleImportImage}
          style={styles.actionButton}
        />
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={colors.accent} />
        </View>
      ) : entries.length === 0 ? (
        <EmptyState
          title={isSearching ? 'No matching files' : 'This folder is empty'}
          description={
            isSearching
              ? 'Try another filename or clear your search query.'
              : 'Create a folder or import an image/screenshot to store it offline in DevVault.'
          }
          iosIcon="folder"
          androidIcon="folder_open"
          webIcon="folder_open"
          actionLabel={isSearching ? 'Clear search' : undefined}
          onAction={isSearching ? () => setQuery('') : undefined}
        />
      ) : (
        <View style={styles.listsContainer}>
          {folders.length > 0 ? (
            <View style={styles.section}>
              <SectionHeader title={`Folders (${folders.length})`} />
              <View style={styles.list}>
                {folders.map((folder) => (
                  <FileEntryRow
                    key={folder.id}
                    entry={folder}
                    onPress={handlePressEntry}
                    onOpenOptions={(item) => {
                      setActiveEntry(item);
                      setOptionsOpen(true);
                    }}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {files.length > 0 ? (
            <View style={styles.section}>
              <SectionHeader title={`Files (${files.length})`} />
              <View style={styles.list}>
                {files.map((file) => (
                  <FileEntryRow
                    key={file.id}
                    entry={file}
                    onPress={handlePressEntry}
                    onOpenOptions={(item) => {
                      setActiveEntry(item);
                      setOptionsOpen(true);
                    }}
                  />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      )}

      <TextPromptModal
        visible={createFolderOpen}
        title="New Folder"
        placeholder="e.g. screenshots"
        confirmLabel="Create"
        submitting={creatingFolder}
        onClose={() => setCreateFolderOpen(false)}
        onConfirm={handleCreateFolder}
      />

      <TextPromptModal
        visible={renameOpen}
        title={`Rename ${activeEntry?.isDirectory ? 'Folder' : 'File'}`}
        placeholder="Enter new name"
        initialValue={activeEntry?.name ?? ''}
        confirmLabel="Rename"
        submitting={renaming}
        onClose={() => setRenameOpen(false)}
        onConfirm={handleRename}
      />

      <FileOptionsModal
        visible={optionsOpen}
        entry={activeEntry}
        onClose={() => setOptionsOpen(false)}
        onAction={handleOptionAction}
      />

      <FileDetailsModal
        visible={detailsOpen}
        entry={activeEntry}
        onClose={() => setDetailsOpen(false)}
      />

      <FolderPickerModal
        visible={folderPickerMode !== null}
        title={folderPickerMode === 'copy' ? 'Copy File To' : 'Move File To'}
        folders={availableFolders}
        onClose={() => setFolderPickerMode(null)}
        onSelectFolder={handleSelectTargetFolder}
      />

      <SnippetAttachModal
        visible={attachOpen}
        entry={activeEntry}
        onClose={() => setAttachOpen(false)}
        onChanged={loadEntries}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  breadcrumbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingRight: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  backLabel: {
    ...typography.caption,
    color: colors.accentLight,
    fontWeight: '700',
  },
  pathText: {
    ...typography.bodySecondary,
    color: colors.textPrimary,
    flex: 1,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  loadingBox: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  errorBox: {
    padding: spacing.md,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorText: {
    ...typography.bodySecondary,
    color: colors.error,
  },
  listsContainer: {
    gap: spacing.lg,
  },
  section: {
    gap: spacing.xs,
  },
  list: {
    gap: spacing.sm,
  },
});
