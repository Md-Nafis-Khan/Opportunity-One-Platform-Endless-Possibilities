import Link from "next/link";

import {
  HomeArrowIcon,
  HomeCalendarIcon,
  HomeClockIcon,
} from "@/components/home/home-icons";
import type { JobSummary } from "@/lib/home-stats";

const JOB_TYPE_STYLES: Record<string, { label: string; className: string }> = {
  FULL_TIME: {
    label: "Full Time",
    className: "border-[#9b87c9] bg-[#efeafb] text-[#5a4a8c]",
  },
  PART_TIME: {
    label: "Part Time",
    className: "border-[#8eafd8] bg-[#e9f1fb] text-[#355c87]",
  },
  CONTRACT: {
    label: "Contract",
    className: "border-[#c08a2e] bg-[#fcf2e2] text-[#8a5e1a]",
  },
  INTERNSHIP: {
    label: "Internship",
    className: "border-[#6ba984] bg-[#e5f4ea] text-[#2c6b48]",
  },
  TEMPORARY: {
    label: "Temporary",
    className: "border-[#a9b8b0] bg-[#eef1ef] text-[#4c6157]",
  },
  REMOTE: {
    label: "Remote",
    className: "border-[#6ba984] bg-[#e5f4ea] text-[#2c6b48]",
  },
};

const WORK_MODE_STYLES: Record<string, { label: string; className: string }> = {
  REMOTE: {
    label: "Remote",
    className: "border-[#6ba984] bg-[#e5f4ea] text-[#2c6b48]",
  },
  HYBRID: {
    label: "Hybrid",
    className: "border-[#8eafd8] bg-[#e9f1fb] text-[#355c87]",
  },
  ON_SITE: {
    label: "On-site",
    className: "border-[#a9b8b0] bg-[#eef1ef] text-[#4c6157]",
  },
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  BDT: "৳",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

const SALARY_PERIOD_LABELS: Record<string, string> = {
  HOUR: "hour",
  DAY: "day",
  MONTH: "month",
  YEAR: "year",
};

function getJobTypeStyle(jobType: string) {
  return (
    JOB_TYPE_STYLES[jobType] ?? {
      label: jobType.replaceAll("_", " "),
      className: "border-[#a9b8b0] bg-[#eef1ef] text-[#4c6157]",
    }
  );
}

function getWorkModeStyle(workMode: string | null) {
  return workMode ? WORK_MODE_STYLES[workMode] ?? null : null;
}

function formatCompactAmount(value: number) {
  const format = (amount: number) =>
    amount
      .toLocaleString("en-US", { maximumFractionDigits: 1 })
      .replace(/\.0$/, "");

  if (value >= 1_000_000) return `${format(value / 1_000_000)}m`;
  if (value >= 1_000) return `${format(value / 1_000)}k`;
  return format(value);
}

function formatSalary(job: JobSummary) {
  const { salaryMin, salaryMax, currency, salaryPeriod } = job;
  if (salaryMin === null && salaryMax === null) return null;

  const code = currency?.toUpperCase() ?? "BDT";
  const symbol = CURRENCY_SYMBOLS[code] ?? `${code} `;
  const amount =
    salaryMin !== null && salaryMax !== null && salaryMin !== salaryMax
      ? `${formatCompactAmount(salaryMin)}–${formatCompactAmount(salaryMax)}`
      : formatCompactAmount(salaryMin ?? salaryMax ?? 0);
  const period = SALARY_PERIOD_LABELS[salaryPeriod?.toUpperCase() ?? "MONTH"] ?? "month";

  return { amount: `${symbol}${amount}`, period: `/ ${period}` };
}

function formatDeadline(deadline: string | null) {
  if (!deadline) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(deadline));
}

