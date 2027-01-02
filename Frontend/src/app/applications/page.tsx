"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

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

function MyApplicationsContent() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ApplicationStatus | "">("");

  const query = useQuery({
    queryKey: ["applications", "me", { page, limit: LIMIT, status }],
    queryFn: () =>
      ApplicationServiceInstance.getMyApplications({
        page,
        limit: LIMIT,
        ...(status ? { status } : {}),
      }),
  });

  const data = query.data;

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-auth-muted">Job seeker</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
              My applications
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

        {query.isLoading && <Spinner label="Loading your applications…" />}
        {query.isError && (
          <ErrorBanner
            message={
              getApiErrorMessage(query.error) ||
              "Unable to load your applications."
            }
            onRetry={() => void query.refetch()}
          />
        )}

        {data && !query.isLoading && (
          <>
            {data.data.length === 0 ? (
              <EmptyState title="No applications found">
                <Link
                  href="/jobs"
                  className="font-semibold text-auth-green underline"
                >
                  Browse open jobs
                </Link>{" "}
                to submit your first application.
              </EmptyState>
            ) : (
              <div className="space-y-3">
                {data.data.map((app) => (
                  <SurfaceCard
                    key={app.id}
                    className="flex flex-wrap items-center gap-4 !p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/applications/${app.id}`}
                        className="font-display font-semibold text-auth-green hover:underline"
                      >
                        {app.job?.title ?? "Job application"}
                      </Link>
                      <p className="mt-0.5 text-xs text-auth-muted">
                        {[
                          app.job?.location,
                          `Applied ${formatDate(app.createdAt)}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                    <ActionLink
                      href={`/applications/${app.id}`}
                      variant="secondary"
                      className="!px-3.5 !py-1.5 !text-xs"
                    >
                      Details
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

export default function ApplicationsPage() {
  return (
    <RequireAuth roles={["JOB_SEEKER"]}>
      <MyApplicationsContent />
    </RequireAuth>
  );
}
