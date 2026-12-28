import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { ActivityIndicator, FlatList, type ListRenderItem, StyleSheet, Text, View } from 'react-native';

import type { JobFilters, JobSummary } from '@/api/jobs';
import { useFavorites } from '@/favorites/FavoritesProvider';
import { useJobs } from '@/hooks/useJobs';
import { colors, spacing } from '@/theme';

import { Banner } from './Banner';
import { JobCard } from './JobCard';
import { LoadingState } from './LoadingState';
import { ErrorState, StateMessage } from './StateMessage';

export function JobList({ filters }: { filters: JobFilters }) {
  const router = useRouter();
  const query = useJobs(filters);
  const { favorites, toggleFavorite } = useFavorites();
  const favoriteIds = useMemo(() => new Set(favorites.map(({ job }) => job.id)), [favorites]);

  const openJob = useCallback((id: number) => router.push(`/jobs/${id}`), [router]);
  const renderItem = useCallback<ListRenderItem<JobSummary>>(
    ({ item }) => (
      <JobCard
        job={item}
        isFavorite={favoriteIds.has(item.id)}
        onPress={openJob}
        onToggleFavorite={toggleFavorite}
      />
    ),
    [favoriteIds, openJob, toggleFavorite],
  );

  if (query.isPending) return <LoadingState label="İlanlar yükleniyor…" />;
  if (!query.data) return <ErrorState error={query.error} onRetry={query.refetch} />;

  function loadMore() {
    // Hata sonrası otomatik denemeyi durdur; aksi halde liste sonunda istek döngüsü oluşur.
    if (query.hasNextPage && !query.isFetching && !query.isFetchNextPageError) query.fetchNextPage();
  }

  return (
    <FlatList
      data={query.jobs}
      renderItem={renderItem}
      keyExtractor={(job) => String(job.id)}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onEndReached={loadMore}
      onEndReachedThreshold={1}
      refreshing={query.isRefetching}
      onRefresh={query.refresh}
      ListHeaderComponent={
        <View style={styles.header}>
          {query.isRefetchError && (
            <Banner message="Liste yenilenemedi. Önceki ilanları görüyorsun." onRetry={query.refresh} />
          )}
          {query.jobs.length > 0 && <Text style={styles.count}>{query.totalCount} ilan</Text>}
        </View>
      }
      ListEmptyComponent={
        <StateMessage
          icon="search-outline"
          title="İlan bulunamadı"
          description="Farklı bir kelime dene veya şehir filtresini kaldır."
        />
      }
      ListFooterComponent={
        <View style={styles.footer}>
          {query.isFetchingNextPage && <ActivityIndicator color={colors.primary} />}
          {query.isFetchNextPageError && !query.isFetchingNextPage && (
            <Banner message="Devamı yüklenemedi." onRetry={query.fetchNextPage} />
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: spacing.lg, gap: spacing.md },
  header: { gap: spacing.sm },
  count: { color: colors.textMuted, fontSize: 14 },
  footer: { minHeight: 56, justifyContent: 'center' },
});
