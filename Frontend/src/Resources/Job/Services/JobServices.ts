import {
  JobApiInstance,
  normalizeMyJobRow,
  type CreateJobPayload,
  type JobItem,
  type JobsListResponse,
  type JobsQuery,
  type MyJobRow,
  type UpdateJobPayload,
} from "../API/JobApi";

class JobService {
  list(params: JobsQuery = {}): Promise<JobsListResponse> {
    return JobApiInstance.list(params);
  }

  getById(id: string): Promise<JobItem> {
    return JobApiInstance.getById(id);
  }

  async getMyJobs(): Promise<MyJobRow[]> {
    return JobApiInstance.getMyJobs();
  }

  async getMyJobsNormalized(): Promise<JobItem[]> {
    const rows = await JobApiInstance.getMyJobs();
    return Array.isArray(rows) ? rows.map(normalizeMyJobRow) : [];
  }

  create(payload: CreateJobPayload): Promise<JobItem> {
    return JobApiInstance.create(payload);
  }

  update(id: string, payload: UpdateJobPayload): Promise<JobItem> {
    return JobApiInstance.update(id, payload);
  }

  publish(id: string): Promise<JobItem> {
    return JobApiInstance.publish(id);
  }

  close(id: string): Promise<JobItem> {
    return JobApiInstance.close(id);
  }

  remove(id: string): Promise<{ message?: string }> {
    return JobApiInstance.remove(id);
  }
}

const JobServiceInstance = new JobService();

export { JobService, JobServiceInstance };
