import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { colors, radii } from '@/theme';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.heic']);

export interface FileIconProps {
  isDirectory: boolean;
  extension: string;
}

export function isImageExtension(extension: string): boolean {
  return IMAGE_EXTENSIONS.has(extension.toLowerCase());
}

export function FileIcon({ isDirectory, extension }: FileIconProps) {
  const isImage = !isDirectory && isImageExtension(extension);

  const iconName = isDirectory
    ? { ios: 'folder.fill', android: 'folder', web: 'folder' }
    : isImage
      ? { ios: 'photo.fill', android: 'image', web: 'image' }
      : { ios: 'doc.fill', android: 'description', web: 'description' };

  const tintColor = isDirectory
    ? colors.warning
    : isImage
      ? colors.accentLight
      : colors.info;

  const bgColor = isDirectory
    ? 'rgba(245, 158, 11, 0.14)'
    : isImage
      ? colors.accentMuted
      : 'rgba(59, 130, 246, 0.14)';

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <SymbolView
        name={{
          ios: iconName.ios as never,
          android: iconName.android as never,
          web: iconName.web as never,
        }}
        size={20}
        tintColor={tintColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
