import { EmptyState, ScreenContainer, SectionHeader } from '@/components';

export function FileManagerOverview() {
  return (
    <ScreenContainer>
      <SectionHeader title="Workspace Files" />
      <EmptyState
        title="File manager ready"
        description="Local file browsing, import, and export workflows will be enabled in a future phase."
        iosIcon="folder"
        androidIcon="folder_open"
        webIcon="folder_open"
      />
    </ScreenContainer>
  );
}
