import {
  OrganizationApiInstance,
  type CreateOrganizationPayload,
  type OrganizationItem,
  type OrganizationsListResponse,
  type OrganizationVerificationRequest,
  type UpdateOrganizationPayload,
} from "../API/OrganizationApi";

class OrganizationService {
  list(params: { page?: number; limit?: number } = {}): Promise<OrganizationsListResponse> {
    return OrganizationApiInstance.list(params);
  }

  getById(id: string): Promise<OrganizationItem> {
    return OrganizationApiInstance.getById(id);
  }

  create(payload: CreateOrganizationPayload): Promise<OrganizationItem> {
    return OrganizationApiInstance.create(payload);
  }

  update(id: string, payload: UpdateOrganizationPayload): Promise<OrganizationItem> {
    return OrganizationApiInstance.update(id, payload);
  }

  remove(id: string): Promise<{ message?: string }> {
    return OrganizationApiInstance.remove(id);
  }

  addMember(id: string, userId: string): Promise<unknown> {
    return OrganizationApiInstance.addMember(id, userId);
  }

  removeMember(id: string, userId: string): Promise<unknown> {
    return OrganizationApiInstance.removeMember(id, userId);
  }

  requestVerification(id: string): Promise<OrganizationVerificationRequest> {
    return OrganizationApiInstance.requestVerification(id);
  }

  getVerification(id: string): Promise<OrganizationVerificationRequest> {
    return OrganizationApiInstance.getVerification(id);
  }

  verify(id: string): Promise<OrganizationItem> {
    return OrganizationApiInstance.verify(id);
  }
}

const OrganizationServiceInstance = new OrganizationService();

export { OrganizationService, OrganizationServiceInstance };
