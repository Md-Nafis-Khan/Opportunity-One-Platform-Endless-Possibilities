import Link from "next/link";

import { HomeArrowIcon } from "@/components/home/home-icons";
import { JobCard } from "@/components/home/job-card";
import type { JobSummary } from "@/lib/home-stats";

type LatestJobsSectionProps = {
  jobs: JobSummary[] | null;
};

export function LatestJobsSection({ jobs }: LatestJobsSectionProps) {
  return (
    <section
      aria-labelledby="latest-jobs-heading"
      className="w-full border-t border-[#12241c14] bg-auth-paper font-auth-body"
    >
      <div className="mx-auto w-full max-w-[1180px] px-6 py-12 sm:px-10 sm:py-14 lg:py-16 xl:px-0">
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-10 bg-auth-amber" />
              <p className="text-[11px] font-normal uppercase leading-4 tracking-[0.18em] text-auth-muted">
                Fresh on the board
              </p>
            </div>
            <h2
              id="latest-jobs-heading"
              className="text-[30px] font-display font-semibold leading-tight tracking-[-0.02em] text-auth-green sm:text-[40px]"
            >
              Latest jobs
            </h2>
          </div>

          <Link
            href="/jobs"
            className="inline-flex w-fit items-center gap-2 text-[14px] font-semibold leading-[22px] text-auth-green underline decoration-auth-amber decoration-2 underline-offset-[6px] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-auth-green"
          >
            View all jobs
            <HomeArrowIcon className="size-3.5 text-auth-green" />
          </Link>
        </div>

        {jobs === null ? (
          <div
            role="status"
            className="rounded-[16px] border border-[#e8e4dd] bg-white p-8 text-center text-[15px] leading-6 text-auth-muted"
          >
            Latest jobs are unavailable right now. Please try again later.
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-[16px] border border-[#e8e4dd] bg-white p-8 text-center text-[15px] leading-6 text-auth-muted">
            No open jobs yet. Check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
