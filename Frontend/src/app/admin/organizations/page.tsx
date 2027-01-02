"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { Container } from "@/components/layout/container";
import { OrganizationLogo } from "@/components/organizations/organization-logo";
import {
  ActionButton,
  EmptyState,
  ErrorBanner,
  Pagination,
  Spinner,
  StatusBadge,
  SurfaceCard,
  VerifiedBadge,
} from "@/components/ui/opportunity-ui";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import type { OrganizationItem } from "@/Resources/Organization/API/OrganizationApi";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";

const LIMIT = 10;

function VerificationRow({
  org,
  onVerified,
}: {
  org: OrganizationItem;
  onVerified: () => void;
}) {
  const [busy, setBusy] = useState(false);

  const verificationQuery = useQuery({
    queryKey: ["organizations", "verification", org.id],
    queryFn: () => OrganizationServiceInstance.getVerification(org.id),
    enabled: !org.isVerified,
    retry: false,
  });

  const noRequest =
    verificationQuery.isError &&
    getApiErrorStatus(verificationQuery.error) === 404;

  const handleVerify = async () => {
    setBusy(true);
    try {
      await OrganizationServiceInstance.verify(org.id);
      toast.success(`${org.name} has been verified.`);
      onVerified();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err) || "Unable to verify organization.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SurfaceCard className="!p-4">
      <div className="flex flex-wrap items-center gap-4">
        <OrganizationLogo
          name={org.name}
          logo={org.logo}
          className="size-10"
        />
        <div className="min-w-0 flex-1">
          <p className="font-display font-semibold text-auth-green">
            {org.name}
          </p>
          <p className="text-xs text-auth-muted">
            {[org.industry, org.location].filter(Boolean).join(" · ") ||
              "Organization"}
          </p>
        </div>

        {org.isVerified ? (
          <VerifiedBadge />
        ) : verificationQuery.isLoading ? (
          <span className="text-xs text-auth-muted">Checking request…</span>
        ) : noRequest ? (
          <span className="text-xs text-auth-muted">No request</span>
        ) : verificationQuery.data ? (
          <span className="flex items-center gap-2 text-xs text-auth-muted">
            <StatusBadge status={verificationQuery.data.status} />
            {formatDateTime(verificationQuery.data.createdAt)}
          </span>
        ) : null}

        {!org.isVerified && (
          <ActionButton
            disabled={busy || noRequest || verificationQuery.isLoading}
            onClick={handleVerify}
          >
            {busy ? "Verifying…" : "Verify"}
          </ActionButton>
        )}
      </div>
    </SurfaceCard>
  );
}

export default function AdminOrganizationsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const orgsQuery = useQuery({
    queryKey: ["organizations", "admin-queue", { page, limit: LIMIT }],
    queryFn: () => OrganizationServiceInstance.list({ page, limit: LIMIT }),
  });

  const data = orgsQuery.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  const sorted = data
    ? [...data.data].sort((a, b) => Number(a.isVerified) - Number(b.isVerified))
    : [];

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container>
        <div className="mb-6">
          <p className="eyebrow text-auth-muted">Admin</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
            Organization verification queue
          </h1>
          <p className="mt-1 text-sm text-auth-muted">
            Unverified organizations appear first. Review pending verification
            requests and approve them.
          </p>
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
          sorted.length === 0 ? (
            <EmptyState title="No organizations found" />
          ) : (
            <>
              <div className="space-y-3">
                {sorted.map((org) => (
                  <VerificationRow
                    key={org.id}
                    org={org}
                    onVerified={() => {
                      void queryClient.invalidateQueries({
                        queryKey: ["organizations"],
                      });
                      void orgsQuery.refetch();
                    }}
                  />
                ))}
              </div>
              <Pagination
                page={data.page}
                totalPages={totalPages}
                onPage={setPage}
              />
            </>
          )
        )}
      </Container>
    </main>
  );
}
