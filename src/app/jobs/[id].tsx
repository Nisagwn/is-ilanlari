import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { hasErrorKind } from '@/api/client';
import { Banner } from '@/components/Banner';
import { FavoriteButton } from '@/components/FavoriteButton';
import { JobInfo } from '@/components/JobInfo';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState, StateMessage } from '@/components/StateMessage';
import { useFavorites } from '@/favorites/FavoritesProvider';
import { useJob } from '@/hooks/useJob';
import { spacing } from '@/theme';

export default function JobDetailScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { data, error, isFetching, refetch } = useJob(id);
  const { favorites, toggleFavorite } = useFavorites();

  const favorite = favorites.find(({ job }) => job.id === id);
  const isClosed = hasErrorKind(error, 'closed');
  // Kapanan ilanın eski içeriği yalnızca kullanıcı onu favorilerine kaydettiyse gösterilir.
  const job = isClosed ? favorite?.job : data;

  if (!job) {
    if (isClosed) {
      return (
        <StateMessage
          icon="archive-outline"
          title="Bu ilan yayından kaldırıldı"
          description="İlan artık başvuru almıyor. Listeden diğer ilanlara bakabilirsin."
        />
      );
    }
    if (hasErrorKind(error, 'notFound')) {
      return (
        <StateMessage icon="help-circle-outline" title="İlan bulunamadı" description="Böyle bir ilan yok." />
      );
    }
    if (error && !isFetching) return <ErrorState error={error} onRetry={refetch} />;
    return <LoadingState label="İlan yükleniyor…" />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <FavoriteButton isFavorite={favorite !== undefined} onPress={() => toggleFavorite(job)} />
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {isClosed && <Banner message="Bu ilan yayından kaldırıldı. Kaydettiğin bilgileri görüyorsun." />}
        <JobInfo job={job} missingDetailText="Bu ilanın açıklaması kaydedilmemişti." />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2, gap: spacing.xl },
});
