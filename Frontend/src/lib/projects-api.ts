
import type {
  PaginatedProjects,
  Project,
  ProjectFilters,
} from "@/lib/project.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

export async function getProjects(
  filters: ProjectFilters,
): Promise<PaginatedProjects> {
  const params = new URLSearchParams();

  params.set("status", "OPEN");
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit));

  if (filters.q?.trim()) {
    params.set("q", filters.q.trim());
  }

  if (filters.pricingType) {
    params.set("pricingType", filters.pricingType);
  }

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

  return (await response.json()) as PaginatedProjects;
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

  return (await response.json()) as Project;
}
