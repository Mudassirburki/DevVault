import { useLocalSearchParams } from 'expo-router';

import { EmptyState, ScreenContainer } from '@/components';

export default function SnippetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenContainer>
      <EmptyState
        title="Snippet Details"
        description={`Viewing snippet "${id ?? 'unknown'}" will be available once local storage is connected.`}
        iosIcon="doc.text"
        androidIcon="description"
        webIcon="description"
      />
    </ScreenContainer>
  );
}
