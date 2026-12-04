import { createNavigationContainerRef } from '@react-navigation/native';

export type RootTabParamList = {
  Home: { screen?: string } | undefined;
  SettingsTab: undefined;
};

export const navigationRef = createNavigationContainerRef<RootTabParamList>();

export function navigateToStackScreen(screen: string) {
  if (!navigationRef.isReady()) {
    return;
  }

  navigationRef.navigate('Home', { screen });
}
