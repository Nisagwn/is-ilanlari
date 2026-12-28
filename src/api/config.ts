import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 3000;

/**
 * Sunucu, Expo'yu çalıştıran bilgisayarda açık olduğu için adres Expo'nun
 * bildirdiği bilgisayar adresinden bulunur; böylece emülatörde de gerçek
 * telefonda da elle ayar gerekmez. EXPO_PUBLIC_API_URL verilirse o kullanılır.
 */
function resolveApiUrl(): string {
  const customUrl = process.env.EXPO_PUBLIC_API_URL;
  if (customUrl) return customUrl.replace(/\/+$/, '');

  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:${API_PORT}`;
  }
  // Android emülatöründe localhost, emülatörün kendisidir.
  return `http://${Platform.OS === 'android' ? '10.0.2.2' : 'localhost'}:${API_PORT}`;
}

export const API_URL = resolveApiUrl();
