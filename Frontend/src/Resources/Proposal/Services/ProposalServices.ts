import {
  ProposalApiInstance,
  type ProposalItem,
} from "../API/ProposalApi";

class ProposalService {
  async getMyProposals(): Promise<ProposalItem[]> {
    return ProposalApiInstance.getMyProposals();
  }
}

const ProposalServiceInstance = new ProposalService();

export { ProposalService, ProposalServiceInstance };
