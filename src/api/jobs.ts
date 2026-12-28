import { getJson } from './client';

export type SalaryRange = { min: number; max: number };

/** Liste cevabındaki ilan; açıklama ve aranan nitelikler yalnızca detayda gelir. */
export type JobSummary = {
  id: number;
  title: string;
  company: string;
  city: string;
  workType: string;
  postedAt: string;
  salaryRange: SalaryRange | null;
};

export type JobDetail = JobSummary & {
  description: string;
  requirements: string[];
};

export type JobPage = {
  items: JobSummary[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasNext: boolean;
};

export type JobFilters = { search: string; city: string | null };

const PAGE_SIZE = 20;

export function fetchJobs(filters: JobFilters, page: number, signal?: AbortSignal) {
  const params = [`page=${page}`, `pageSize=${PAGE_SIZE}`];
  if (filters.search) params.push(`search=${encodeURIComponent(filters.search)}`);
  if (filters.city) params.push(`city=${encodeURIComponent(filters.city)}`);
  return getJson<JobPage>(`/api/jobs?${params.join('&')}`, signal);
}

export function fetchJob(id: number, signal?: AbortSignal) {
  return getJson<JobDetail>(`/api/jobs/${id}`, signal);
}

export function fetchCities(signal?: AbortSignal) {
  return getJson<string[]>('/api/cities', signal);
}
