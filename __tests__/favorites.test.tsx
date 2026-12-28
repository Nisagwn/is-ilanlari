import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import JobsScreen from '@/app/(tabs)/index';
import FavoritesScreen from '@/app/(tabs)/favorites';

import { makeJob, makePage, mockApi, renderScreen } from '../test/helpers';

jest.mock('expo-router', () => {
  const router = { push: jest.fn() };
  return { useRouter: () => router };
});

beforeEach(() => AsyncStorage.clear());

function mockOffline() {
  mockApi(() => {
    throw new TypeError('Network request failed');
  });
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
  await AsyncStorage.setItem(
    'favorites:v1',
    JSON.stringify([{ job: makeJob(7, 'Veri Analisti'), isClosed: false }]),
  );
  mockOffline();
  await renderScreen(<FavoritesScreen />);

  await fireEvent.press(await screen.findByLabelText('Favorilerden çıkar'));

  expect(screen.getByText('Henüz favorin yok')).toBeOnTheScreen();
  await waitFor(async () => expect(await AsyncStorage.getItem('favorites:v1')).toBe('[]'));
});
