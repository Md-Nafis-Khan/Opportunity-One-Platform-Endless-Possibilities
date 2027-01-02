import {
  SavedOpportunityApiInstance,
  type CreateSavedOpportunityPayload,
  type PaginatedSavedOpportunities,
  type RemoveSavedOpportunityResponse,
  type SavedOpportunityItem,
  type SavedOpportunityQuery,
} from "../API/SavedOpportunityApi";

class SavedOpportunityService {
  async list(
    params: SavedOpportunityQuery = {},
  ): Promise<PaginatedSavedOpportunities> {
    return SavedOpportunityApiInstance.list(params);
  }

  async create(
    payload: CreateSavedOpportunityPayload,
  ): Promise<SavedOpportunityItem> {
    return SavedOpportunityApiInstance.create(payload);
  }

  async remove(id: string): Promise<RemoveSavedOpportunityResponse> {
    return SavedOpportunityApiInstance.remove(id);
  }
}

const SavedOpportunityServiceInstance = new SavedOpportunityService();

export { SavedOpportunityService, SavedOpportunityServiceInstance };
