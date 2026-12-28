import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import type { JobDetail, JobPage, JobSummary } from '@/api/jobs';
import { createQueryClient } from '@/api/queryClient';
import { FavoritesProvider } from '@/favorites/FavoritesProvider';

export function makeJob(id: number, title: string): JobSummary {
  return {
    id,
    title,
    company: 'Örnek Yazılım',
    city: 'Ankara',
    workType: 'Tam zamanlı',
    postedAt: '2026-12-23',
    salaryRange: null,
  };
}

export function makeDetail(id: number, title: string): JobDetail {
  return { ...makeJob(id, title), description: `${title} açıklaması`, requirements: ['Git bilgisi'] };
}

export function makePage(items: JobSummary[]): JobPage {
  return { items, page: 1, pageSize: 20, totalCount: items.length, hasNext: false };
}

export type FakeResponse = { status?: number; body?: unknown; delayMs?: number };

/** Gerçek fetch'in yerine geçer. `respond` hata fırlatırsa bağlantı yokmuş gibi davranır. */
export function mockApi(respond: (url: URL) => FakeResponse) {
  const fetchMock = jest.fn(async (input: string) => {
    const { status = 200, body = {}, delayMs = 0 } = respond(new URL(input));
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return { ok: status < 400, status, json: async () => body };
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

const queryClient = createQueryClient();
afterEach(() => queryClient.clear());

export function renderScreen(screen: ReactElement) {
  return render(
    <QueryClientProvider client={queryClient}>
      <FavoritesProvider>{screen}</FavoritesProvider>
    </QueryClientProvider>,
  );
}
