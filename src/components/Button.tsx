import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing } from '@/theme';

type Props = { label: string; onPress: () => void };

export function Button({ label, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      // Dokunma olayı refetch gibi seçenek alan fonksiyonlara argüman olarak gitmesin.
      onPress={() => onPress()}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  pressed: { opacity: 0.8 },
  label: { color: colors.surface, fontSize: 16, fontWeight: '600', textAlign: 'center' },
});
