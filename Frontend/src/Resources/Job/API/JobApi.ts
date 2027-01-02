import { getAxios } from "@/config/axios-config";

/**
 * GET /jobs/mine returns raw `j.*` rows from PostgREST-style SQL, so column
 * names are snake_case database names. Only fields the dashboard needs are
 * typed here.
 */
export type MyJobRow = {
  id: string;
  title: string;
  status: string;
  created_at?: string;
  [key: string]: unknown;
};

class JobApi {
  async getMyJobs(): Promise<MyJobRow[]> {
    return getAxios<MyJobRow[]>({
      url: "/jobs/mine",
      method: "GET",
    });
  }
}

const JobApiInstance = new JobApi();

export { JobApi, JobApiInstance };
