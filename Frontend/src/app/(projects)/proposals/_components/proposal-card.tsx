import Link from "next/link";
import type { Proposal } from "@/lib/proposal.types";

interface ProposalCardProps {
  proposal: Proposal;
}

const statusStyles: Record<Proposal["status"], string> = {
  SUBMITTED: "bg-blue-100 text-blue-800",
  ACCEPTED: "bg-green-100 text-green-800",
  DECLINED: "bg-red-100 text-red-800",
  WITHDRAWN: "bg-muted text-muted-foreground",
};

function formatAmount(value: number, currency: string): string {
  return `${currency} ${Number(value).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}

export function ProposalCard({ proposal }: ProposalCardProps) {
  const project = proposal.project;
  const currency = project?.currency ?? "BDT";
  const isHourly = project?.projectType === "HOURLY";

  return (
    <article className="rounded-xl border border-border bg-card p-5 transition hover:border-primary/40 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <Link
            href={`/proposals/${proposal.id}`}
            className="text-lg font-semibold transition hover:text-primary"
          >
            {project?.title ?? "Project proposal"}
          </Link>

          <p className="mt-2 text-sm text-muted-foreground">
            Submitted{" "}
            {new Date(proposal.createdAt).toLocaleDateString("en-GB")}
          </p>
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${statusStyles[proposal.status]}`}
        >
          {proposal.status.replace("_", " ")}
        </span>
      </div>

      <div className="mt-5 grid gap-4 rounded-lg bg-muted/40 p-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Proposed amount</p>
          <p className="mt-1 font-semibold">
            {formatAmount(proposal.proposedAmount, currency)}
          </p>
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Project type</p>
          <p className="mt-1 font-semibold">
            {isHourly
              ? "Hourly"
              : project?.projectType === "FIXED_PRICE"
                ? "Fixed price"
                : "Not available"}
          </p>
        </div>

        {isHourly && (
          <div>
            <p className="text-xs text-muted-foreground">
              Proposed hourly rate
            </p>
            <p className="mt-1 font-semibold">
              {proposal.proposedRate !== null
                ? `${formatAmount(proposal.proposedRate, currency)} / hour`
                : "Not provided"}
            </p>
          </div>
        )}
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
        {proposal.coverLetter}
      </p>

      <div className="mt-5 flex justify-end">
        <Link
          href={`/proposals/${proposal.id}`}
          className="text-sm font-medium text-primary hover:underline"
        >
          View proposal &rarr;
        </Link>
      </div>
    </article>
  );
}