function formatPostedDate(createdAt: string | null) {
  if (!createdAt) {
    return { label: "Date unavailable", fullDate: null };
  }

  const date = new Date(createdAt);
  const fullDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
  const daysAgo = Math.floor((Date.now() - date.getTime()) / 86_400_000);

  if (daysAgo <= 0) return { label: "Posted today", fullDate };
  if (daysAgo === 1) return { label: "Posted yesterday", fullDate };
  if (daysAgo <= 30) return { label: `Posted ${daysAgo} days ago`, fullDate };

  return { label: `Posted ${fullDate}`, fullDate };
}

function getOrganizationInitial(name: string) {
  return name.trim()[0]?.toUpperCase() ?? "O";
}

const CHIP_BASE =
  "inline-flex items-center gap-[3px] rounded-full border px-[7px] py-[1px] font-auth-body text-[10px] font-medium leading-[14px] whitespace-nowrap";

type JobCardProps = {
  job: JobSummary;
};

export function JobCard({ job }: JobCardProps) {
  const jobType = getJobTypeStyle(job.jobType);
  const workMode = getWorkModeStyle(job.workMode);
  const deadline = formatDeadline(job.deadline);
  const posted = formatPostedDate(job.createdAt);
  const salary = formatSalary(job);

  return (
    <Link
      href={`/jobs/${job.id}`}
      className="group flex h-full flex-col gap-3 rounded-[14px] border border-[#e8e4dd] bg-white p-4 shadow-[0_1px_1px_#0000000a] transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-[#16352a33] hover:shadow-[0_10px_24px_-16px_rgba(18,36,28,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-[8px] bg-auth-green font-auth-body text-[16px] font-semibold text-white"
        >
          {getOrganizationInitial(job.organizationName)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-body text-[21px] font-bold leading-5.75 tracking-[-0.01em] text-auth-ink transition-colors group-hover:text-auth-green group-hover:underline">
              {job.title}
            </h3>
            <p className="font-auth-body text-[11px] leading-3.75 text-auth-muted">
              {job.organizationName} · {job.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`${CHIP_BASE} ${jobType.className}`}>
              {jobType.label}
            </span>
            {workMode && workMode.label !== jobType.label && (
              <span className={`${CHIP_BASE} ${workMode.className}`}>
                {workMode.label}
              </span>
            )}
            <span
              className={`${CHIP_BASE} ${
                deadline
                  ? "border-[#c08a2e] bg-[#fcf2e2] text-[#8a5e1a]"
                  : "border-[#a9b8b0] bg-[#eef1ef] text-[#4c6157]"
              }`}
            >
              <HomeCalendarIcon className="size-3 shrink-0" />
              {deadline ? `Closes ${deadline}` : "No deadline"}
            </span>
          </div>

          {job.description && (
            <p
              title={job.description}
              className="line-clamp-2 font-auth-body text-[13px] leading-4.75 text-[#8a938e]"
            >
              {job.description}
            </p>
          )}
        </div>
      </div>

      <div className="h-px w-full bg-[#12241c1a]" />

      <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          {salary ? (
            <div className="flex items-baseline gap-1 font-auth-body">
              <span className="text-[16px] font-semibold leading-5.5 text-auth-green">
                {salary.amount}
              </span>
              <span className="text-[10px] leading-3.5 text-auth-muted">
                {salary.period}
              </span>
            </div>
          ) : (
            <span className="font-auth-body text-[11px] leading-4 text-auth-muted">
              Salary not listed
            </span>
          )}
          <time
            dateTime={job.createdAt ?? undefined}
            title={posted.fullDate ?? undefined}
            className="inline-flex items-center gap-1 font-auth-body text-[11px] leading-4 text-[#8a938e]"
          >
            <HomeClockIcon className="size-3 shrink-0 text-[#8a938e]" />
            {posted.label}
          </time>
        </div>

        <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-auth-green px-2.5 py-1.5 font-auth-body text-[11px] font-medium leading-4 text-auth-green transition-colors group-hover:bg-auth-green group-hover:text-white">
          View job
          <HomeArrowIcon className="size-3 text-current" />
        </span>
      </div>
    </Link>
  );
}
