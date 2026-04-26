import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';

import { ErrorBoundary } from '@/src/components/error-boundary';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const queryClient = useMemo(() => new QueryClient(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <ErrorBoundary feature="RootNavigation">
          <Stack screenOptions={{ headerStyle: { backgroundColor: '#081421' }, headerTintColor: '#e8f3ff' }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="launch/[id]" options={{ title: 'Launch Details' }} />
          </Stack>
          <StatusBar style="light" />
        </ErrorBoundary>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
