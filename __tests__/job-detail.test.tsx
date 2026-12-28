import AsyncStorage from '@react-native-async-storage/async-storage';
import { screen } from '@testing-library/react-native';

import JobDetailScreen from '@/app/jobs/[id]';

import { makeDetail, mockApi, renderScreen } from '../test/helpers';

jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: '7' }),
}));

beforeEach(() => AsyncStorage.clear());

test('favori olmayan ilan yayından kaldırıldıysa bu açıkça yazılır', async () => {
  mockApi(() => ({ status: 410 }));
  await renderScreen(<JobDetailScreen />);
  expect(await screen.findByText('Bu ilan yayından kaldırıldı')).toBeOnTheScreen();
});

test('kaydedilmiş favorinin detayı bağlantı yokken açılır', async () => {
  await AsyncStorage.setItem(
    'favorites:v1',
    JSON.stringify([{ job: makeDetail(7, 'Veri Analisti'), isClosed: false }]),
  );
  mockApi(() => {
    throw new TypeError('Network request failed');
  });
  await renderScreen(<JobDetailScreen />);

  expect(await screen.findByText(/İlan güncellenemedi/)).toBeOnTheScreen();
  expect(screen.getByText('Veri Analisti açıklaması')).toBeOnTheScreen();
});
