export type HomeBoardStats = {
  openJobs: number | null;
  openBriefs: number | null;
  organizations: number | null;
};

export type JobSummary = {
  id: string;
  title: string;
  description: string | null;
  organizationName: string;
  location: string;
  jobType: string;
  workMode: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string | null;
  salaryPeriod: string | null;
  createdAt: string | null;
  deadline: string | null;
};

export type BrowseCategory = {
  key: string;
  label: string;
  count: number;
};

export type HomeBoardData = {
  stats: HomeBoardStats;
  latestJobs: JobSummary[] | null;
  categories: BrowseCategory[] | null;
};

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5001"
).replace(/\/+$/, "");

const API_PREFIX = /\/api$/i.test(API_BASE_URL) ? "" : "/api";

const LATEST_JOB_LIMIT = 6;

type ApiJob = {
  id?: unknown;
  title?: unknown;
  description?: unknown;
  jobType?: unknown;
  workMode?: unknown;
  salaryMin?: unknown;
  salaryMax?: unknown;
  currency?: unknown;
  salaryPeriod?: unknown;
  location?: unknown;
  createdAt?: unknown;
  deadline?: unknown;
  organization?: { name?: unknown } | null;
};

type ApiCategory = {
  key?: unknown;
  label?: unknown;
  count?: unknown;
};

function parseCount(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return null;
  }

  return Math.trunc(value);
}

function parseAmount(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
    return value;
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  }
  return null;
}

function parseOptionalText(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function parseDate(value: unknown): string | null {
  return typeof value === "string" && !Number.isNaN(Date.parse(value))
    ? value
    : null;
}

function readTotal(body: unknown): number | null {
  if (typeof body !== "object" || body === null) return null;
  const record = body as Record<string, unknown>;

  const direct = parseCount(record.total);
  if (direct !== null) return direct;

  const meta = record.meta;
  if (typeof meta === "object" && meta !== null) {
    return parseCount((meta as Record<string, unknown>).total);
  }

  return null;
}

function parseJob(value: unknown): JobSummary | null {
  if (typeof value !== "object" || value === null) return null;
  const job = value as ApiJob;

  if (typeof job.id !== "string" || typeof job.title !== "string") {
    return null;
  }

  const organization = job.organization;
  const organizationName =
    typeof organization === "object" &&
    organization !== null &&
    typeof organization.name === "string" &&
    organization.name.trim()
      ? organization.name.trim()
      : "Organization";

  return {
    id: job.id,
    title: job.title,
    description: parseOptionalText(job.description),
    organizationName,
    location:
      typeof job.location === "string" && job.location.trim()
        ? job.location.trim()
        : "Location not specified",
    jobType:
      typeof job.jobType === "string" && job.jobType.trim()
        ? job.jobType.trim()
        : "JOB",
    workMode: parseOptionalText(job.workMode),
    salaryMin: parseAmount(job.salaryMin),
    salaryMax: parseAmount(job.salaryMax),
    currency: parseOptionalText(job.currency),
    salaryPeriod: parseOptionalText(job.salaryPeriod),
    createdAt: parseDate(job.createdAt),
    deadline: parseDate(job.deadline),
  };
}

function parseCategory(value: unknown): BrowseCategory | null {
  if (typeof value !== "object" || value === null) return null;
  const category = value as ApiCategory;
  const key = parseOptionalText(category.key);
  const label = parseOptionalText(category.label);
  const count = parseCount(category.count);

  if (!key || !label || count === null) return null;
  return { key, label, count };
}

async function fetchJson(path: string): Promise<unknown | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

function parseLatestJobs(body: unknown): JobSummary[] | null {
  if (typeof body !== "object" || body === null) return null;
  const data = (body as Record<string, unknown>).data;
  if (!Array.isArray(data)) return null;

  const jobs = data.map(parseJob);
  if (jobs.some((job) => job === null)) return null;

  return (jobs as JobSummary[]).slice(0, LATEST_JOB_LIMIT);
}

type CategoryPayload = {
  total: number;
  categories: BrowseCategory[];
};

function parseCategories(body: unknown): CategoryPayload | null {
  if (typeof body !== "object" || body === null) return null;
  const record = body as Record<string, unknown>;
  const payload =
    typeof record.data === "object" && record.data !== null
      ? (record.data as Record<string, unknown>)
      : record;

  const total = parseCount(payload.total);
  const rawCategories = payload.categories;
  if (total === null || !Array.isArray(rawCategories)) return null;

  const categories = rawCategories.map(parseCategory);
  if (categories.some((category) => category === null)) return null;

  return { total, categories: categories as BrowseCategory[] };
}

export async function getHomeBoardData(): Promise<HomeBoardData> {
  const [jobsBody, categoriesBody, organizationsBody] = await Promise.all([
    fetchJson(`/jobs?page=1&limit=${LATEST_JOB_LIMIT}`),
    fetchJson("/projects/categories"),
    fetchJson("/organizations?page=1&limit=1"),
  ]);

  const categories = categoriesBody ? parseCategories(categoriesBody) : null;

  return {
    stats: {
      openJobs: jobsBody ? readTotal(jobsBody) : null,
      openBriefs: categories ? categories.total : null,
      organizations: readTotal(organizationsBody),
    },
    latestJobs: jobsBody ? parseLatestJobs(jobsBody) : null,
    categories: categories ? categories.categories : null,
  };
}

export function formatBoardCount(value: number | null): string {
  return value === null ? "—" : value.toLocaleString("en-US");
}
