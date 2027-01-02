import { getAxios } from "@/config/axios-config";

export type EngagementStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";

export type EngagementItem = {
  id: string;
  projectId: string;
  proposalId: string | null;
  clientUserId: string;
  freelancerUserId: string;
  status: EngagementStatus;
  agreedTerms: string | null;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

class EngagementApi {
  async getMyEngagements(): Promise<EngagementItem[]> {
    return getAxios<EngagementItem[]>({
      url: "/engagements",
      method: "GET",
    });
  }
}

const EngagementApiInstance = new EngagementApi();

export { EngagementApi, EngagementApiInstance };
