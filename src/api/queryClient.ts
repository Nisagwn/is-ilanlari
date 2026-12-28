import { QueryClient } from '@tanstack/react-query';

import { hasErrorKind } from './client';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // API yaklaşık her 10 istekten birinde geçici hata veriyor; bir kez sessizce
        // yeniden denemek çoğunu gizler. Bağlantı yoksa veya ilan kapalıysa beklemenin anlamı yok.
        retry: (failureCount, error) => failureCount < 1 && hasErrorKind(error, 'server'),
        retryDelay: 500,
      },
    },
  });
}
