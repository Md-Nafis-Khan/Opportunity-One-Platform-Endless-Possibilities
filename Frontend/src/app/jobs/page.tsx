"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Calendar, Clock, MapPin, Search } from "lucide-react";

import { Container } from "@/components/layout/container";
import { OrganizationLogo } from "@/components/organizations/organization-logo";
import { SaveOpportunityButton } from "@/components/saved-opportunities/save-opportunity-button";
import {
  ActionLink,
  Chip,
  daysUntil,
  EmptyState,
  ErrorBanner,
  formatSalary,
  JOB_TYPE_OPTIONS,
  jobTypeTone,
  labelOf,
  Pagination,
  postedAgo,
  Spinner,
  SurfaceCard,
  WORK_MODE_OPTIONS,
} from "@/components/ui/opportunity-ui";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import type { JobItem, JobType } from "@/Resources/Job/API/JobApi";
import { JobServiceInstance } from "@/Resources/Job/Services/JobServices";

const LIMIT = 10;

function JobRowCard({ job }: { job: JobItem }) {
  const org = job.organization;
  const orgName = org?.name ?? "Organization";
  const salary = formatSalary(job);
  const closesIn = daysUntil(job.deadline);

  return (
    <article className="rounded-2xl border border-auth-green/10 bg-white p-5 shadow-soft transition hover:border-auth-green/25 hover:shadow-lift">
      <div className="flex flex-col gap-4 sm:flex-row">
        <OrganizationLogo name={orgName} logo={org?.logo ?? null} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                href={`/jobs/${job.id}`}
                className="font-display text-lg font-bold text-auth-ink hover:text-auth-green hover:underline"
              >
                {job.title}
              </Link>
              <p className="mt-0.5 text-xs text-auth-muted">
                {[orgName, job.location].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Chip tone="green">● OPEN</Chip>
              <SaveOpportunityButton
                targetType="JOB"
                targetId={job.id}
                variant="small"
              />
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <Chip tone={jobTypeTone(job.jobType)}>
              {labelOf(JOB_TYPE_OPTIONS, job.jobType)}
            </Chip>
            {job.workMode && job.workMode !== job.jobType && (
              <Chip tone="green">
                {labelOf(WORK_MODE_OPTIONS, job.workMode)}
              </Chip>
            )}
            {job.deadline && (
              <Chip tone="amber">
                <Calendar className="size-3" aria-hidden="true" />
                Closes {formatDate(job.deadline)}
                {closesIn !== null && closesIn >= 0 && closesIn <= 7
                  ? ` · ${closesIn}d left`
                  : ""}
              </Chip>
            )}
          </div>

          <p className="mt-3 line-clamp-2 text-sm leading-6 text-auth-muted">
            {job.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-auth-green/10 pt-3">
            <div className="flex flex-wrap items-baseline gap-3">
              {salary ? (
                <span className="font-display text-lg font-bold text-auth-green">
                  {salary.amount}{" "}
                  <span className="text-xs font-normal text-auth-muted">
                    {salary.period}
                  </span>
                </span>
              ) : (
                <span className="text-xs text-auth-muted">
                  Salary negotiable
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs text-auth-subtle">
                <Clock className="size-3" aria-hidden="true" />
                {postedAgo(job.createdAt)}
              </span>
            </div>

            <ActionLink
              href={`/jobs/${job.id}`}
              variant="secondary"
              className="!px-3.5 !py-1.5 !text-xs"
            >
              View job
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </ActionLink>
          </div>
        </div>
      </div>
    </article>
  );
}

function JobsBoardContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? searchParams.get("search") ?? "";
  const location = searchParams.get("location") ?? "";
  const jobType = (searchParams.get("jobType") ?? "") as JobType | "";
  const organizationId = searchParams.get("organizationId") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);

  const [searchDraft, setSearchDraft] = useState(q);
  const [locationDraft, setLocationDraft] = useState(location);
  const [syncedQ, setSyncedQ] = useState(q);
  const [syncedLocation, setSyncedLocation] = useState(location);

  if (q !== syncedQ) {
    setSyncedQ(q);
    setSearchDraft(q);
  }
  if (location !== syncedLocation) {
    setSyncedLocation(location);
    setLocationDraft(location);
  }

  const updateParams = (
    patch: Record<string, string | null>,
    keepPage = false,
  ) => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("search");
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!keepPage) next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    if (searchDraft === q) return;
    const timer = setTimeout(
      () => updateParams({ q: searchDraft.trim() || null }),
      350,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDraft]);

  const jobsQuery = useQuery({
    queryKey: [
      "jobs",
      "public-board",
      { page, limit: LIMIT, q, location, jobType, organizationId },
    ],
    queryFn: () =>
      JobServiceInstance.list({
        page,
        limit: LIMIT,
        ...(q ? { search: q } : {}),
        ...(location ? { location } : {}),
        ...(jobType ? { jobType } : {}),
        ...(organizationId ? { organizationId } : {}),
      }),
  });

  const hasFilters = Boolean(q || location || jobType || organizationId);
  const data = jobsQuery.data;

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-auth-muted">Job board</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-auth-green sm:text-4xl">
              Open positions
            </h1>
          </div>
          <Link
            href="/projects"
            className="text-sm font-semibold text-auth-green underline underline-offset-4 hover:opacity-80"
          >
            Looking for freelance work?
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside>
            <SurfaceCard className="space-y-5 !p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-auth-green">
                  Filters
                </h2>
                <button
                  type="button"
                  disabled={!hasFilters}
                  onClick={() => router.replace(pathname)}
                  className="text-xs font-semibold text-auth-green underline disabled:opacity-40"
                >
                  Clear all
                </button>
              </div>

              <div>
                <label
                  htmlFor="jobs-search"
                  className="eyebrow mb-2 block text-auth-muted"
                >
                  Search
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-auth-subtle"
                    aria-hidden="true"
                  />
                  <input
                    id="jobs-search"
                    value={searchDraft}
                    onChange={(e) => setSearchDraft(e.target.value)}
                    placeholder="Title or organization"
                    className="w-full rounded-lg border border-auth-green/15 bg-auth-paper py-2 pl-9 pr-3 text-sm text-auth-ink outline-none focus:border-auth-green"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="jobs-location"
                  className="eyebrow mb-2 block text-auth-muted"
                >
                  Location
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-auth-subtle"
                    aria-hidden="true"
                  />
                  <input
                    id="jobs-location"
                    value={locationDraft}
                    onChange={(e) => setLocationDraft(e.target.value)}
                    onBlur={() => {
                      if (locationDraft.trim() !== location) {
                        updateParams({ location: locationDraft.trim() || null });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        updateParams({ location: locationDraft.trim() || null });
                      }
                    }}
                    placeholder="City or Remote"
                    className="w-full rounded-lg border border-auth-green/15 bg-auth-paper py-2 pl-9 pr-3 text-sm text-auth-ink outline-none focus:border-auth-green"
                  />
                </div>
              </div>

              <fieldset className="border-t border-auth-green/10 pt-4">
                <legend className="eyebrow mb-2.5 text-auth-muted">
                  Job type
                </legend>
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-auth-ink">
                    <input
                      type="radio"
                      name="jobType"
                      checked={!jobType}
                      onChange={() => updateParams({ jobType: null })}
                      className="size-3.5 accent-auth-green"
                    />
                    All types
                  </label>
                  {JOB_TYPE_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className="flex cursor-pointer items-center gap-2 text-sm text-auth-ink"
                    >
                      <input
                        type="radio"
                        name="jobType"
                        checked={jobType === opt.value}
                        onChange={() => updateParams({ jobType: opt.value })}
                        className="size-3.5 accent-auth-green"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </SurfaceCard>
          </aside>

          <section aria-live="polite">
            {jobsQuery.isLoading && <Spinner label="Loading open jobs…" />}
            {jobsQuery.isError && (
              <ErrorBanner
                message={
                  getApiErrorMessage(jobsQuery.error) ||
                  "Unable to load jobs right now."
                }
                onRetry={() => void jobsQuery.refetch()}
              />
            )}
            {data && !jobsQuery.isLoading && (
              <>
                <p className="mb-3 text-sm font-medium text-auth-ink">
                  {data.total} open job{data.total === 1 ? "" : "s"}
                </p>

                {data.data.length === 0 ? (
                  <EmptyState title="No jobs match your filters">
                    Try clearing a filter or broadening your search terms.
                  </EmptyState>
                ) : (
                  <div className="space-y-4">
                    {data.data.map((job) => (
                      <JobRowCard key={job.id} job={job} />
                    ))}
                  </div>
                )}

                <Pagination
                  page={data.page}
                  totalPages={data.totalPages}
                  onPage={(nextPage) =>
                    updateParams({ page: String(nextPage) }, true)
                  }
                />
              </>
            )}
          </section>
        </div>
      </Container>
    </main>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<Spinner label="Loading job board…" />}>
      <JobsBoardContent />
    </Suspense>
  );
}
