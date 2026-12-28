import { hasErrorKind } from '@/api/client';

export function errorMessage(error: unknown): { title: string; description: string } {
  if (hasErrorKind(error, 'network')) {
    return {
      title: 'Bağlantı kurulamadı',
      description: 'İnternet bağlantını kontrol edip tekrar dene. Favorilerin çevrimdışıyken de açılır.',
    };
  }
  return { title: 'Bir şeyler ters gitti', description: 'Sunucu cevap veremedi. Biraz sonra tekrar dene.' };
}
