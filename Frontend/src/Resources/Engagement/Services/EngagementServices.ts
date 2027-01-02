import {
  EngagementApiInstance,
  type EngagementItem,
} from "../API/EngagementApi";

class EngagementService {
  async getMyEngagements(): Promise<EngagementItem[]> {
    return EngagementApiInstance.getMyEngagements();
  }
}

const EngagementServiceInstance = new EngagementService();

export { EngagementService, EngagementServiceInstance };
