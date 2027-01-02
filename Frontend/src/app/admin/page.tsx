"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

import { Container } from "@/components/layout/container";
import { OrganizationLogo } from "@/components/organizations/organization-logo";
import {
  ActionButton,
  ActionLink,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Spinner,
  StatusBadge,
  SurfaceCard,
  VerifiedBadge,
} from "@/components/ui/opportunity-ui";
import { roleLabel } from "@/lib/account";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { JobServiceInstance } from "@/Resources/Job/Services/JobServices";
import type { OrganizationItem } from "@/Resources/Organization/API/OrganizationApi";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";
import { UserServiceInstance } from "@/Resources/User/Services/UserServices";

type OrgFilter = "unverified" | "verified" | "all";

function ApprovalRow({
  org,
  onApproved,
}: {
  org: OrganizationItem;
  onApproved: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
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

  const hasPendingRequest =
    Boolean(verificationQuery.data) &&
    verificationQuery.data?.status === "PENDING";

  const handleApproveVerify = async () => {
    setBusy(true);
    try {
      await OrganizationServiceInstance.verify(org.id);
      toast.success(`${org.name} has been approved and verified.`);
      setConfirmOpen(false);
      onApproved();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err) || "Unable to approve and verify organization.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4 px-5 py-4 transition hover:bg-auth-paper/60">
      <OrganizationLogo name={org.name} logo={org.logo} className="size-10" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/organizations/${org.id}`}
            className="font-display text-sm font-semibold text-auth-green hover:underline"
          >
            {org.name}
          </Link>
          {org.isVerified ? (
            <VerifiedBadge />
          ) : hasPendingRequest ? (
            <StatusBadge status="PENDING" />
          ) : null}
        </div>
        <p className="mt-0.5 text-xs text-auth-muted">
          {[org.industry, org.location].filter(Boolean).join(" · ") ||
            "Organization"}
          {verificationQuery.data?.createdAt && !org.isVerified
            ? ` · Requested ${formatDateTime(verificationQuery.data.createdAt)}`
            : ""}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {org.isVerified ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2c6b48]">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Approved
          </span>
        ) : verificationQuery.isLoading ? (
          <span className="text-xs text-auth-muted">Checking…</span>
        ) : (
          <>
            {noRequest && (
              <span className="text-xs text-auth-subtle">No request yet</span>
            )}
            <ActionButton
              className="!px-4 !py-1.5 !text-xs"
              disabled={busy}
              onClick={() => setConfirmOpen(true)}
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {hasPendingRequest ? "Approve & Verify" : "Verify"}
            </ActionButton>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        busy={busy}
        title={`Approve & verify ${org.name}?`}
        confirmLabel="Approve & Verify"
        message={
          hasPendingRequest
            ? "This will approve the pending verification request and mark the organization as verified across the platform."
            : "This will mark the organization as verified and display the Verified badge on its profile and job listings."
        }
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleApproveVerify}
      />
    </div>
  );
}

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<OrgFilter>("unverified");

  const usersQuery = useQuery({
    queryKey: ["all_users", "admin-dashboard"],
    queryFn: () => UserServiceInstance.getAllUsers({ page: 1, limit: 6 }),
  });

  const orgsQuery = useQuery({
    queryKey: ["organizations", "admin-dashboard"],
    queryFn: () => OrganizationServiceInstance.list({ page: 1, limit: 50 }),
  });

  const jobsQuery = useQuery({
    queryKey: ["jobs", "admin-dashboard"],
    queryFn: () => JobServiceInstance.list({ page: 1, limit: 1 }),
  });

  const allOrgs = orgsQuery.data?.data ?? [];
  const verifiedCount = allOrgs.filter((o) => o.isVerified).length;
  const unverifiedCount = allOrgs.filter((o) => !o.isVerified).length;

  const filteredOrgs = allOrgs.filter((o) => {
    if (filter === "unverified") return !o.isVerified;
    if (filter === "verified") return o.isVerified;
    return true;
  });

  const refreshOrgs = () => {
    void queryClient.invalidateQueries({ queryKey: ["organizations"] });
    void orgsQuery.refetch();
  };

  const statCards = [
    {
      label: "Total users",
      value: usersQuery.isLoading
        ? "…"
        : String(usersQuery.data?.meta.total ?? 0),
      href: "/admin/users",
      icon: Users,
    },
    {
      label: "Organizations",
      value: orgsQuery.isLoading ? "…" : String(orgsQuery.data?.total ?? 0),
      href: "/admin/organizations",
      icon: Building2,
    },
    {
      label: "Awaiting verification",
      value: orgsQuery.isLoading ? "…" : String(unverifiedCount),
      href: "/admin/organizations",
      icon: ShieldCheck,
      accent: true,
    },
    {
      label: "Verified orgs",
      value: orgsQuery.isLoading ? "…" : String(verifiedCount),
      href: "/admin/organizations",
      icon: CheckCircle2,
    },
    {
      label: "Open jobs",
      value: jobsQuery.isLoading ? "…" : String(jobsQuery.data?.total ?? 0),
      href: "/jobs",
      icon: Briefcase,
    },
  ];

  return (
    <main className="flex-1 bg-auth-paper py-8 lg:py-12">
      <Container>
        <section className="relative overflow-hidden rounded-2xl bg-auth-green p-7 text-white sm:p-9">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[2.2px] text-auth-amber">
                OPPORTUNITY / ADMINISTRATION
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Admin Dashboard
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
                Approve and verify organizations, monitor platform activity, and
                manage user accounts and roles in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <ActionLink href="/admin/organizations" variant="amber">
                Verification queue
              </ActionLink>
              <Link
                href="/admin/users"
                className="inline-flex h-10 items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Manage users
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-label="Platform metrics"
          className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="group rounded-2xl border border-auth-green/10 bg-white p-5 shadow-soft transition hover:border-auth-green/30"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[1.6px] text-auth-amber">
                    {card.label}
                  </p>
                  <Icon
                    className={cn(
                      "size-4",
                      card.accent ? "text-auth-amber" : "text-auth-green/60",
                    )}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-auth-green">
                  {card.value}
                </p>
              </Link>
            );
          })}
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <SurfaceCard className="overflow-hidden !p-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-auth-green/10 px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-auth-green">
                  Organization approval &amp; verification
                </h2>
                <p className="text-xs text-auth-muted">
                  Approve pending verification requests or verify organizations
                  directly.
                </p>
              </div>
              <Link
                href="/admin/organizations"
                className="inline-flex items-center gap-1 text-xs font-semibold text-auth-green hover:underline"
              >
                Full queue
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-auth-green/10 bg-auth-paper/50 px-5 py-3">
              {(
                [
                  {
                    id: "unverified",
                    label: `Unverified (${unverifiedCount})`,
                  },
                  { id: "verified", label: `Verified (${verifiedCount})` },
                  { id: "all", label: `All (${allOrgs.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1 text-xs font-semibold transition",
                    filter === tab.id
                      ? "bg-auth-green text-white"
                      : "bg-white text-auth-muted hover:text-auth-green",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {orgsQuery.isLoading ? (
              <Spinner label="Loading organizations…" />
            ) : orgsQuery.isError ? (
              <div className="p-5">
                <ErrorBanner
                  message={
                    getApiErrorMessage(orgsQuery.error) ||
                    "Unable to load organizations."
                  }
                  onRetry={() => void orgsQuery.refetch()}
                />
              </div>
            ) : filteredOrgs.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title={
                    filter === "unverified"
                      ? "All organizations are verified"
                      : "No organizations found"
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-auth-green/10">
                {filteredOrgs.slice(0, 8).map((org) => (
                  <ApprovalRow
                    key={org.id}
                    org={org}
                    onApproved={refreshOrgs}
                  />
                ))}
              </div>
            )}
          </SurfaceCard>

          <SurfaceCard className="overflow-hidden !p-0">
            <div className="flex items-center justify-between gap-3 border-b border-auth-green/10 px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-auth-green">
                  Recent users
                </h2>
                <p className="text-xs text-auth-muted">
                  Latest accounts registered on the platform.
                </p>
              </div>
              <Link
                href="/admin/users"
                className="inline-flex items-center gap-1 text-xs font-semibold text-auth-green hover:underline"
              >
                View all
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {usersQuery.isLoading ? (
              <Spinner label="Loading users…" />
            ) : usersQuery.isError ? (
              <div className="p-5">
                <ErrorBanner
                  message={
                    getApiErrorMessage(usersQuery.error) ||
                    "Unable to load users."
                  }
                  onRetry={() => void usersQuery.refetch()}
                />
              </div>
            ) : (usersQuery.data?.data.length ?? 0) === 0 ? (
              <div className="p-6">
                <EmptyState title="No users found" />
              </div>
            ) : (
              <ul className="divide-y divide-auth-green/10">
                {usersQuery.data?.data.map((u) => (
                  <li
                    key={u.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/users/${u.id}`}
                        className="block truncate text-sm font-semibold text-auth-ink hover:text-auth-green hover:underline"
                      >
                        {u.fullName}
                      </Link>
                      <p className="truncate text-xs text-auth-muted">
                        {u.email}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-auth-green/10 px-2.5 py-0.5 text-[11px] font-semibold text-auth-green">
                      {roleLabel(u.role)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SurfaceCard>
        </div>
      </Container>
    </main>
  );
}
