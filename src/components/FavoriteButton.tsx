import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';

import { colors } from '@/theme';

type Props = { isFavorite: boolean; onPress: () => void };

export function FavoriteButton({ isFavorite, onPress }: Props) {
  return (
    <Pressable
      accessibilityLabel={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Ionicons
        name={isFavorite ? 'heart' : 'heart-outline'}
        size={24}
        color={isFavorite ? colors.favorite : colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
});
