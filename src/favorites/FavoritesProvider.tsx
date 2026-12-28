import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Alert } from 'react-native';

import type { JobDetail, JobSummary } from '@/api/jobs';

import { type Favorite, loadFavorites, saveFavorites } from './storage';

type FavoritesContextValue = {
  favorites: Favorite[];
  toggleFavorite: (job: JobSummary | JobDetail) => void;
  /** Kayıtlı favoriyi sunucudan gelen bilgiyle günceller; ilan favori değilse bir şey yapmaz. */
  updateFavorite: (id: number, changes: Partial<Favorite>) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: PropsWithChildren) {
  // null: telefondaki kayıt henüz okunmadı.
  const [favorites, setFavorites] = useState<Favorite[] | null>(null);

  useEffect(() => {
    loadFavorites().then(setFavorites);
  }, []);

  useEffect(() => {
    if (!favorites) return;
    saveFavorites(favorites).catch(() => {
      Alert.alert('Favoriler kaydedilemedi', 'Uygulamayı kapatırsan son değişikliğin kaybolabilir.');
    });
  }, [favorites]);

  const toggleFavorite = useCallback((job: JobSummary | JobDetail) => {
    setFavorites((current) => {
      if (!current) return current;
      const others = current.filter((favorite) => favorite.job.id !== job.id);
      const wasFavorite = others.length < current.length;
      return wasFavorite ? others : [{ job, isClosed: false }, ...current];
    });
  }, []);

  const updateFavorite = useCallback((id: number, changes: Partial<Favorite>) => {
    setFavorites((current) => {
      if (!current?.some((favorite) => favorite.job.id === id)) return current;
      return current.map((favorite) => (favorite.job.id === id ? { ...favorite, ...changes } : favorite));
    });
  }, []);

  const value = useMemo(
    () => favorites && { favorites, toggleFavorite, updateFavorite },
    [favorites, toggleFavorite, updateFavorite],
  );

  // Kayıt okunmadan yapılan bir değişiklik eski favorileri ezerdi; okuma çok kısa sürdüğü için beklenir.
  if (!value) return null;
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const value = useContext(FavoritesContext);
  if (!value) throw new Error('useFavorites yalnızca FavoritesProvider içinde kullanılabilir.');
  return value;
}
