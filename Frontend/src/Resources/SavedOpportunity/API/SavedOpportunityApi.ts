import { getAxios } from "@/config/axios-config";

export type SavedTargetType = "JOB" | "PROJECT";

export type JobOpportunitySummary = {
  id: string;
  title: string;
  status: string;
  jobType: string;
  location: string | null;
  deadline: string | null;
  workMode: string;
  currency: string;
  salaryMin: string | null;
  salaryMax: string | null;
  organizationName: string | null;
};

export type ProjectOpportunitySummary = {
  id: string;
  title: string;
  status: string;
  projectType: string;
  budgetMin: string | null;
  budgetMax: string | null;
  currency: string;
  deadline: string | null;
};

export type OpportunitySummary =
  | JobOpportunitySummary
  | ProjectOpportunitySummary;

export type SavedOpportunityItem = {
  id: string;
  targetType: SavedTargetType;
  targetId: string;
  createdAt: string;
  opportunity: OpportunitySummary | null;
};

export type SavedOpportunityListMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type PaginatedSavedOpportunities = {
  data: SavedOpportunityItem[];
  meta: SavedOpportunityListMeta;
};

export type SavedOpportunityQuery = {
  page?: number;
  limit?: number;
  targetType?: SavedTargetType;
};

export type CreateSavedOpportunityPayload = {
  targetType: SavedTargetType;
  targetId: string;
};

export type RemoveSavedOpportunityResponse = {
  message: string;
};

class SavedOpportunityApi {
  async list(
    params: SavedOpportunityQuery = {},
  ): Promise<PaginatedSavedOpportunities> {
    return getAxios<PaginatedSavedOpportunities>({
      url: "/saved-opportunities",
      params,
      method: "GET",
    });
  }

  async create(
    payload: CreateSavedOpportunityPayload,
  ): Promise<SavedOpportunityItem> {
    return getAxios<SavedOpportunityItem>({
      url: "/saved-opportunities",
      method: "POST",
      data: payload,
    });
  }

  async remove(id: string): Promise<RemoveSavedOpportunityResponse> {
    return getAxios<RemoveSavedOpportunityResponse>({
      url: `/saved-opportunities/${id}`,
      method: "DELETE",
    });
  }
}

const SavedOpportunityApiInstance = new SavedOpportunityApi();

export { SavedOpportunityApi, SavedOpportunityApiInstance };
