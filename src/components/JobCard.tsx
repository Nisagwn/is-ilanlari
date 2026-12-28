import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { JobSummary } from '@/api/jobs';
import { colors, radius, spacing } from '@/theme';
import { formatSalary } from '@/utils/format';

import { FavoriteButton } from './FavoriteButton';

type Props = {
  job: JobSummary;
  isFavorite: boolean;
  isClosed?: boolean;
  onPress: (id: number) => void;
  onToggleFavorite: (job: JobSummary) => void;
};

/** memo: yeni sayfa yüklenince veya bir favori değişince diğer kartlar yeniden çizilmesin. */
export const JobCard = memo(function JobCard({
  job,
  isFavorite,
  isClosed = false,
  onPress,
  onToggleFavorite,
}: Props) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPress(job.id)}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        {isClosed && <Text style={styles.closed}>Yayından kaldırıldı</Text>}
        <Text numberOfLines={2} style={styles.title}>
          {job.title}
        </Text>
        <Text style={styles.company}>{job.company}</Text>
        <Text style={styles.meta}>
          {job.city} · {job.workType}
        </Text>
        {job.salaryRange && <Text style={styles.salary}>{formatSalary(job.salaryRange)}</Text>}
      </Pressable>
      <FavoriteButton isFavorite={isFavorite} onPress={() => onToggleFavorite(job)} />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  content: { flex: 1, padding: spacing.lg, paddingRight: 0, gap: spacing.xs },
  pressed: { opacity: 0.6 },
  closed: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.warningSoft,
    color: colors.warning,
    fontSize: 13,
    fontWeight: '600',
  },
  title: { color: colors.text, fontSize: 17, lineHeight: 23, fontWeight: '700' },
  company: { color: colors.text, fontSize: 15 },
  meta: { color: colors.textMuted, fontSize: 14 },
  salary: { marginTop: spacing.xs, color: colors.primary, fontSize: 15, fontWeight: '600' },
});
