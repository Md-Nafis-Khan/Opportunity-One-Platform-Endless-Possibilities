"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { RequireAuth } from "@/components/auth/require-auth";
import { Container } from "@/components/layout/container";
import {
  ActionButton,
  ActionLink,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  formatSalary,
  Spinner,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/opportunity-ui";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import type { JobItem } from "@/Resources/Job/API/JobApi";
import { JobServiceInstance } from "@/Resources/Job/Services/JobServices";

function EmployerJobsContent() {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobItem | null>(null);

  const jobsQuery = useQuery({
    queryKey: ["jobs", "mine"],
    queryFn: () => JobServiceInstance.getMyJobsNormalized(),
  });

  const jobs = jobsQuery.data ?? [];

  const handleLifecycle = async (
    job: JobItem,
    action: "publish" | "close" | "delete",
  ) => {
    setBusyId(job.id);
    try {
      if (action === "publish") {
        await JobServiceInstance.publish(job.id);
        toast.success("Job published.");
      } else if (action === "close") {
        await JobServiceInstance.close(job.id);
        toast.success("Job closed.");
      } else {
        await JobServiceInstance.remove(job.id);
        toast.success("Draft deleted.");
      }
      await queryClient.invalidateQueries({ queryKey: ["jobs"] });
      await jobsQuery.refetch();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err) || `Unable to ${action} this job.`,
      );
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  };

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-auth-muted">Employer workspace</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
              My jobs
            </h1>
          </div>
          <ActionLink href="/employer/jobs/new">+ Post a job</ActionLink>
        </div>

        {jobsQuery.isLoading && <Spinner label="Loading your jobs…" />}
        {jobsQuery.isError && (
          <ErrorBanner
            message={
              getApiErrorMessage(jobsQuery.error) || "Unable to load your jobs."
            }
            onRetry={() => void jobsQuery.refetch()}
          />
        )}

        {jobsQuery.data && !jobsQuery.isLoading && (
          jobs.length === 0 ? (
            <EmptyState title="You haven’t posted any jobs yet">
              Post your first role to start receiving applications.
            </EmptyState>
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => {
                const salary = formatSalary(job);
                const isBusy = busyId === job.id;
                return (
                  <SurfaceCard
                    key={job.id}
                    className="flex flex-wrap items-center gap-4 !p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {job.status === "OPEN" ? (
                          <Link
                            href={`/jobs/${job.id}`}
                            className="font-display font-semibold text-auth-green hover:underline"
                          >
                            {job.title}
                          </Link>
                        ) : (
                          <span className="font-display font-semibold text-auth-green">
                            {job.title}
                          </span>
                        )}
                        <StatusBadge status={job.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-auth-muted">
                        {[
                          job.location,
                          salary
                            ? `${salary.amount} ${salary.period}`
                            : "Salary negotiable",
                          job.deadline
                            ? `Deadline ${formatDate(job.deadline)}`
                            : "No deadline",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <ActionLink
                        href={`/employer/jobs/${job.id}/applications`}
                        variant="ghost"
                        className="!px-3 !py-1.5 !text-xs"
                      >
                        Applicants
                      </ActionLink>
                      <ActionLink
                        href={`/employer/jobs/${job.id}/edit`}
                        variant="secondary"
                        className="!px-3 !py-1.5 !text-xs"
                      >
                        Edit
                      </ActionLink>
                      {job.status === "DRAFT" && (
                        <ActionButton
                          className="!px-3 !py-1.5 !text-xs"
                          disabled={isBusy}
                          onClick={() => handleLifecycle(job, "publish")}
                        >
                          Publish
                        </ActionButton>
                      )}
                      {job.status === "OPEN" && (
                        <ActionButton
                          variant="secondary"
                          className="!px-3 !py-1.5 !text-xs"
                          disabled={isBusy}
                          onClick={() => handleLifecycle(job, "close")}
                        >
                          Close
                        </ActionButton>
                      )}
                      {job.status === "DRAFT" && (
                        <ActionButton
                          variant="danger"
                          className="!px-3 !py-1.5 !text-xs"
                          disabled={isBusy}
                          onClick={() => setDeleteTarget(job)}
                        >
                          Delete
                        </ActionButton>
                      )}
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          )
        )}

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          danger
          busy={Boolean(busyId)}
          title="Delete draft job?"
          confirmLabel="Delete"
          message={`“${deleteTarget?.title ?? ""}” will be permanently deleted. Only draft jobs can be deleted.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (deleteTarget) void handleLifecycle(deleteTarget, "delete");
          }}
        />
      </Container>
    </main>
  );
}

export default function EmployerJobsPage() {
  return (
    <RequireAuth roles={["EMPLOYER"]}>
      <EmployerJobsContent />
    </RequireAuth>
  );
}
