
"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { SaveOpportunityButton } from "@/components/saved-opportunities/save-opportunity-button";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  JobOpportunitySummary,
  ProjectOpportunitySummary,
  SavedOpportunityItem,
  SavedTargetType,
} from "@/Resources/SavedOpportunity/API/SavedOpportunityApi";
import { SavedOpportunityServiceInstance } from "@/Resources/SavedOpportunity/Services/SavedOpportunityServices";

const PAGE_SIZE = 10;

const pagerButtonClass =
  "rounded-full border border-auth-green/15 bg-white px-4 py-1.5 text-sm font-medium text-auth-green transition hover:bg-auth-green/5 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";

function formatAmountRange(
  min: string | null,
  max: string | null,
  currency: string,
): string {
  const format = (value: string | null) => {
    if (!value) return null;

    const amount = Number(value);

    return Number.isFinite(amount)
      ? `${currency} ${amount.toLocaleString("en-US")}`
      : `${currency} ${value}`;
  };

  const low = format(min);
  const high = format(max);

  if (low && high) {
    return low === high ? low : `${low} – ${high}`;
  }

  return low ?? high ?? currency;
}

function friendlyEnum(value: string): string {
  return value
    .replaceAll("_", " ")
    .split(" ")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
}

function JobDetails({ job }: { job: JobOpportunitySummary }) {
  const meta = [
    friendlyEnum(job.jobType),
    friendlyEnum(job.workMode),
    job.location,
    job.organizationName,
  ].filter(Boolean);

  return (
    <>
      <p className="mt-1 text-sm text-auth-muted">
        {formatAmountRange(job.salaryMin, job.salaryMax, job.currency)}
        {" · "}
        {friendlyEnum(job.status)}
        {job.deadline ? ` · Deadline ${formatDate(job.deadline)}` : ""}
      </p>

      <p className="mt-0.5 text-sm text-auth-muted">
        {meta.join(" · ")}
      </p>
    </>
  );
}

function ProjectDetails({
  project,
}: {
  project: ProjectOpportunitySummary;
}) {
  return (
    <p className="mt-1 text-sm text-auth-muted">
      {friendlyEnum(project.projectType)}
      {" · "}
      {formatAmountRange(
        project.budgetMin,
        project.budgetMax,
        project.currency,
      )}
      {" · "}
      {friendlyEnum(project.status)}
      {project.deadline ? ` · Deadline ${formatDate(project.deadline)}` : ""}
    </p>
  );
}

export default function SavedOpportunitiesPage() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<SavedTargetType | "">("");

  const listQuery = useQuery({
    queryKey: [
      "saved-opportunities",
      {
        page,
        limit: PAGE_SIZE,
        targetType: typeFilter || undefined,
      },
    ],
    queryFn: () =>
      SavedOpportunityServiceInstance.list({
        page,
        limit: PAGE_SIZE,
        ...(typeFilter ? { targetType: typeFilter } : {}),
      }),
  });

  const meta = listQuery.data?.meta;
  const items = listQuery.data?.data ?? [];

  function handleTypeFilterChange(value: SavedTargetType | "") {
    setTypeFilter(value);
    setPage(1);
  }

  return (
    <main className="flex-1 bg-auth-paper px-6 py-10 font-body text-auth-ink lg:px-10 lg:py-14">
      <div className="mx-auto w-full max-w-[860px] space-y-6">
        <header className="border-b border-auth-green/10 pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[2px] text-auth-amber">
            SAVED OPPORTUNITIES
          </p>

          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-auth-green lg:text-4xl">
            Saved opportunities
          </h1>

          <p className="mt-2 text-sm text-auth-muted">
            {meta
              ? `${meta.total} saved`
              : "Jobs and freelance briefs you saved for later."}
          </p>
        </header>

        <div
          className="flex overflow-hidden rounded-full border border-auth-green/15 bg-white"
          role="group"
          aria-label="Saved opportunity type filter"
        >
          {(
            [
              { value: "", label: "All" },
              { value: "JOB", label: "Jobs" },
              { value: "PROJECT", label: "Projects" },
            ] as const
          ).map((option) => (
            <button
              key={option.value || "all"}
              type="button"
              aria-pressed={typeFilter === option.value}
              onClick={() => handleTypeFilterChange(option.value)}
              className={cn(
                "h-10 px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-auth-green",
                typeFilter === option.value
                  ? "bg-auth-green text-white"
                  : "text-auth-green hover:bg-auth-green/5",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {listQuery.isLoading ? (
          <p role="status" className="text-sm text-auth-muted">
            Loading saved opportunities…
          </p>
        ) : listQuery.isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-auth-danger/20 bg-auth-danger-soft p-6 text-center"
          >
            <p className="font-semibold text-auth-danger">
              We couldn&apos;t load your saved opportunities.
            </p>

            <p className="mt-1 text-sm text-auth-muted">
              {getApiErrorMessage(listQuery.error) ||
                "Check your connection and try again."}
            </p>

            <button
              type="button"
              onClick={() => void listQuery.refetch()}
              className={`${pagerButtonClass} mt-4`}
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-auth-green/10 bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-auth-muted">
              {typeFilter
                ? "No saved opportunities match this filter."
                : "You have not saved any opportunities yet."}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <SavedItemRow key={item.id} item={item} />
            ))}
          </ul>
        )}

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-auth-muted">
            <span>
              Page {meta.page} of {meta.totalPages}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                className={pagerButtonClass}
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
                className={pagerButtonClass}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function SavedItemRow({ item }: { item: SavedOpportunityItem }) {
  const opportunity = item.opportunity;

  const isProject =
    opportunity !== null &&
    item.targetType === "PROJECT" &&
    "projectType" in opportunity;

  return (
    <li className="rounded-2xl border border-auth-green/10 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {isProject ? (
            <Link
              href={`/projects/${item.targetId}`}
              className="text-sm font-semibold text-auth-ink transition hover:text-auth-green hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
            >
              {opportunity.title}
            </Link>
          ) : (
            <p className="text-sm font-semibold text-auth-ink">
              {opportunity?.title ?? "No longer available"}
            </p>
          )}

          {opportunity &&
            item.targetType === "JOB" &&
            "jobType" in opportunity && <JobDetails job={opportunity} />}

          {isProject && <ProjectDetails project={opportunity} />}

          <p className="mt-2 text-xs text-auth-subtle">
            {item.targetType === "JOB" ? "Job" : "Project"} · Saved{" "}
            {formatDateTime(item.createdAt)}
          </p>

          {!opportunity && (
            <p className="mt-1 text-xs text-auth-muted">
              This opportunity is no longer available. You can remove it from
              your saved list.
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <SaveOpportunityButton
            targetType={item.targetType}
            targetId={item.targetId}
            savedId={item.id}
            variant="secondary"
            title="Remove from saved opportunities"
          />
        </div>
      </div>
    </li>
  );
}
