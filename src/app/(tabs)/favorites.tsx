import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, type ListRenderItem, StyleSheet } from 'react-native';

import { Banner } from '@/components/Banner';
import { JobCard } from '@/components/JobCard';
import { StateMessage } from '@/components/StateMessage';
import { useFavorites } from '@/favorites/FavoritesProvider';
import type { Favorite } from '@/favorites/storage';
import { useRefreshFavorites } from '@/favorites/useRefreshFavorites';
import { spacing } from '@/theme';

export default function FavoritesScreen() {
  const router = useRouter();
  const { favorites, toggleFavorite } = useFavorites();
  const { refresh, isOffline } = useRefreshFavorites();
  const [isPulling, setIsPulling] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  async function handlePull() {
    setIsPulling(true);
    await refresh();
    setIsPulling(false);
  }

  const openJob = useCallback((id: number) => router.push(`/jobs/${id}`), [router]);
  const renderItem = useCallback<ListRenderItem<Favorite>>(
    ({ item }) => (
      <JobCard
        job={item.job}
        isFavorite
        isClosed={item.isClosed}
        onPress={openJob}
        onToggleFavorite={toggleFavorite}
      />
    ),
    [openJob, toggleFavorite],
  );

  return (
    <FlatList
      data={favorites}
      renderItem={renderItem}
      keyExtractor={({ job }) => String(job.id)}
      contentContainerStyle={styles.content}
      refreshing={isPulling}
      onRefresh={handlePull}
      ListHeaderComponent={
        isOffline && favorites.length > 0 ? (
          <Banner message="Bağlantı yok. Telefonuna kaydedilen bilgileri görüyorsun." onRetry={refresh} />
        ) : undefined
      }
      ListEmptyComponent={
        <StateMessage
          icon="heart-outline"
          title="Henüz favorin yok"
          description="Beğendiğin ilanlardaki kalbe dokun; burada saklansın."
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: spacing.lg, gap: spacing.md },
});
