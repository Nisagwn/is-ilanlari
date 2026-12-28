import type { SalaryRange } from '@/api/jobs';

/** API para birimini belirtmiyor; ilanlar Türkiye'de olduğu için TL kabul edildi. */
export function formatSalary({ min, max }: SalaryRange): string {
  return `${min.toLocaleString('tr-TR')} – ${max.toLocaleString('tr-TR')} ₺`;
}

/** "2026-12-23" → "23 Aralık 2026". Saat dilimi yüzünden gün kaymasın diye UTC kullanılır. */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
