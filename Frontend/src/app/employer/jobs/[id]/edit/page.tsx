"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

import { RequireAuth } from "@/components/auth/require-auth";
import { Container } from "@/components/layout/container";
import { JobForm } from "@/components/jobs/job-form";
import {
  EmptyState,
  ErrorBanner,
  Spinner,
  SurfaceCard,
} from "@/components/ui/opportunity-ui";
import { getApiErrorMessage } from "@/lib/api-error";
import type { CreateJobPayload } from "@/Resources/Job/API/JobApi";
import { JobServiceInstance } from "@/Resources/Job/Services/JobServices";

function EditJobContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  // Draft and closed jobs are excluded from public GET /jobs/:id,
  // so source the job from GET /jobs/mine.
  const jobsQuery = useQuery({
    queryKey: ["jobs", "mine"],
    queryFn: () => JobServiceInstance.getMyJobsNormalized(),
  });

  if (jobsQuery.isLoading) {
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <Spinner label="Loading job…" />
        </Container>
      </main>
    );
  }

  if (jobsQuery.isError) {
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <ErrorBanner
            message={
              getApiErrorMessage(jobsQuery.error) || "Unable to load job."
            }
            onRetry={() => void jobsQuery.refetch()}
          />
        </Container>
      </main>
    );
  }

  const job = (jobsQuery.data ?? []).find((item) => item.id === id);

  if (!job) {
    return (
      <main className="flex-1 bg-auth-paper py-16">
        <Container>
          <EmptyState title="Job not found">
            This job does not exist or does not belong to your organization.
          </EmptyState>
        </Container>
      </main>
    );
  }

  const handleUpdate = async (payload: CreateJobPayload) => {
    const { organizationId, status, ...patch } = payload;
    void organizationId;
    void status;
    await JobServiceInstance.update(job.id, patch);
    await queryClient.invalidateQueries({ queryKey: ["jobs"] });
    toast.success("Job updated.");
    router.push("/employer/jobs");
  };

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container className="max-w-3xl">
        <Link
          href="/employer/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-auth-muted hover:text-auth-green hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my jobs
        </Link>

        <div className="mb-6 mt-4">
          <p className="eyebrow text-auth-muted">Employer workspace</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
            Edit job
          </h1>
        </div>

        <SurfaceCard>
          <JobForm
            initial={job}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
          />
        </SurfaceCard>
      </Container>
    </main>
  );
}

export default function EditJobPage() {
  return (
    <RequireAuth roles={["EMPLOYER"]}>
      <Suspense fallback={<Spinner label="Loading job…" />}>
        <EditJobContent />
      </Suspense>
    </RequireAuth>
  );
}
