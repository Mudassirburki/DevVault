import { useFonts } from 'expo-font';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import 'react-native-reanimated';

import { initializeDatabase } from '@/database';
import { colors, navigationTheme, spacing, typography } from '@/theme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    SpaceMono: require('../../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    if (fontError) throw fontError;
  }, [fontError]);

  useEffect(() => {
    let mounted = true;
    initializeDatabase()
      .then(() => {
        if (mounted) {
          setDbReady(true);
        }
      })
      .catch((error: unknown) => {
        if (mounted) {
          const message =
            error instanceof Error ? error.message : 'Failed to initialize database.';
          setDbError(message);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (fontsLoaded && (dbReady || dbError)) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, dbReady, dbError]);

  if (!fontsLoaded || (!dbReady && !dbError)) {
    return null;
  }

  if (dbError) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar style="light" />
        <Text style={typography.heading2}>Database Error</Text>
        <Text style={[typography.bodySecondary, styles.errorText]}>{dbError}</Text>
      </View>
    );
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="snippets/create" options={{ title: 'New Snippet' }} />
        <Stack.Screen name="snippets/[id]" options={{ title: 'Snippet Details' }} />
        <Stack.Screen name="snippets/edit/[id]" options={{ title: 'Edit Snippet' }} />
        <Stack.Screen name="snippets/ai/[id]" options={{ title: 'AI Assistant' }} />
      </Stack>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  errorText: {
    textAlign: 'center',
  },
});
