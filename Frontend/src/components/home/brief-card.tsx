import Link from "next/link";

import {
  HomeArrowIcon,
  HomeCalendarIcon,
} from "@/components/home/home-icons";
import type { BriefSummary } from "@/lib/home-stats";

const CURRENCY_SYMBOLS: Record<string, string> = {
  BDT: "৳",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

function formatCompactAmount(value: number) {
  const format = (amount: number) =>
    amount
      .toLocaleString("en-US", { maximumFractionDigits: 1 })
      .replace(/\.0$/, "");

  if (value >= 1_000_000) return `${format(value / 1_000_000)}m`;
  if (value >= 1_000) return `${format(value / 1_000)}k`;
  return format(value);
}

function formatBudget(brief: BriefSummary) {
  const { budgetMin, budgetMax, currency, projectType } = brief;
  if (budgetMin === null && budgetMax === null) return null;

  const code = currency?.toUpperCase() ?? "BDT";
  const symbol = CURRENCY_SYMBOLS[code] ?? `${code} `;
  const amount =
    budgetMin !== null && budgetMax !== null && budgetMin !== budgetMax
      ? `${formatCompactAmount(budgetMin)}–${formatCompactAmount(budgetMax)}`
      : formatCompactAmount(budgetMin ?? budgetMax ?? 0);
  const period = projectType?.toUpperCase() === "HOURLY" ? "/ hr" : "/ project";

  return { amount: `${symbol}${amount}`, period };
}

function formatDeadline(deadline: string | null) {
  if (!deadline) return null;
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(deadline));
}

function formatProjectType(projectType: string | null) {
  if (!projectType?.trim()) return "Open brief";
  const label = projectType.trim().replaceAll("_", " ").toLowerCase();
  return label.charAt(0).toUpperCase() + label.slice(1);
}

type BriefCardProps = {
  brief: BriefSummary;
};

export function BriefCard({ brief }: BriefCardProps) {
  const budget = formatBudget(brief);
  const deadline = formatDeadline(brief.deadline);

  return (
    <Link
      href={`/projects/${brief.id}`}
      className="group relative block border-b border-white/[0.15] py-6 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-auth-amber lg:py-7"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left scale-x-0 bg-auth-amber transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
      />

      <div className="flex flex-col gap-4 md:grid md:grid-cols-[148px_minmax(0,1fr)_auto_40px] md:items-center md:gap-x-7 md:gap-y-0 lg:grid-cols-[160px_minmax(0,1fr)_auto_44px] lg:gap-x-9">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-col md:items-start md:justify-center md:gap-2.5">
          <span className="inline-flex h-6 items-center rounded-[4px] bg-auth-amber px-2.5 font-mono text-[11px] font-bold uppercase leading-none tracking-[0.12em] text-auth-ink">
            {formatProjectType(brief.projectType)}
          </span>
          <span className="inline-flex items-center gap-1.5 font-auth-body text-[13px] leading-[18px] text-white/[0.75]">
            <HomeCalendarIcon className="size-3.5 shrink-0 text-white/[0.55]" />
            {deadline ? `Due ${deadline}` : "No deadline"}
          </span>
        </div>

        <div className="min-w-0">
          <h3 className="break-words font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.015em] text-white transition-colors duration-200 group-hover:text-auth-amber group-focus-visible:text-auth-amber lg:text-[25px]">
            {brief.title}
          </h3>

          {brief.skills.length > 0 ? (
            <ul
              aria-label="Skills needed"
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {brief.skills.map((skill) => (
                <li
                  key={skill}
                  className="inline-flex items-center rounded-full border border-white/[0.16] bg-white/[0.06] px-2.5 py-1 font-auth-body text-[12px] font-medium leading-4 text-white/[0.85]"
                >
                  {skill}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 font-auth-body text-[13px] leading-4 text-white/[0.55]">
              Skills not listed
            </p>
          )}
        </div>

        <div className="flex items-end justify-between gap-4 md:contents">
          {budget ? (
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 md:flex-col md:flex-nowrap md:items-end md:justify-center md:gap-0.5 md:text-right">
              <span className="font-display text-[28px] font-semibold leading-none tracking-[-0.02em] text-auth-amber tabular-nums lg:text-[32px]">
                {budget.amount}
              </span>
              <span className="font-auth-body text-[13px] leading-4 text-white/[0.6]">
                {budget.period}
              </span>
            </div>
          ) : (
            <span className="font-auth-body text-[13px] leading-5 text-white/[0.65] md:text-right">
              Budget not listed
            </span>
          )}

          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center justify-self-end rounded-full border border-white/20 text-white transition-[background-color,border-color,color] duration-200 group-hover:border-auth-amber group-hover:bg-auth-amber group-hover:text-auth-ink group-focus-visible:border-auth-amber group-focus-visible:bg-auth-amber group-focus-visible:text-auth-ink motion-reduce:transition-none lg:size-11"
          >
            <HomeArrowIcon className="size-3.5" />
          </span>
          <span className="sr-only">View brief</span>
        </div>
      </div>
    </Link>
  );
}
