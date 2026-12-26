import { EmptyState, ScreenContainer, SectionHeader } from '@/components';

export function FavoritesOverview() {
  return (
    <ScreenContainer>
      <SectionHeader title="Pinned Snippets" />
      <EmptyState
        title="No favorites yet"
        description="Star your most-used code snippets to access them instantly from this tab."
        iosIcon="star"
        androidIcon="star_outline"
        webIcon="star_outline"
      />
    </ScreenContainer>
  );
}
