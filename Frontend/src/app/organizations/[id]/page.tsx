"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { Container } from "@/components/layout/container";
import { OrganizationLogo } from "@/components/organizations/organization-logo";
import {
  ActionLink,
  Chip,
  EmptyState,
  ErrorBanner,
  formatSalary,
  JOB_TYPE_OPTIONS,
  labelOf,
  Spinner,
  SurfaceCard,
  VerifiedBadge,
} from "@/components/ui/opportunity-ui";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { JobServiceInstance } from "@/Resources/Job/Services/JobServices";
import { OrganizationServiceInstance } from "@/Resources/Organization/Services/OrganizationServices";

function OrganizationDetailContent() {
  const { id } = useParams<{ id: string }>();

  const orgQuery = useQuery({
    queryKey: ["organizations", "detail", id],
    queryFn: () => OrganizationServiceInstance.getById(id),
    enabled: Boolean(id),
  });

  const jobsQuery = useQuery({
    queryKey: ["jobs", "by-organization", id],
    queryFn: () => JobServiceInstance.list({ organizationId: id, limit: 50 }),
    enabled: Boolean(id) && Boolean(orgQuery.data),
  });

  if (orgQuery.isLoading) {
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <Spinner label="Loading organization…" />
        </Container>
      </main>
    );
  }

  if (orgQuery.isError) {
    if (getApiErrorStatus(orgQuery.error) === 404) {
      return (
        <main className="flex-1 bg-auth-paper py-16">
          <Container>
            <EmptyState title="Organization not found">
              <Link
                href="/organizations"
                className="font-semibold text-auth-green underline"
              >
                Explore organizations
              </Link>
            </EmptyState>
          </Container>
        </main>
      );
    }
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <ErrorBanner
            message={
              getApiErrorMessage(orgQuery.error) ||
              "Unable to load organization."
            }
            onRetry={() => void orgQuery.refetch()}
          />
        </Container>
      </main>
    );
  }

  const org = orgQuery.data;
  if (!org) return null;

  const jobs = jobsQuery.data?.data ?? [];
  const details = [
    { label: "Industry", value: org.industry },
    { label: "Location", value: org.location },
  ].filter((d) => d.value);

  return (
    <main className="flex-1 bg-auth-paper py-8">
      <Container>
        <Link
          href="/organizations"
          className="eyebrow inline-flex items-center gap-1.5 text-auth-muted hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Explore organizations
        </Link>

        <section className="relative mt-4 overflow-hidden rounded-2xl bg-auth-green p-8 text-white">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-10 select-none font-display text-[200px] font-bold leading-none text-white/5"
          >
            {org.name.slice(0, 2).toUpperCase()}
          </span>

          <OrganizationLogo
            name={org.name}
            logo={org.logo}
            className="size-14 rounded-xl border border-white/15 bg-auth-paper text-lg text-auth-green"
          />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold sm:text-4xl">
              {org.name}
            </h1>
            {org.isVerified && <VerifiedBadge />}
          </div>

          {org.description && (
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
              {org.description.slice(0, 180)}
              {org.description.length > 180 ? "…" : ""}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {[org.location, org.industry].filter(Boolean).map((tag) => (
              <span
                key={tag as string}
                className="rounded-full bg-auth-amber px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-auth-green"
              >
                {tag}
              </span>
            ))}
          </div>

          <nav className="mt-6 flex gap-6 text-sm">
            <a href="#about" className="border-b-2 border-auth-amber pb-1">
              About
            </a>
            <a href="#roles" className="pb-1 text-white/75 hover:text-white">
              Open roles ({jobs.length})
            </a>
          </nav>
        </section>

        <section id="about" className="mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-auth-green">
              Get to know {org.name}
            </h2>
            {org.website && (
              <a
                href={org.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-auth-green hover:underline"
              >
                Visit website
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          <SurfaceCard className="!p-6">
            {details.length > 0 && (
              <div className="grid gap-4 border-b border-auth-green/10 pb-5 sm:grid-cols-2">
                {details.map((d) => (
                  <div key={d.label}>
                    <p className="eyebrow text-auth-muted">{d.label}</p>
                    <p className="mt-1 text-sm font-semibold text-auth-ink">
                      {d.value}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-3 pt-5 text-sm leading-6 text-auth-muted">
              {(
                org.description ||
                "This organization hasn't added a description yet."
              )
                .split(/\n+/)
                .map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
            </div>
          </SurfaceCard>
        </section>

        <section id="roles" className="mt-10">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-auth-green">
              Active job openings
            </h2>
            <span className="eyebrow text-auth-muted">
              {jobs.length} open role{jobs.length === 1 ? "" : "s"}
            </span>
          </div>

          {jobsQuery.isLoading ? (
            <Spinner label="Loading open roles…" />
          ) : jobs.length === 0 ? (
            <EmptyState title="No open roles right now" />
          ) : (
            <SurfaceCard className="divide-y divide-auth-green/10 !p-0">
              {jobs.map((job) => {
                const salary = formatSalary(job);
                return (
                  <div
                    key={job.id}
                    className="flex flex-wrap items-center gap-4 p-4"
                  >
                    <OrganizationLogo
                      name={org.name}
                      logo={org.logo}
                      className="size-10"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="font-display font-semibold text-auth-green hover:underline"
                      >
                        {job.title}
                      </Link>
                      <p className="text-xs text-auth-muted">
                        {[
                          job.location,
                          labelOf(JOB_TYPE_OPTIONS, job.jobType),
                          salary
                            ? `${salary.amount} ${salary.period}`
                            : "Negotiable",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <Chip tone="green">Open</Chip>
                    <ActionLink
                      href={`/jobs/${job.id}`}
                      className="!px-4 !py-1.5 !text-xs"
                    >
                      View details
                    </ActionLink>
                  </div>
                );
              })}
            </SurfaceCard>
          )}
        </section>
      </Container>
    </main>
  );
}

export default function OrganizationDetailPage() {
  return (
    <Suspense fallback={<Spinner label="Loading organization…" />}>
      <OrganizationDetailContent />
    </Suspense>
  );
}
