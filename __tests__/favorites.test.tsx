import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import JobsScreen from '@/app/(tabs)/index';
import FavoritesScreen from '@/app/(tabs)/favorites';

import { makeDetail, makeJob, makePage, mockApi, renderScreen } from '../test/helpers';

jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual('react');
  const router = { push: jest.fn() };
  return { useRouter: () => router, useFocusEffect: useEffect };
});

beforeEach(() => AsyncStorage.clear());

function mockOffline() {
  mockApi(() => {
    throw new TypeError('Network request failed');
  });
}

function saveFavorite() {
  return AsyncStorage.setItem(
    'favorites:v1',
    JSON.stringify([{ job: makeJob(7, 'Veri Analisti'), isClosed: false }]),
  );
}

test('listeden eklenen favori, uygulama bağlantısız yeniden açılınca da görünür', async () => {
  mockApi((url) => ({ body: url.pathname === '/api/cities' ? [] : makePage([makeJob(7, 'Veri Analisti')]) }));
  const app = await renderScreen(<JobsScreen />);
  await fireEvent.press(await screen.findByLabelText('Favorilere ekle'));
  expect(screen.getByLabelText('Favorilerden çıkar')).toBeOnTheScreen();
  await app.unmount();

  mockOffline();
  await renderScreen(<FavoritesScreen />);
  expect(await screen.findByText('Veri Analisti')).toBeOnTheScreen();
});

test('favorilerden çıkarılan ilan telefondan da silinir', async () => {
  await saveFavorite();
  mockOffline();
  await renderScreen(<FavoritesScreen />);

  await fireEvent.press(await screen.findByLabelText('Favorilerden çıkar'));

  expect(screen.getByText('Henüz favorin yok')).toBeOnTheScreen();
  await waitFor(async () => expect(await AsyncStorage.getItem('favorites:v1')).toBe('[]'));
});

test('yayından kaldırılan favori silinmez, işaretlenir ve bu bilgi bağlantı yokken de korunur', async () => {
  await saveFavorite();
  mockApi(() => ({ status: 410 }));
  const app = await renderScreen(<FavoritesScreen />);
  expect(await screen.findByText('Yayından kaldırıldı')).toBeOnTheScreen();
  await app.unmount();

  mockOffline();
  await renderScreen(<FavoritesScreen />);
  expect(await screen.findByText(/Bağlantı yok/)).toBeOnTheScreen();
  expect(screen.getByText('Veri Analisti')).toBeOnTheScreen();
  expect(screen.getByText('Yayından kaldırıldı')).toBeOnTheScreen();
});

test('favoriler güncellenince ilanın açıklaması da telefona kaydedilir', async () => {
  await saveFavorite();
  mockApi(() => ({ body: makeDetail(7, 'Veri Analisti') }));
  await renderScreen(<FavoritesScreen />);

  await waitFor(async () =>
    expect(await AsyncStorage.getItem('favorites:v1')).toContain('Veri Analisti açıklaması'),
  );
});
