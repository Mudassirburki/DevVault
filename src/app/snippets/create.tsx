import { EmptyState, ScreenContainer } from '@/components';

export default function CreateSnippetScreen() {
  return (
    <ScreenContainer>
      <EmptyState
        title="Create Snippet"
        description="Snippet creation form and SQLite persistence will be implemented in the next phase."
        iosIcon="plus.square"
        androidIcon="add_box"
        webIcon="add_box"
      />
    </ScreenContainer>
  );
}
