export type ProjectPricingType = "FIXED_PRICE" | "HOURLY";

export type ProjectStatus =
  | "DRAFT"
  | "OPEN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CLOSED";

export interface ProjectSkill {
  id: string;
  name: string;
}

export interface ProjectClient {
  id: string;
  fullName: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  projectType: ProjectPricingType;
  budgetMin: number;
  budgetMax: number;
  currency: string;
  status: ProjectStatus;
  deadline?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  skills: ProjectSkill[];
  client: ProjectClient;
}

export interface ProjectCategoryOption {
  key: string;
  label: string;
  count: number;
}

export interface ProjectCategoriesResponse {
  total: number;
  categories: ProjectCategoryOption[];
}

export interface ProjectFilters {
  q?: string;
  pricingType?: ProjectPricingType;
  category?: string;
  minBudget?: number;
  maxBudget?: number;
  page?: number;
  limit?: number;
  status?: ProjectStatus;
}

export interface PaginatedProjects {
  data: Project[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
