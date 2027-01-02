"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Container } from "@/components/layout/container";
import { OrganizationLogo } from "@/components/organizations/organization-logo";
import {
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

export default function OrganizationsPage() {
  const [page, setPage] = useState(1);

  const orgsQuery = useQuery({
    queryKey: ["organizations", "directory", { page, limit: LIMIT }],
    queryFn: () => OrganizationServiceInstance.list({ page, limit: LIMIT }),
  });

  const data = orgsQuery.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container>
        <div className="mb-6">
          <p className="eyebrow text-auth-muted">Directory</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-auth-green sm:text-4xl">
            Organizations
          </h1>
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
              <EmptyState title="No organizations yet" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.data.map((org) => (
                  <Link key={org.id} href={`/organizations/${org.id}`}>
                    <SurfaceCard className="h-full transition hover:border-auth-green/25 hover:shadow-lift">
                      <div className="flex items-start gap-3.5">
                        <OrganizationLogo name={org.name} logo={org.logo} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-base font-semibold text-auth-green">
                            {org.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-auth-muted">
                            {[org.industry, org.location]
                              .filter(Boolean)
                              .join(" · ") || "Organization"}
                          </p>
                        </div>
                      </div>

                      {org.description && (
                        <p className="mt-3 line-clamp-3 text-sm leading-6 text-auth-muted">
                          {org.description}
                        </p>
                      )}

                      {org.isVerified && (
                        <div className="mt-3">
                          <VerifiedBadge />
                        </div>
                      )}
                    </SurfaceCard>
                  </Link>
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
