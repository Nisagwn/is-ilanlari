import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

type Props = { value: string; onChange: (text: string) => void };

export function SearchInput({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={20} color={colors.textMuted} />
      <TextInput
        accessibilityLabel="İlan ara"
        autoCorrect={false}
        onChangeText={onChange}
        placeholder="Pozisyon, şirket veya şehir ara"
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        style={styles.input}
        value={value}
      />
      {value !== '' && (
        <Pressable
          accessibilityLabel="Aramayı temizle"
          accessibilityRole="button"
          hitSlop={spacing.md}
          onPress={() => onChange('')}
        >
          <Ionicons name="close-circle" size={20} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: { flex: 1, minHeight: 48, color: colors.text, fontSize: 16 },
});
