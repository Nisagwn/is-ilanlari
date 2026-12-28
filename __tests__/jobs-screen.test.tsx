import { act, fireEvent, screen, userEvent } from '@testing-library/react-native';

import JobsScreen from '@/app/(tabs)/index';

import { makeJob, makePage, mockApi, renderScreen } from '../test/helpers';

jest.mock('expo-router', () => {
  const router = { push: jest.fn() };
  return { useRouter: () => router };
});

jest.useFakeTimers();

/** Zamanı küçük adımlarla ilerletir; React her adımda ekranı günceller ve yeni istekleri başlatır. */
async function wait(ms: number) {
  for (let passed = 0; passed < ms; passed += 100) {
    await act(() => jest.advanceTimersByTimeAsync(100));
  }
}

test('eski aramanın cevabı geç gelse de son yazılan aramanın sonucu görünür', async () => {
  mockApi((url) => {
    if (url.pathname === '/api/cities') return { body: ['Ankara'] };
    const search = url.searchParams.get('search');
    if (search === 'mo') return { body: makePage([makeJob(1, 'Eski sonuç')]), delayMs: 2500 };
    if (search === 'mobil') return { body: makePage([makeJob(2, 'Mobil Geliştirici')]), delayMs: 300 };
    return { body: makePage([makeJob(3, 'İlk liste')]) };
  });
  await renderScreen(<JobsScreen />);
  await wait(100);

  await fireEvent.changeText(screen.getByLabelText('İlan ara'), 'mo');
  await wait(500); // "mo" isteği yola çıktı
  await fireEvent.changeText(screen.getByLabelText('İlan ara'), 'mobil');
  expect(screen.queryByText('İlk liste')).toBeNull();
  await wait(1000);
  expect(screen.getByText('Mobil Geliştirici')).toBeOnTheScreen();

  await wait(3000); // "mo" cevabının geleceği an geçti
  expect(screen.getByText('Mobil Geliştirici')).toBeOnTheScreen();
  expect(screen.queryByText('Eski sonuç')).toBeNull();
});

test('arama ve şehir filtresi aynı istekte birlikte gönderilir', async () => {
  const fetchMock = mockApi((url) =>
    url.pathname === '/api/cities' ? { body: ['İzmir'] } : { body: makePage([]) },
  );
  await renderScreen(<JobsScreen />);
  await wait(100);

  await fireEvent.press(screen.getByText('İzmir'));
  await fireEvent.changeText(screen.getByLabelText('İlan ara'), ' test ');
  await wait(1000);

  const lastUrl = new URL(fetchMock.mock.calls.at(-1)![0]);
  expect(lastUrl.searchParams.get('search')).toBe('test');
  expect(lastUrl.searchParams.get('city')).toBe('İzmir');
  expect(screen.getByText('İlan bulunamadı')).toBeOnTheScreen();
});

test('sunucu hata verince "Tekrar dene" listeyi yükler', async () => {
  let isBroken = true;
  mockApi((url) => {
    if (url.pathname === '/api/cities') return { body: [] };
    return isBroken ? { status: 500 } : { body: makePage([makeJob(1, 'Test Uzmanı')]) };
  });
  await renderScreen(<JobsScreen />);
  await wait(2000);
  expect(screen.getByText('Bir şeyler ters gitti')).toBeOnTheScreen();

  isBroken = false;
  await userEvent.press(screen.getByText('Tekrar dene'));
  await wait(100);
  expect(screen.getByText('Test Uzmanı')).toBeOnTheScreen();
});
