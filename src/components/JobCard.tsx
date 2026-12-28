import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { JobSummary } from '@/api/jobs';
import { colors, radius, spacing } from '@/theme';
import { formatSalary } from '@/utils/format';

type Props = {
  job: JobSummary;
  onPress: (id: number) => void;
};

/** memo: yeni sayfa yüklendiğinde ekrandaki kartlar yeniden çizilmesin. */
export const JobCard = memo(function JobCard({ job, onPress }: Props) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPress(job.id)}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        <Text numberOfLines={2} style={styles.title}>
          {job.title}
        </Text>
        <Text style={styles.company}>{job.company}</Text>
        <Text style={styles.meta}>
          {job.city} · {job.workType}
        </Text>
        {job.salaryRange && <Text style={styles.salary}>{formatSalary(job.salaryRange)}</Text>}
      </Pressable>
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
  content: { flex: 1, padding: spacing.lg, gap: spacing.xs },
  pressed: { opacity: 0.6 },
  title: { color: colors.text, fontSize: 17, lineHeight: 23, fontWeight: '700' },
  company: { color: colors.text, fontSize: 15 },
  meta: { color: colors.textMuted, fontSize: 14 },
  salary: { marginTop: spacing.xs, color: colors.primary, fontSize: 15, fontWeight: '600' },
});
