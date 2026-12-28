import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { hasErrorKind } from '@/api/client';
import { jobQueryOptions } from '@/hooks/useJob';

import { useFavorites } from './FavoritesProvider';

/**
 * Kayıtlı favorileri sunucudaki güncel hâlleriyle karşılaştırır: bilgileri tazeler,
 * yayından kaldırılanları işaretler. Cevap alınamayan ilanın kaydına dokunmaz.
 */
export function useRefreshFavorites() {
  const queryClient = useQueryClient();
  const { favorites, updateFavorite } = useFavorites();
  const [isOffline, setIsOffline] = useState(false);

  // Güncel liste ref'te durur; refresh her favori değişiminde yenilenip kendini tekrar tetiklemez.
  const favoritesRef = useRef(favorites);
  useEffect(() => {
    favoritesRef.current = favorites;
  }, [favorites]);

  const refresh = useCallback(async () => {
    const ids = favoritesRef.current.map(({ job }) => job.id);
    if (ids.length === 0) return;

    const results = await Promise.allSettled(ids.map((id) => queryClient.fetchQuery(jobQueryOptions(id))));

    results.forEach((result, index) => {
      const id = ids[index];
      if (result.status === 'fulfilled') {
        updateFavorite(id, { job: result.value, isClosed: false });
      } else if (hasErrorKind(result.reason, 'closed')) {
        updateFavorite(id, { isClosed: true });
      }
    });
    setIsOffline(
      results.some((result) => result.status === 'rejected' && hasErrorKind(result.reason, 'network')),
    );
  }, [queryClient, updateFavorite]);

  return { refresh, isOffline };
}
