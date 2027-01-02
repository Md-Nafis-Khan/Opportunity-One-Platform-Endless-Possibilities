import { getAxios } from "@/config/axios-config";
import type { OrganizationItem } from "@/Resources/Organization/API/OrganizationApi";

export type JobType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP"
  | "TEMPORARY"
  | "REMOTE";

export type JobStatus = "DRAFT" | "OPEN" | "CLOSED";
export type WorkMode = "ON_SITE" | "HYBRID" | "REMOTE";
export type SalaryPeriod = "HOUR" | "DAY" | "MONTH" | "YEAR";

/**
 * GET /jobs/mine returns raw `j.*` rows from SQL, so column names are
 * snake_case database names.
 */
export type MyJobRow = {
  id: string;
  organization_id?: string;
  title: string;
  description?: string;
  job_type?: string;
  location?: string | null;
  status: string;
  deadline?: string | null;
  work_mode?: string;
  salary_min?: string | number | null;
  salary_max?: string | number | null;
  currency?: string;
  salary_period?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
};

export type JobItem = {
  id: string;
  organizationId: string;
  organization?: OrganizationItem;
  title: string;
  description: string;
  jobType: JobType;
  location: string | null;
  status: JobStatus;
  deadline: string | null;
  workMode: WorkMode;
  salaryMin: string | number | null;
  salaryMax: string | number | null;
  currency: string;
  salaryPeriod: SalaryPeriod;
  createdAt: string;
  updatedAt?: string;
};

export type JobsListResponse = {
  data: JobItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type JobsQuery = {
  page?: number;
  limit?: number;
  jobType?: JobType;
  location?: string;
  search?: string;
  q?: string;
  organizationId?: string;
};

export type CreateJobPayload = {
  organizationId: string;
  title: string;
  description: string;
  jobType: JobType;
  location: string;
  status?: "DRAFT" | "OPEN";
  deadline?: string;
  workMode?: WorkMode;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  salaryPeriod?: SalaryPeriod;
};

export type UpdateJobPayload = Partial<
  Omit<CreateJobPayload, "organizationId" | "status">
>;

export function normalizeMyJobRow(row: MyJobRow): JobItem {
  return {
    id: String(row.id),
    organizationId: String(row.organization_id ?? row.organizationId ?? ""),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    jobType: (row.job_type ?? row.jobType ?? "FULL_TIME") as JobType,
    location: (row.location ?? null) as string | null,
    status: (row.status ?? "DRAFT") as JobStatus,
    deadline: (row.deadline ?? null) as string | null,
    workMode: (row.work_mode ?? row.workMode ?? "ON_SITE") as WorkMode,
    salaryMin: (row.salary_min ?? row.salaryMin ?? null) as string | number | null,
    salaryMax: (row.salary_max ?? row.salaryMax ?? null) as string | number | null,
    currency: String(row.currency ?? "BDT"),
    salaryPeriod: (row.salary_period ?? row.salaryPeriod ?? "MONTH") as SalaryPeriod,
    createdAt: String(row.created_at ?? row.createdAt ?? ""),
    updatedAt: (row.updated_at ?? row.updatedAt) as string | undefined,
  };
}

class JobApi {
  async list(params: JobsQuery = {}): Promise<JobsListResponse> {
    return getAxios<JobsListResponse>({
      url: "/jobs",
      params,
      method: "GET",
    });
  }

  async getById(id: string): Promise<JobItem> {
    return getAxios<JobItem>({
      url: `/jobs/${id}`,
      method: "GET",
    });
  }

  async getMyJobs(): Promise<MyJobRow[]> {
    return getAxios<MyJobRow[]>({
      url: "/jobs/mine",
      method: "GET",
    });
  }

  async create(payload: CreateJobPayload): Promise<JobItem> {
    return getAxios<JobItem>({
      url: "/jobs",
      method: "POST",
      data: payload,
    });
  }

  async update(id: string, payload: UpdateJobPayload): Promise<JobItem> {
    return getAxios<JobItem>({
      url: `/jobs/${id}`,
      method: "PATCH",
      data: payload,
    });
  }

  async publish(id: string): Promise<JobItem> {
    return getAxios<JobItem>({
      url: `/jobs/${id}/publish`,
      method: "PATCH",
    });
  }

  async close(id: string): Promise<JobItem> {
    return getAxios<JobItem>({
      url: `/jobs/${id}/close`,
      method: "PATCH",
    });
  }

  async remove(id: string): Promise<{ message?: string }> {
    return getAxios<{ message?: string }>({
      url: `/jobs/${id}`,
      method: "DELETE",
    });
  }
}

const JobApiInstance = new JobApi();

export { JobApi, JobApiInstance };
