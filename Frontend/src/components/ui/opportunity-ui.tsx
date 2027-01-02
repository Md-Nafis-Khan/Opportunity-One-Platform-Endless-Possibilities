"use client";

import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type {
  JobItem,
  JobType,
  SalaryPeriod,
  WorkMode,
} from "@/Resources/Job/API/JobApi";
import type { ApplicationStatus } from "@/Resources/Application/API/ApplicationApi";

export const JOB_TYPE_OPTIONS: { value: JobType; label: string }[] = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "INTERNSHIP", label: "Internship" },
  { value: "TEMPORARY", label: "Temporary" },
  { value: "REMOTE", label: "Remote" },
];

export const WORK_MODE_OPTIONS: { value: WorkMode; label: string }[] = [
  { value: "ON_SITE", label: "On-site" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "REMOTE", label: "Remote" },
];

export const SALARY_PERIOD_OPTIONS: { value: SalaryPeriod; label: string }[] = [
  { value: "HOUR", label: "Per hour" },
  { value: "DAY", label: "Per day" },
  { value: "MONTH", label: "Per month" },
  { value: "YEAR", label: "Per year" },
];

export const APPLICATION_STATUS_OPTIONS: {
  value: ApplicationStatus;
  label: string;
}[] = [
  { value: "PENDING", label: "Pending" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "WITHDRAWN", label: "Withdrawn" },
];

const CURRENCY_SYMBOLS: Record<string, string> = {
  BDT: "৳",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

const PERIOD_LABELS: Record<string, string> = {
  HOUR: "hour",
  DAY: "day",
  MONTH: "month",
  YEAR: "year",
};

export function labelOf(
  list: { value: string; label: string }[],
  value?: string | null,
): string {
  if (!value) return "";
  return (
    list.find((item) => item.value === value)?.label ??
    value
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/^\w|\s\w/g, (c) => c.toUpperCase())
  );
}

function formatCompact(n: number): string {
  const fmt = (v: number) =>
    v.toLocaleString("en-US", { maximumFractionDigits: 1 }).replace(/\.0$/, "");
  if (n >= 1_000_000) return `${fmt(n / 1_000_000)}m`;
  if (n >= 1_000) return `${fmt(n / 1_000)}k`;
  return fmt(n);
}

export function formatSalary(
  job: Pick<JobItem, "salaryMin" | "salaryMax" | "currency" | "salaryPeriod">,
): { amount: string; period: string } | null {
  const min =
    job.salaryMin !== null && job.salaryMin !== undefined && job.salaryMin !== ""
      ? Number(job.salaryMin)
      : null;
  const max =
    job.salaryMax !== null && job.salaryMax !== undefined && job.salaryMax !== ""
      ? Number(job.salaryMax)
      : null;

  if (
    (min === null || Number.isNaN(min)) &&
    (max === null || Number.isNaN(max))
  ) {
    return null;
  }

  const code = (job.currency || "BDT").toUpperCase();
  const symbol = CURRENCY_SYMBOLS[code] ?? `${code} `;
  const validMin = min !== null && !Number.isNaN(min) ? min : null;
  const validMax = max !== null && !Number.isNaN(max) ? max : null;

  const range =
    validMin !== null && validMax !== null && validMin !== validMax
      ? `${formatCompact(validMin)}–${formatCompact(validMax)}`
      : formatCompact((validMin ?? validMax) as number);

  const period = PERIOD_LABELS[(job.salaryPeriod || "MONTH").toUpperCase()] ?? "month";
  return { amount: `${symbol}${range}`, period: `/ ${period}` };
}

export function daysUntil(value?: string | null): number | null {
  if (!value) return null;
  const ms = new Date(value).getTime();
  if (Number.isNaN(ms)) return null;
  return Math.ceil((ms - Date.now()) / 86_400_000);
}

