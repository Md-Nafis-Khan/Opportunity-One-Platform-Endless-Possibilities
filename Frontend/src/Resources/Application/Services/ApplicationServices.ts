import {
  ApplicationApiInstance,
  type ApplicationItem,
  type ApplicationQuery,
  type CreateApplicationPayload,
  type MyApplicationsResponse,
  type UpdateApplicationStatusPayload,
} from "../API/ApplicationApi";

class ApplicationService {
  apply(
    jobId: string,
    payload: CreateApplicationPayload,
  ): Promise<ApplicationItem> {
    return ApplicationApiInstance.apply(jobId, payload);
  }

  getMyApplications(
    params: ApplicationQuery = {},
  ): Promise<MyApplicationsResponse> {
    return ApplicationApiInstance.getMyApplications(params);
  }

  getByJob(
    jobId: string,
    params: ApplicationQuery = {},
  ): Promise<MyApplicationsResponse> {
    return ApplicationApiInstance.getByJob(jobId, params);
  }

  getById(id: string): Promise<ApplicationItem> {
    return ApplicationApiInstance.getById(id);
  }

  updateStatus(
    id: string,
    payload: UpdateApplicationStatusPayload,
  ): Promise<ApplicationItem> {
    return ApplicationApiInstance.updateStatus(id, payload);
  }

  withdraw(id: string) {
    return ApplicationApiInstance.withdraw(id);
  }
}

const ApplicationServiceInstance = new ApplicationService();

export { ApplicationService, ApplicationServiceInstance };
