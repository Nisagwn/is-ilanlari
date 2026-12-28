import { API_URL } from './config';

// API'nin bilinen en yavaş cevabı 2,5 saniye; bundan uzun sessizlik bağlantı sorunu sayılır.
const TIMEOUT_MS = 6_000;

/** network: sunucuya ulaşılamadı, closed: ilan yayından kaldırıldı (410). */
export type ApiErrorKind = 'network' | 'closed' | 'notFound' | 'server';

export class ApiError extends Error {
  constructor(readonly kind: ApiErrorKind) {
    super(kind);
    this.name = 'ApiError';
  }
}

export function hasErrorKind(error: unknown, kind: ApiErrorKind): boolean {
  return error instanceof ApiError && error.kind === kind;
}

function kindFromStatus(status: number): ApiErrorKind {
  if (status === 410) return 'closed';
  if (status === 404) return 'notFound';
  return 'server';
}

/** `signal` React Query'den gelir ve sonucu artık beklenmeyen isteği iptal eder. */
export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, TIMEOUT_MS);
  signal?.addEventListener('abort', abort);

  try {
    const response = await fetch(`${API_URL}${path}`, { signal: controller.signal });
    if (!response.ok) throw new ApiError(kindFromStatus(response.status));
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    // fetch yalnızca cevap alınamadığında hata fırlatır: bağlantı yok veya süre doldu.
    throw new ApiError('network');
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}
