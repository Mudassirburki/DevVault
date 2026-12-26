export type TabRouteName = 'index' | 'favorites' | 'files' | 'settings';

export interface TabRouteConfig {
  name: TabRouteName;
  title: string;
  iosIcon: string;
  androidIcon: string;
  webIcon: string;
}
