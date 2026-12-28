import { StyleSheet, Text, View } from 'react-native';

import type { JobDetail, JobSummary } from '@/api/jobs';
import { colors, radius, spacing } from '@/theme';
import { formatDate, formatSalary } from '@/utils/format';

type Props = {
  job: JobSummary | JobDetail;
  /** Detay alanları elde yokken açıklamanın yerine yazılır. */
  missingDetailText: string;
};

export function JobInfo({ job, missingDetailText }: Props) {
  return (
    <>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>
          {job.title}
        </Text>
        <Text style={styles.company}>{job.company}</Text>
      </View>

      <View style={styles.facts}>
        <Fact label="Şehir" value={job.city} />
        <Fact label="Çalışma şekli" value={job.workType} />
        <Fact
          label="Maaş aralığı"
          value={job.salaryRange ? formatSalary(job.salaryRange) : 'Belirtilmemiş'}
        />
        <Fact label="Yayın tarihi" value={formatDate(job.postedAt)} />
      </View>

      {'description' in job ? (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>İlan açıklaması</Text>
            <Text style={styles.body}>{job.description}</Text>
          </View>
          {job.requirements.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Aranan nitelikler</Text>
              {job.requirements.map((requirement) => (
                <Text key={requirement} style={styles.body}>
                  • {requirement}
                </Text>
              ))}
            </View>
          )}
        </>
      ) : (
        <Text style={styles.missingDetail}>{missingDetailText}</Text>
      )}
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { gap: spacing.xs },
  title: { color: colors.text, fontSize: 24, lineHeight: 31, fontWeight: '700' },
  company: { color: colors.textMuted, fontSize: 17 },
  facts: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.lg },
  factLabel: { color: colors.textMuted, fontSize: 15 },
  factValue: { flexShrink: 1, color: colors.text, fontSize: 15, fontWeight: '600', textAlign: 'right' },
  section: { gap: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  missingDetail: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
});
