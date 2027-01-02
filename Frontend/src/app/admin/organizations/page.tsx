"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";

import { Container } from "@/components/layout/container";
import { OrganizationLogo } from "@/components/organizations/organization-logo";
import {
  ActionButton,
  ConfirmDialog,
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
import { cn } from "@/lib/utils";
import type { OrganizationItem } from "@/Resources/Organization/API/OrganizationApi";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";

const LIMIT = 10;
type FilterTab = "all" | "unverified" | "verified";

function VerificationRow({
  org,
  onVerified,
}: {
  org: OrganizationItem;
  onVerified: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const verificationQuery = useQuery({
    queryKey: ["organizations", "verification", org.id],
    queryFn: () => OrganizationServiceInstance.getVerification(org.id),
    enabled: !org.isVerified,
    retry: false,
  });

  const noRequest =
    verificationQuery.isError &&
    getApiErrorStatus(verificationQuery.error) === 404;

  const hasPending =
    Boolean(verificationQuery.data) &&
    verificationQuery.data?.status === "PENDING";

  const handleVerify = async () => {
    setBusy(true);
    try {
      await OrganizationServiceInstance.verify(org.id);
      toast.success(`${org.name} has been approved and verified.`);
      setConfirmOpen(false);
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
          <Link
            href={`/organizations/${org.id}`}
            className="font-display font-semibold text-auth-green hover:underline"
          >
            {org.name}
          </Link>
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
          <span className="text-xs text-auth-muted">No request submitted</span>
        ) : verificationQuery.data ? (
          <span className="flex items-center gap-2 text-xs text-auth-muted">
            <StatusBadge status={verificationQuery.data.status} />
            {formatDateTime(verificationQuery.data.createdAt)}
          </span>
        ) : null}

        {!org.isVerified && (
          <ActionButton
            disabled={busy || verificationQuery.isLoading}
            onClick={() => setConfirmOpen(true)}
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            {busy
              ? "Verifying…"
              : hasPending
                ? "Approve & Verify"
                : "Verify"}
          </ActionButton>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        busy={busy}
        title={`Approve & verify ${org.name}?`}
        confirmLabel="Approve & Verify"
        message={
          hasPending
            ? "This will approve the pending verification request and mark the organization as verified."
            : "This organization has not submitted a request yet. Confirming will verify it directly."
        }
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleVerify}
      />
    </SurfaceCard>
  );
}

export default function AdminOrganizationsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState<FilterTab>("all");

  const orgsQuery = useQuery({
    queryKey: ["organizations", "admin-queue", { page, limit: LIMIT }],
    queryFn: () => OrganizationServiceInstance.list({ page, limit: LIMIT }),
  });

  const data = orgsQuery.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  const sorted = data
    ? [...data.data]
        .filter((o) => {
          if (tab === "unverified") return !o.isVerified;
          if (tab === "verified") return o.isVerified;
          return true;
        })
        .sort((a, b) => Number(a.isVerified) - Number(b.isVerified))
    : [];

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-auth-muted hover:text-auth-green hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Admin Dashboard
        </Link>

        <div className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-auth-muted">Admin</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
              Organization verification queue
            </h1>
            <p className="mt-1 text-sm text-auth-muted">
              Unverified organizations appear first. Approve pending
              verification requests or verify organizations directly.
            </p>
          </div>

          <div className="flex gap-2">
            {(
              [
                { id: "all", label: "All" },
                { id: "unverified", label: "Unverified" },
                { id: "verified", label: "Verified" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition",
                  tab === item.id
                    ? "bg-auth-green text-white"
                    : "border border-auth-green/15 bg-white text-auth-muted hover:text-auth-green",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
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
            <EmptyState title="No organizations match this filter" />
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
