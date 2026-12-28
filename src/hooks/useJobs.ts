import { type InfiniteData, useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { fetchJobs, type JobFilters, type JobPage } from '@/api/jobs';

export function useJobs(filters: JobFilters) {
  const queryClient = useQueryClient();
  const queryKey = ['jobs', filters];

  const query = useInfiniteQuery({
    // Filtreler anahtarın parçası: geç gelen eski bir cevap kendi anahtarına yazılır,
    // ekrandaki güncel aramanın yerine geçemez.
    queryKey,
    queryFn: ({ pageParam, signal }) => fetchJobs(filters, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    // Yenileme kullanıcının elinde; arka planda yüklü bütün sayfalar tekrar istenmesin.
    staleTime: Infinity,
  });

  const jobs = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data]);

  /** Yalnızca ilk sayfayı yeniler; yoksa yüklü her sayfa sırayla tekrar istenirdi. */
  function refresh() {
    queryClient.setQueryData<InfiniteData<JobPage, number>>(
      queryKey,
      (data) => data && { pages: data.pages.slice(0, 1), pageParams: data.pageParams.slice(0, 1) },
    );
    return query.refetch();
  }

  return { ...query, jobs, totalCount: query.data?.pages[0]?.totalCount, refresh };
}
