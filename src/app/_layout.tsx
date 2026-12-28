import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { createQueryClient } from '@/api/queryClient';
import { FavoritesProvider } from '@/favorites/FavoritesProvider';
import { colors } from '@/theme';

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <FavoritesProvider>
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: colors.background },
            headerTintColor: colors.primary,
            headerTitleStyle: { color: colors.text },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="jobs/[id]" options={{ title: 'İlan detayı', headerBackTitle: 'Geri' }} />
        </Stack>
      </FavoritesProvider>
    </QueryClientProvider>
  );
}
