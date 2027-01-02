import { getAxios } from "@/config/axios-config";

export type ApplicationStatus =
  | "PENDING"
  | "REVIEWING"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN";

export type EmployerApplicationStatus = "REVIEWING" | "ACCEPTED" | "REJECTED";

export type ApplicationJobSummary = {
  id: string;
  organizationId?: string;
  title: string;
  status?: string;
  location?: string | null;
};

export type ApplicationStatusHistoryItem = {
  id: string;
  applicationId: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  changedBy: string;
  note: string | null;
  createdAt: string;
};

export type ApplicationItem = {
  id: string;
  jobId: string;
  applicantId: string;
  status: ApplicationStatus;
  resumeUrl: string | null;
  coverLetter: string | null;
  withdrawnAt: string | null;
  createdAt: string;
  updatedAt: string;
  job?: ApplicationJobSummary;
  statusHistory?: ApplicationStatusHistoryItem[];
};

export type MyApplicationsResponse = {
  data: ApplicationItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ApplicationQuery = {
  page?: number;
  limit?: number;
  status?: ApplicationStatus;
};

export type CreateApplicationPayload = {
  resumeUrl: string;
  coverLetter: string;
};

export type UpdateApplicationStatusPayload = {
  status: EmployerApplicationStatus;
  note?: string;
};

class ApplicationApi {
  async apply(
    jobId: string,
    payload: CreateApplicationPayload,
  ): Promise<ApplicationItem> {
    return getAxios<ApplicationItem>({
      url: `/jobs/${jobId}/applications`,
      method: "POST",
      data: payload,
    });
  }

  async getMyApplications(
    params: ApplicationQuery = {},
  ): Promise<MyApplicationsResponse> {
    return getAxios<MyApplicationsResponse>({
      url: "/applications/me",
      params,
      method: "GET",
    });
  }

  async getByJob(
    jobId: string,
    params: ApplicationQuery = {},
  ): Promise<MyApplicationsResponse> {
    return getAxios<MyApplicationsResponse>({
      url: `/jobs/${jobId}/applications`,
      params,
      method: "GET",
    });
  }

  async getById(id: string): Promise<ApplicationItem> {
    return getAxios<ApplicationItem>({
      url: `/applications/${id}`,
      method: "GET",
    });
  }

  async updateStatus(
    id: string,
    payload: UpdateApplicationStatusPayload,
  ): Promise<ApplicationItem> {
    return getAxios<ApplicationItem>({
      url: `/applications/${id}/status`,
      method: "PATCH",
      data: payload,
    });
  }

  async withdraw(
    id: string,
  ): Promise<{ id: string; status: ApplicationStatus; message?: string }> {
    return getAxios<{ id: string; status: ApplicationStatus; message?: string }>({
      url: `/applications/${id}`,
      method: "DELETE",
    });
  }
}

const ApplicationApiInstance = new ApplicationApi();

export { ApplicationApi, ApplicationApiInstance };
