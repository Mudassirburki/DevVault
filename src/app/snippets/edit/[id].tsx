import { useLocalSearchParams } from 'expo-router';

import { EmptyState, ScreenContainer } from '@/components';

export default function EditSnippetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenContainer>
      <EmptyState
        title="Edit Snippet"
        description={`Editing snippet "${id ?? 'unknown'}" will be available once local storage is connected.`}
        iosIcon="pencil"
        androidIcon="edit"
        webIcon="edit"
      />
    </ScreenContainer>
  );
}
