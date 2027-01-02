import { JobApiInstance, type MyJobRow } from "../API/JobApi";

class JobService {
  async getMyJobs(): Promise<MyJobRow[]> {
    return JobApiInstance.getMyJobs();
  }
}

const JobServiceInstance = new JobService();

export { JobService, JobServiceInstance };
