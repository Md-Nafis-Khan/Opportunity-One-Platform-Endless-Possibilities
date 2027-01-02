import { getAxios } from "@/config/axios-config";

export type OrganizationItem = {
  id: string;
  name: string;
  description: string | null;
  website: string | null;
  logo: string | null;
  industry: string | null;
  location: string | null;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OrganizationsListResponse = {
  data: OrganizationItem[];
  total: number;
  page: number;
  limit: number;
};

export type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type OrganizationVerificationRequest = {
  id: string;
  organizationId: string;
  requestedById: string;
  status: VerificationStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateOrganizationPayload = {
  name: string;
  description?: string;
  website?: string;
  logo?: string;
  industry?: string;
  location?: string;
};

export type UpdateOrganizationPayload = Partial<CreateOrganizationPayload>;

class OrganizationApi {
  async list(
    params: { page?: number; limit?: number } = {},
  ): Promise<OrganizationsListResponse> {
    return getAxios<OrganizationsListResponse>({
      url: "/organizations",
      params,
      method: "GET",
    });
  }

  async getById(id: string): Promise<OrganizationItem> {
    return getAxios<OrganizationItem>({
      url: `/organizations/${id}`,
      method: "GET",
    });
  }

  async create(payload: CreateOrganizationPayload): Promise<OrganizationItem> {
    return getAxios<OrganizationItem>({
      url: "/organizations",
      method: "POST",
      data: payload,
    });
  }

  async update(
    id: string,
    payload: UpdateOrganizationPayload,
  ): Promise<OrganizationItem> {
    return getAxios<OrganizationItem>({
      url: `/organizations/${id}`,
      method: "PATCH",
      data: payload,
    });
  }

  async remove(id: string): Promise<{ message?: string }> {
    return getAxios<{ message?: string }>({
      url: `/organizations/${id}`,
      method: "DELETE",
    });
  }

  async addMember(id: string, userId: string): Promise<unknown> {
    return getAxios({
      url: `/organizations/${id}/members`,
      method: "POST",
      data: { userId },
    });
  }

  async removeMember(id: string, userId: string): Promise<unknown> {
    return getAxios({
      url: `/organizations/${id}/members/${userId}`,
      method: "DELETE",
    });
  }

  async requestVerification(
    id: string,
  ): Promise<OrganizationVerificationRequest> {
    return getAxios<OrganizationVerificationRequest>({
      url: `/organizations/${id}/verification`,
      method: "POST",
    });
  }

  async getVerification(id: string): Promise<OrganizationVerificationRequest> {
    return getAxios<OrganizationVerificationRequest>({
      url: `/organizations/${id}/verification`,
      method: "GET",
    });
  }

  async verify(id: string): Promise<OrganizationItem> {
    return getAxios<OrganizationItem>({
      url: `/organizations/${id}/verify`,
      method: "PATCH",
    });
  }
}

const OrganizationApiInstance = new OrganizationApi();

export { OrganizationApi, OrganizationApiInstance };
