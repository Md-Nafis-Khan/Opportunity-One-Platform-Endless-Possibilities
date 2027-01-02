import { getAxios } from "@/config/axios-config";

export type ApplicationStatus =
  | "PENDING"
  | "REVIEWING"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN";

export type ApplicationJobSummary = {
  id: string;
  title: string;
  status?: string;
  location?: string | null;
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

class ApplicationApi {
  async getMyApplications(
    params: ApplicationQuery = {},
  ): Promise<MyApplicationsResponse> {
    return getAxios<MyApplicationsResponse>({
      url: "/applications/me",
      params,
      method: "GET",
    });
  }
}

const ApplicationApiInstance = new ApplicationApi();

export { ApplicationApi, ApplicationApiInstance };
