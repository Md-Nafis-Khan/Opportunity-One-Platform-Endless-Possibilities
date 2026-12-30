import type {
  PaginatedProjects,
  Project,
  ProjectCategoryOption,
  ProjectFilters,
  ProjectPricingType,
  ProjectStatus,
} from "@/lib/project.types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5001"
).replace(/\/+$/, "");

const API_PREFIX = /\/api$/i.test(API_BASE_URL) ? "" : "/api";

type ApiSkill = {
  id?: string;
  name?: string;
};

type ApiProject = {
  id: string;
  title: string;
  description: string;
  projectType: ProjectPricingType;
  budgetMin?: string | number | null;
  budgetMax?: string | number | null;
  currency?: string;
  status?: ProjectStatus;
  deadline?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  client?: {
    id?: string;
    fullName?: string;
    email?: string;
  } | null;
  skills?: ApiSkill[];
  projectSkills?: Array<{
    skill?: ApiSkill | null;
  }>;
};

type ApiPaginatedProjects = {
  data?: ApiProject[];
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  message?: string | string[];
};

function toNumber(value: string | number | null | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeProject(project: ApiProject): Project {
  const skills = (project.skills ?? project.projectSkills?.map((item) => item.skill) ?? [])
    .filter((skill): skill is ApiSkill & { id: string; name: string } =>
      Boolean(skill?.id && skill?.name),
    )
    .map((skill) => ({ id: skill.id, name: skill.name }));

  return {
    id: project.id,
    title: project.title,
    description: project.description,
    projectType: project.projectType,
    budgetMin: toNumber(project.budgetMin),
    budgetMax: toNumber(project.budgetMax),
    currency: project.currency ?? "BDT",
    status: project.status ?? "OPEN",
    deadline: project.deadline ?? null,
    createdAt: project.createdAt ?? null,
    updatedAt: project.updatedAt ?? null,
    skills,
    client: {
      id: project.client?.id ?? "",
      fullName:
        project.client?.fullName ?? project.client?.email ?? "Unknown client",
    },
  };
}

export async function getProjects(
  filters: ProjectFilters = {},
): Promise<PaginatedProjects> {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.pricingType) params.set("pricingType", filters.pricingType);
  if (filters.category) params.set("category", filters.category);
  if (filters.minBudget !== undefined) {
    params.set("minBudget", String(filters.minBudget));
  }
  if (filters.maxBudget !== undefined) {
    params.set("maxBudget", String(filters.maxBudget));
  }
  if (filters.status) params.set("status", filters.status);
  if (filters.page !== undefined) params.set("page", String(filters.page));
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));

  const query = params.toString();
  const response = await fetch(
    `${API_BASE_URL}${API_PREFIX}/projects${query ? `?${query}` : ""}`,
    { headers: { Accept: "application/json" } },
  );

  if (!response.ok) {
    let message = "Unable to load projects. Please try again.";

    try {
      const body = (await response.json()) as ApiPaginatedProjects;
      if (Array.isArray(body.message)) {
        message = body.message.join(" ");
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // Keep the generic message when the error body is not JSON.
    }

    throw new Error(message);
  }

  const body = (await response.json()) as ApiPaginatedProjects;
  const data = Array.isArray(body.data) ? body.data.map(normalizeProject) : [];
  const total = toNumber(body.meta?.total ?? body.total ?? data.length);
  const page = toNumber(body.meta?.page ?? body.page ?? filters.page ?? 1);
  const limit = toNumber(body.meta?.limit ?? body.limit ?? filters.limit ?? 10);
  const totalPages = toNumber(
    body.meta?.totalPages ??
      body.totalPages ??
      (limit > 0 ? Math.ceil(total / limit) : 0),
  );

  return { data, total, page, limit, totalPages };
}

export async function getProjectCategories(): Promise<ProjectCategoryOption[]> {
  const response = await fetch(
    `${API_BASE_URL}${API_PREFIX}/projects/categories`,
    { headers: { Accept: "application/json" } },
  );

  if (!response.ok) return [];

  const body = (await response.json()) as unknown;
  const payload =
    typeof body === "object" && body !== null && "data" in body
      ? (body as { data: unknown }).data
      : body;

  if (typeof payload !== "object" || payload === null) return [];
  const rawCategories = (payload as { categories?: unknown }).categories;
  if (!Array.isArray(rawCategories)) return [];

  return rawCategories.filter(
    (item): item is ProjectCategoryOption =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as ProjectCategoryOption).key === "string" &&
      typeof (item as ProjectCategoryOption).label === "string" &&
      typeof (item as ProjectCategoryOption).count === "number",
  );
}
