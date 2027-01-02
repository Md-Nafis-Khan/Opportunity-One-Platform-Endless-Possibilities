import {
  ApplicationApiInstance,
  type ApplicationQuery,
  type MyApplicationsResponse,
} from "../API/ApplicationApi";

class ApplicationService {
  async getMyApplications(
    params: ApplicationQuery = {},
  ): Promise<MyApplicationsResponse> {
    return ApplicationApiInstance.getMyApplications(params);
  }
}

const ApplicationServiceInstance = new ApplicationService();

export { ApplicationService, ApplicationServiceInstance };
