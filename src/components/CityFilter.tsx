import { useQuery } from '@tanstack/react-query';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { fetchCities } from '@/api/jobs';
import { colors, radius, spacing } from '@/theme';

type Props = { value: string | null; onChange: (city: string | null) => void };

export function CityFilter({ value, onChange }: Props) {
  const {
    data: cities,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['cities'],
    queryFn: ({ signal }) => fetchCities(signal),
    staleTime: Infinity,
  });

  return (
    <ScrollView
      horizontal
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <Chip label="Tüm şehirler" isSelected={value === null} onPress={() => onChange(null)} />
      {cities?.map((city) => (
        <Chip key={city} label={city} isSelected={value === city} onPress={() => onChange(city)} />
      ))}
      {isError && (
        <Chip label="Şehirler yüklenemedi, tekrar dene" isSelected={false} onPress={() => refetch()} />
      )}
    </ScrollView>
  );
}

type ChipProps = { label: string; isSelected: boolean; onPress: () => void };

function Chip({ label, isSelected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      hitSlop={{ top: spacing.xs, bottom: spacing.xs }}
      onPress={onPress}
      style={[styles.chip, isSelected && styles.chipSelected]}
    >
      <Text style={[styles.chipLabel, isSelected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  content: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
  chipLabel: { color: colors.text, fontSize: 14 },
  chipLabelSelected: { color: colors.surface, fontWeight: '600' },
});
