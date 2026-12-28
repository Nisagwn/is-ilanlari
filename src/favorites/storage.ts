import AsyncStorage from '@react-native-async-storage/async-storage';

import type { JobDetail, JobSummary } from '@/api/jobs';

/**
 * Kimlik yerine ilanın kendisi saklanır; favoriler böylece bağlantı yokken de görünür.
 * Listeden eklenen favoride detay alanları, ilan detayı ilk kez alınana kadar yoktur.
 */
export type Favorite = {
  job: JobSummary | JobDetail;
  /** Sunucudan en son öğrenilen durum: ilan yayından kaldırıldı mı? */
  isClosed: boolean;
};

const STORAGE_KEY = 'favorites:v1';

export async function loadFavorites(): Promise<Favorite[]> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : [];
  } catch {
    // Okunamayan kayıt uygulamanın açılmasını engellemesin.
    return [];
  }
}

export function saveFavorites(favorites: Favorite[]): Promise<void> {
  return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}
