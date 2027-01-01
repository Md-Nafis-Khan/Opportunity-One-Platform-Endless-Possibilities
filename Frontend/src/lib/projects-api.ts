
import type {
  PaginatedProjects,
  Project,
  ProjectCategoryOption,
  ProjectFilters,
  ProjectSkill,
} from "@/lib/project.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

interface BackendProjectSkill {
  skill?: {
    id: string;
    name: string;
  };
}

interface BackendProject extends Omit<Project, "budgetMin" | "budgetMax" | "skills"> {
  budgetMin: number | string | null;
  budgetMax: number | string | null;
  projectSkills?: BackendProjectSkill[];
}

interface BackendPaginatedProjects {
  data: BackendProject[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function normalizeBudget(value: number | string | null): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeProject(project: BackendProject): Project {
  const skills: ProjectSkill[] = (project.projectSkills ?? [])
    .flatMap((item) => (item.skill ? [item.skill] : []));

  return {
    ...project,
    budgetMin: normalizeBudget(project.budgetMin),
    budgetMax: normalizeBudget(project.budgetMax),
    skills,
  };
}

export async function getProjects(
  filters: ProjectFilters,
): Promise<PaginatedProjects> {
  const params = new URLSearchParams();

  params.set("status", filters.status);
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit));

  if (filters.q?.trim()) {
    params.set("q", filters.q.trim());
  }

  if (filters.pricingType) {
    params.set("pricingType", filters.pricingType);
  }

  if (filters.q) params.set("q", filters.q);
  if (filters.pricingType) params.set("pricingType", filters.pricingType);
  if (filters.category) params.set("category", filters.category);
  if (filters.minBudget !== undefined) {
    params.set("minBudget", String(filters.minBudget));
  }

  if (filters.maxBudget !== undefined) {
    params.set("maxBudget", String(filters.maxBudget));
  }

  const response = await fetch(
    `${API_BASE_URL}/projects?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch projects (${response.status}).`,
    );
  }

  const result =
    (await response.json()) as BackendPaginatedProjects;

  return {
    data: result.data.map(normalizeProject),
    total: result.meta.total,
    page: result.meta.page,
    limit: result.meta.limit,
    totalPages: result.meta.totalPages,
  };
}

export async function getProjectById(id: string): Promise<Project> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch project (${response.status}).`,
    );
  }

  const result = (await response.json()) as BackendProject;

  return normalizeProject(result);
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
