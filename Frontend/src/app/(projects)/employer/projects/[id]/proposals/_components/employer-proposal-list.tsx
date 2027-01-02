"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import type {
  PaginatedProposals,
  Proposal,
} from "@/lib/proposal.types";

import {
  acceptProposal,
  declineProposal,
  getProjectProposals,
} from "@/lib/proposals-api";

interface EmployerProposalListProps {
  projectId: string;
}

const statusStyles: Record<Proposal["status"], string> = {
  SUBMITTED: "bg-blue-100 text-blue-800",
  ACCEPTED: "bg-green-100 text-green-800",
  DECLINED: "bg-red-100 text-red-800",
  WITHDRAWN: "bg-gray-100 text-gray-700",
};

function formatAmount(value: number, currency: string): string {
  return `${currency} ${Number(value).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}

export default function EmployerProposalList({
  projectId,
}: EmployerProposalListProps) {
  const [result, setResult] = useState<PaginatedProposals | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadProposals = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getProjectProposals(projectId);
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load project proposals.",
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadProposals();
  }, [loadProposals]);

  async function handleDecision(
    proposal: Proposal,
    decision: "accept" | "decline",
  ) {
    const actionLabel = decision === "accept" ? "accept" : "decline";

    if (
      !window.confirm(
        `Are you sure you want to ${actionLabel} this proposal?`,
      )
    ) {
      return;
    }

    setProcessingId(proposal.id);
    setError("");

    try {
      if (decision === "accept") {
        await acceptProposal(projectId, proposal.id);
      } else {
        await declineProposal(projectId, proposal.id);
      }

      await loadProposals();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${actionLabel} proposal.`,
      );
    } finally {
      setProcessingId(null);
    }
  }

  if (loading && !result) {
    return (
      <div className="space-y-4" aria-label="Loading proposals">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-44 animate-pulse rounded-xl border border-border bg-muted/40"
          />
        ))}
      </div>
    );
  }

  if (error && !result) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6">
        <h2 className="font-semibold">Unable to load proposals</h2>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <button
          type="button"
          onClick={() => void loadProposals()}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
      </div>
    );
  }

  const proposals = result?.data ?? [];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {result?.total ?? proposals.length} proposal(s) received
        </p>

        <button
          type="button"
          onClick={() => void loadProposals()}
          disabled={loading}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      {proposals.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center">
          <h2 className="text-lg font-semibold">No proposals yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Proposals submitted for this project will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((proposal) => {
            const applicant = proposal.freelancer;
            const isProcessing = processingId === proposal.id;
            const canDecide = proposal.status === "SUBMITTED";
            const currency = proposal.project?.currency ?? "BDT";
            const isHourly = proposal.project?.projectType === "HOURLY";

            return (
              <article
                key={proposal.id}
                className="rounded-xl border border-border bg-card p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {applicant?.fullName ?? "Applicant"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Submitted{" "}
                      {new Date(proposal.createdAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[proposal.status]}`}
                  >
                    {proposal.status.replace("_", " ")}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 rounded-lg bg-muted/40 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Proposed amount
                    </p>
                    <p className="mt-1 font-semibold">
                      {formatAmount(proposal.proposedAmount, currency)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Project type
                    </p>
                    <p className="mt-1 font-semibold">
                      {isHourly ? "Hourly" : "Fixed price"}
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

                <div className="mt-5">
                  <h3 className="text-sm font-semibold">Cover letter</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                    {proposal.coverLetter}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <Link
                    href={`/proposals/${proposal.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View proposal details
                  </Link>

                  {canDecide && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isProcessing || processingId !== null}
                        onClick={() => void handleDecision(proposal, "decline")}
                        className="rounded-lg border border-destructive/40 px-4 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                      >
                        {isProcessing ? "Processing..." : "Decline"}
                      </button>

                      <button
                        type="button"
                        disabled={isProcessing || processingId !== null}
                        onClick={() => void handleDecision(proposal, "accept")}
                        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                      >
                        {isProcessing ? "Processing..." : "Accept"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}