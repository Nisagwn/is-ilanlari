import { queryOptions, useQuery } from '@tanstack/react-query';

import { fetchJob } from '@/api/jobs';

export function jobQueryOptions(id: number) {
  return queryOptions({
    queryKey: ['job', id],
    queryFn: ({ signal }) => fetchJob(id, signal),
  });
}

export function useJob(id: number) {
  return useQuery(jobQueryOptions(id));
}
