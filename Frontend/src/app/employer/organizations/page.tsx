"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { RequireAuth } from "@/components/auth/require-auth";
import { Container } from "@/components/layout/container";
import { OrganizationLogo } from "@/components/organizations/organization-logo";
import {
  ActionLink,
  EmptyState,
  ErrorBanner,
  Pagination,
  Spinner,
  SurfaceCard,
  VerifiedBadge,
} from "@/components/ui/opportunity-ui";
import { getApiErrorMessage } from "@/lib/api-error";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";

const LIMIT = 12;

function EmployerOrganizationsContent() {
  const [page, setPage] = useState(1);

  const orgsQuery = useQuery({
    queryKey: ["organizations", "workspace", { page, limit: LIMIT }],
    queryFn: () => OrganizationServiceInstance.list({ page, limit: LIMIT }),
  });

  const data = orgsQuery.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-auth-muted">Employer workspace</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
              Organizations
            </h1>
            <p className="mt-1 text-sm text-auth-muted">
              Create an organization or manage one you own.
            </p>
          </div>
          <ActionLink href="/employer/organizations/new">
            + New organization
          </ActionLink>
        </div>

        {orgsQuery.isLoading && <Spinner label="Loading organizations…" />}
        {orgsQuery.isError && (
          <ErrorBanner
            message={
              getApiErrorMessage(orgsQuery.error) ||
              "Unable to load organizations."
            }
            onRetry={() => void orgsQuery.refetch()}
          />
        )}

        {data && !orgsQuery.isLoading && (
          <>
            {data.data.length === 0 ? (
              <EmptyState title="No organizations yet">
                Create your first organization to start posting jobs.
              </EmptyState>
            ) : (
              <div className="space-y-3">
                {data.data.map((org) => (
                  <SurfaceCard
                    key={org.id}
                    className="flex flex-wrap items-center gap-4 !p-4"
                  >
                    <OrganizationLogo
                      name={org.name}
                      logo={org.logo}
                      className="size-11"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-semibold text-auth-green">
                        {org.name}
                      </p>
                      <p className="text-xs text-auth-muted">
                        {[org.industry, org.location]
                          .filter(Boolean)
                          .join(" · ") || "Organization"}
                      </p>
                    </div>
                    {org.isVerified && <VerifiedBadge />}
                    <ActionLink
                      href={`/organizations/${org.id}`}
                      variant="ghost"
                      className="!px-3 !py-1.5 !text-xs"
                    >
                      Public page
                    </ActionLink>
                    <ActionLink
                      href={`/employer/organizations/${org.id}`}
                      variant="secondary"
                      className="!px-3.5 !py-1.5 !text-xs"
                    >
                      Manage
                    </ActionLink>
                  </SurfaceCard>
                ))}
              </div>
            )}

            <Pagination
              page={data.page}
              totalPages={totalPages}
              onPage={setPage}
            />
          </>
        )}
      </Container>
    </main>
  );
}

export default function EmployerOrganizationsPage() {
  return (
    <RequireAuth>
      <EmployerOrganizationsContent />
    </RequireAuth>
  );
}
