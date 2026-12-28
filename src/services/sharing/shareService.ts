import * as Sharing from 'expo-sharing';

export interface ShareFileOptions {
  mimeType?: string;
  uti?: string;
  dialogTitle?: string;
}

export async function isSharingAvailable(): Promise<boolean> {
  return Sharing.isAvailableAsync();
}

export async function shareLocalFile(
  fileUri: string,
  options: ShareFileOptions = {}
): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Native sharing is not available on this device.');
  }

  await Sharing.shareAsync(fileUri, {
    mimeType: options.mimeType,
    UTI: options.uti,
    dialogTitle: options.dialogTitle ?? 'Share Snippet',
  });
}
