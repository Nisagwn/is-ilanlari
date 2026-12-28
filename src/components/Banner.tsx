import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

type Props = { message: string; onRetry?: () => void };

/** Ekranda gösterilecek içerik varken oluşan sorunlar için: içeriği kapatmaz, üstünde durur. */
export function Banner({ message, onRetry }: Props) {
  return (
    <View accessibilityRole="alert" style={styles.banner}>
      <Text style={styles.message}>{message}</Text>
      {onRetry && (
        <Pressable accessibilityRole="button" hitSlop={spacing.md} onPress={() => onRetry()}>
          <Text style={styles.action}>Tekrar dene</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.warningSoft,
  },
  message: { flex: 1, color: colors.warning, fontSize: 14, lineHeight: 20 },
  action: { color: colors.warning, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
});
