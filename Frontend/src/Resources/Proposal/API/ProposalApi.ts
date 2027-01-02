import { getAxios } from "@/config/axios-config";

export type ProposalStatus =
  | "SUBMITTED"
  | "ACCEPTED"
  | "DECLINED"
  | "WITHDRAWN";

export type ProposalItem = {
  id: string;
  coverLetter: string;
  proposedAmount: string;
  proposedRate: string | null;
  status: ProposalStatus;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    title: string;
    projectType?: string;
    status?: string;
    currency?: string;
    deadline?: string | null;
    client: {
      id: string;
      fullName: string;
      email?: string;
    };
  };
  freelancer: {
    id: string;
    fullName: string;
    email?: string;
  };
};

class ProposalApi {
  async getMyProposals(): Promise<ProposalItem[]> {
    return getAxios<ProposalItem[]>({
      url: "/proposals/me",
      method: "GET",
    });
  }
}

const ProposalApiInstance = new ProposalApi();

export { ProposalApi, ProposalApiInstance };
