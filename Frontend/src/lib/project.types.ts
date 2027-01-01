
export type ProjectStatus =
  | "DRAFT"
  | "OPEN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CLOSED";

export type ProjectPricingType = "FIXED_PRICE" | "HOURLY";

export interface ProjectClient {
  id: string;
  fullName: string;
  image?: string | null;
}

export interface ProjectSkill {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  projectType: ProjectPricingType;
  status: ProjectStatus;
  budgetMin: number | null;
  budgetMax: number | null;
  currency: string;
  deadline?: string | null;
  createdAt: string;
  updatedAt?: string;
  client: ProjectClient;
  skills?: ProjectSkill[];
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
  page: number;
  limit: number;
  status: "OPEN";
}

export interface PaginatedProjects {
  data: Project[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
