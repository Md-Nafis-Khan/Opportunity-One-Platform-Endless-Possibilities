import Link from "next/link";

import type {
  Engagement,
  EngagementStatus,
} from "@/lib/engagement.types";

interface EngagementCardProps {
  engagement: Engagement;
}

const statusStyles: Record<EngagementStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  COMPLETED: "bg-blue-50 text-blue-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

function formatDate(value?: string | null): string {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function EngagementCard({
  engagement,
}: EngagementCardProps) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/40 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[engagement.status]}`}
          >
            {engagement.status.replaceAll("_", " ")}
          </span>

          <h2 className="mt-3 text-lg font-semibold">
            Engagement
          </h2>

          <p className="mt-2 break-all text-xs text-muted-foreground">
            ID: {engagement.id}
          </p>
        </div>

        <div className="shrink-0">
          <p className="text-xs text-muted-foreground">
            Started
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatDate(engagement.startedAt)}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">
            Client user ID
          </p>
          <p className="mt-1 break-all text-sm font-medium">
            {engagement.clientUserId}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">
            Freelancer user ID
          </p>
          <p className="mt-1 break-all text-sm font-medium">
            {engagement.freelancerUserId}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="text-xs text-muted-foreground">
          <p>
            {engagement.milestones?.length ?? 0} milestones
          </p>
          <p className="mt-1">
            Completed: {formatDate(engagement.completedAt)}
          </p>
        </div>

        <Link
          href={`/engagements/${engagement.id}`}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          View engagement
        </Link>
      </div>
    </article>
  );
}