export function postedAgo(value?: string | null): string {
  if (!value) return "";
  const ms = new Date(value).getTime();
  if (Number.isNaN(ms)) return "";
  const days = Math.floor((Date.now() - ms) / 86_400_000);
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  if (days <= 30) return `Posted ${days} days ago`;
  return `Posted ${new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

export function toDateInput(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

/* ---------- Buttons ---------- */
type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "amber";

const btnVariants: Record<BtnVariant, string> = {
  primary:
    "bg-auth-green text-white hover:opacity-90 active:opacity-80",
  amber:
    "bg-auth-amber text-auth-green hover:opacity-90",
  secondary:
    "border border-auth-green/25 bg-white text-auth-green hover:bg-auth-green/5",
  ghost: "text-auth-green hover:bg-auth-green/10",
  danger: "bg-auth-danger text-white hover:opacity-90",
};

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-green";

export function ActionButton({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  return (
    <button
      type={props.type ?? "button"}
      className={cn(btnBase, btnVariants[variant], className)}
      {...props}
    />
  );
}

export function ActionLink({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: BtnVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cn(btnBase, btnVariants[variant], className)}>
      {children}
    </Link>
  );
}

/* ---------- Chips & Badges ---------- */
const chipTones = {
  violet: "border-[#9b87c9] bg-[#efeafb] text-[#5a4a8c]",
  green: "border-[#6ba984] bg-[#e5f4ea] text-[#2c6b48]",
  amber: "border-[#c08a2e] bg-[#fcf2e2] text-[#8a5e1a]",
  gray: "border-[#d8dcd5] bg-[#f4f5f2] text-[#4c6157]",
  red: "border-[#e3a29d] bg-auth-danger-soft text-auth-danger",
  blue: "border-[#8eafd8] bg-[#e9f1fb] text-[#355c87]",
};

export function Chip({
  children,
  tone = "gray",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof chipTones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        chipTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function jobTypeTone(type?: string): keyof typeof chipTones {
  if (type === "REMOTE" || type === "INTERNSHIP") return "green";
  if (type === "CONTRACT") return "amber";
  if (type === "PART_TIME") return "blue";
  if (type === "TEMPORARY") return "gray";
  return "violet";
}

const statusToneMap: Record<string, keyof typeof chipTones> = {
  OPEN: "green",
  DRAFT: "gray",
  CLOSED: "red",
  PENDING: "blue",
  REVIEWING: "amber",
  ACCEPTED: "green",
  APPROVED: "green",
  REJECTED: "red",
  WITHDRAWN: "gray",
};

export function StatusBadge({ status }: { status?: string | null }) {
  if (!status) return null;
  const label = status.charAt(0) + status.slice(1).toLowerCase();
  return <Chip tone={statusToneMap[status] ?? "gray"}>{label}</Chip>;
}

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-[#e5f4ea] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#2c6b48]",
        className,
      )}
    >
      <CheckCircle2 className="size-3.5" aria-hidden="true" />
      Verified
    </span>
  );
}

/* ---------- Form Controls ---------- */
export const inputCls =
  "w-full rounded-lg border border-auth-green/20 bg-white px-3.5 py-2 text-sm text-auth-ink outline-none placeholder:text-auth-subtle focus:border-auth-green focus:ring-2 focus:ring-auth-green/15 disabled:bg-auth-paper disabled:text-auth-muted";

export function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-auth-ink">
        <span>
          {label}
          {required && <span className="text-auth-danger"> *</span>}
        </span>
        {hint && <span className="font-normal text-auth-muted">{hint}</span>}
      </span>
      {children}
      {error && (
        <span className="mt-1 block text-xs text-auth-danger">{error}</span>
      )}
    </label>
  );
}

/* ---------- Surfaces & States ---------- */
export function SurfaceCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-auth-green/10 bg-white p-5 shadow-soft",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      className="flex items-center justify-center gap-2.5 py-16 text-sm text-auth-muted"
      role="status"
    >
      <Loader2 className="size-5 animate-spin text-auth-green" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-auth-danger/30 bg-auth-danger-soft px-4 py-3 text-sm text-auth-danger"
    >
      <span>{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-semibold underline">
          Retry
        </button>
      )}
    </div>
  );
}

export function NoticeBanner({
  tone = "green",
  children,
}: {
  tone?: "green" | "red" | "amber";
  children: ReactNode;
}) {
  const styles = {
    green: "border-[#6ba984] bg-[#e5f4ea] text-[#2c6b48]",
    red: "border-auth-danger/30 bg-auth-danger-soft text-auth-danger",
    amber: "border-[#c08a2e] bg-[#fcf2e2] text-[#8a5e1a]",
  }[tone];

  return (
    <div
      role={tone === "red" ? "alert" : "status"}
      className={cn("rounded-xl border px-4 py-3 text-sm", styles)}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-auth-green/20 bg-white/70 px-6 py-14 text-center">
      <p className="font-display text-lg font-semibold text-auth-green">
        {title}
      </p>
      {children && (
        <div className="mt-2 text-sm text-auth-muted">{children}</div>
      )}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onPage,
}: {
  page: number;
  totalPages: number;
  onPage: (next: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-center gap-3 text-sm">
      <ActionButton
        variant="secondary"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Previous
      </ActionButton>
      <span className="text-auth-muted">
        Page {page} of {totalPages}
      </span>
      <ActionButton
        variant="secondary"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}
      >
        Next
      </ActionButton>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  danger,
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md rounded-2xl border border-auth-green/10 bg-white p-6 shadow-panel">
        <h2 className="font-display text-lg font-semibold text-auth-green">
          {title}
        </h2>
        <div className="mt-2 text-sm leading-6 text-auth-muted">{message}</div>
        <div className="mt-6 flex justify-end gap-2.5">
          <ActionButton variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </ActionButton>
          <ActionButton
            variant={danger ? "danger" : "primary"}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Working…" : confirmLabel}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
