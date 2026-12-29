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

export type HomeBoardData = {
  stats: HomeBoardStats;
  latestJobs: JobSummary[] | null;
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

export async function getHomeBoardData(): Promise<HomeBoardData> {
  const [jobsBody, projectsBody, organizationsBody] = await Promise.all([
    fetchJson(`/jobs?page=1&limit=${LATEST_JOB_LIMIT}`),
    fetchJson("/projects?page=1&limit=1&status=OPEN"),
    fetchJson("/organizations?page=1&limit=1"),
  ]);

  return {
    stats: {
      openJobs: jobsBody ? readTotal(jobsBody) : null,
      openBriefs: readTotal(projectsBody),
      organizations: readTotal(organizationsBody),
    },
    latestJobs: jobsBody ? parseLatestJobs(jobsBody) : null,
  };
}

export function formatBoardCount(value: number | null): string {
  return value === null ? "—" : value.toLocaleString("en-US");
}
