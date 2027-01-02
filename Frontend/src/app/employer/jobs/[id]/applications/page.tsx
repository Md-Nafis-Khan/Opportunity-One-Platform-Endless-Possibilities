"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";

import { RequireAuth } from "@/components/auth/require-auth";
import { Container } from "@/components/layout/container";
import {
  ActionLink,
  APPLICATION_STATUS_OPTIONS,
  EmptyState,
  ErrorBanner,
  inputCls,
  Pagination,
  Spinner,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/opportunity-ui";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import type { ApplicationStatus } from "@/Resources/Application/API/ApplicationApi";
import { ApplicationServiceInstance } from "@/Resources/Application/Services/ApplicationServices";

const LIMIT = 10;

function JobApplicantsContent() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ApplicationStatus | "">("");

  const query = useQuery({
    queryKey: ["applications", "by-job", id, { page, limit: LIMIT, status }],
    queryFn: () =>
      ApplicationServiceInstance.getByJob(id, {
        page,
        limit: LIMIT,
        ...(status ? { status } : {}),
      }),
    enabled: Boolean(id),
  });

  const data = query.data;

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container>
        <Link
          href="/employer/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-auth-muted hover:text-auth-green hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my jobs
        </Link>

        <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-auth-muted">Employer workspace</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
              Job applicants
            </h1>
          </div>

          <select
            aria-label="Filter by status"
            className={`${inputCls} !w-48`}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as ApplicationStatus | "");
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {APPLICATION_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {query.isLoading && <Spinner label="Loading applicants…" />}
        {query.isError && (
          <ErrorBanner
            message={
              getApiErrorMessage(query.error) || "Unable to load applicants."
            }
            onRetry={() => void query.refetch()}
          />
        )}

        {data && !query.isLoading && (
          <>
            {data.data.length === 0 ? (
              <EmptyState title="No applicants found" />
            ) : (
              <div className="space-y-3">
                {data.data.map((app) => (
                  <SurfaceCard
                    key={app.id}
                    className="flex flex-wrap items-center gap-4 !p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs text-auth-ink">
                        Applicant: {app.applicantId}
                      </p>
                      <p className="mt-0.5 text-xs text-auth-muted">
                        Applied {formatDate(app.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                    <Link
                      href={`/profiles/${app.applicantId}`}
                      className="text-xs font-semibold text-auth-green underline"
                    >
                      Public profile
                    </Link>
                    <ActionLink
                      href={`/applications/${app.id}`}
                      variant="secondary"
                      className="!px-3.5 !py-1.5 !text-xs"
                    >
                      Review
                    </ActionLink>
                  </SurfaceCard>
                ))}
              </div>
            )}

            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onPage={setPage}
            />
          </>
        )}
      </Container>
    </main>
  );
}

export default function JobApplicantsPage() {
  return (
    <RequireAuth roles={["EMPLOYER"]}>
      <Suspense fallback={<Spinner label="Loading applicants…" />}>
        <JobApplicantsContent />
      </Suspense>
    </RequireAuth>
  );
}
