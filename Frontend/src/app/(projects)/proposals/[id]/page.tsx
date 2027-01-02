
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { getProposalById } from "@/lib/proposals-api";
import type { Proposal } from "@/lib/proposal.types";
import ProposalWithdrawalControl from "./_components/proposal-withdrawal-control";

interface ProposalDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

const statusStyles: Record<Proposal["status"], string> = {
  SUBMITTED: "bg-blue-100 text-blue-800",
  ACCEPTED: "bg-green-100 text-green-800",
  DECLINED: "bg-red-100 text-red-800",
  WITHDRAWN: "bg-muted text-muted-foreground",
};

function formatProjectBudget(
  minimum: number | null | undefined,
  maximum: number | null | undefined,
  currency: string,
): string {
  const formatAmount = (value: number) =>
    `${currency} ${Number(value).toLocaleString("en-BD")}`;

  if (minimum == null && maximum == null) {
    return "Not specified";
  }

  if (minimum == null) {
    return `Up to ${formatAmount(maximum!)}`;
  }

  if (maximum == null) {
    return `From ${formatAmount(minimum)}`;
  }

  return `${formatAmount(minimum)} – ${formatAmount(maximum)}`;
}

export default async function ProposalDetailPage({
  params,
}: ProposalDetailPageProps) {
  const { id } = await params;

  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  let proposal: Proposal;

  try {
    proposal = await getProposalById(id, cookieHeader);
  } catch {
    notFound();
  }

  const project = proposal.project;
  const applicantId =
    proposal.applicant?.id ?? proposal.freelancer?.id ?? null;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/proposals"
          className="text-sm font-medium text-primary hover:underline"
        >
          &larr; Back to my proposals
        </Link>
      </div>

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Proposal details
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {project?.title ?? "Project proposal"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Submitted on{" "}
            {new Date(proposal.createdAt).toLocaleDateString("en-GB")}
          </p>
        </div>

        <span
          className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
            statusStyles[proposal.status]
          }`}
        >
          {proposal.status.replace("_", " ")}
        </span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">Your cover letter</h2>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
              {proposal.coverLetter}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">
              Project information
            </h2>

            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">
                  Project title
                </dt>
                <dd className="mt-1 font-medium">
                  {project?.title ?? "Not available"}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-muted-foreground">
                  Project type
                </dt>
                <dd className="mt-1 font-medium">
                  {project?.projectType === "HOURLY"
                    ? "Hourly"
                    : project?.projectType === "FIXED_PRICE"
                      ? "Fixed price"
                      : "Not available"}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-muted-foreground">
                  Project budget
                </dt>
                <dd className="mt-1 font-medium">
                  {formatProjectBudget(
                    project?.budgetMin,
                    project?.budgetMax,
                    project?.currency ?? "BDT",
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-muted-foreground">
                  Project status
                </dt>
                <dd className="mt-1 font-medium">
                  {project?.status?.replace("_", " ") ?? "Not available"}
                </dd>
              </div>
            </dl>

            {project?.id && (
              <Link
                href={`/projects/${project.id}`}
                className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
              >
                View project &rarr;
              </Link>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-semibold">Your proposed amount</h2>

            <p className="mt-3 text-2xl font-bold">
              {project?.currency ?? "BDT"}{" "}
              {Number(proposal.proposedAmount).toLocaleString("en-BD")}
            </p>

            {project?.projectType === "HOURLY" &&
              proposal.proposedRate != null && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Proposed hourly rate:{" "}
                  {project.currency}{" "}
                  {Number(proposal.proposedRate).toLocaleString("en-BD")}
                  /hour
                </p>
              )}
          </div>

          <ProposalWithdrawalControl
            proposalId={proposal.id}
            applicantId={applicantId}
            status={proposal.status}
          />
        </aside>
      </div>
    </main>
  );
}
