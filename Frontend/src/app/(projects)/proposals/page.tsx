
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getMyProposals } from "@/lib/proposals-api";
import type {
  Proposal,
  ProposalStatus,
} from "@/lib/proposal.types";
import { ProposalList } from "./_components/proposal-list";

type ProposalFilter = "ALL" | ProposalStatus;

const filters: { label: string; value: ProposalFilter }[] = [
  { label: "All proposals", value: "ALL" },
  { label: "Submitted", value: "SUBMITTED" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Declined", value: "DECLINED" },
  { label: "Withdrawn", value: "WITHDRAWN" },
];

export default function MyProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<ProposalFilter>("ALL");

  const fetchProposals = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getMyProposals();
      setProposals(result.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading proposals.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProposals();
  }, [fetchProposals]);

  const filteredProposals = useMemo(
    () =>
      activeFilter === "ALL"
        ? proposals
        : proposals.filter(
            (proposal) => proposal.status === activeFilter,
          ),
    [proposals, activeFilter],
  );

  const counts = useMemo(
    () => ({
      total: proposals.length,
      submitted: proposals.filter((p) => p.status === "SUBMITTED").length,
      accepted: proposals.filter((p) => p.status === "ACCEPTED").length,
      declined: proposals.filter((p) => p.status === "DECLINED").length,
    }),
    [proposals],
  );

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">
            Freelancer workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            My proposals
          </h1>
          <p className="mt-2 text-muted-foreground">
            Track the proposals you have submitted to projects.
          </p>
        </div>

        <Link
          href="/projects"
          className="w-fit rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          Browse projects
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total proposals" value={counts.total} />
        <SummaryCard label="Awaiting review" value={counts.submitted} />
        <SummaryCard label="Accepted" value={counts.accepted} />
        <SummaryCard label="Declined" value={counts.declined} />
      </section>

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold">Submitted proposals</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review your application history and current status.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              aria-pressed={activeFilter === filter.value}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                activeFilter === filter.value
                  ? "bg-primary text-primary-foreground"
                  : "border border-border hover:bg-muted"
              }`}
            >
              {filter.label}
              {filter.value === "ALL" ? ` (${counts.total})` : ""}
            </button>
          ))}
        </div>

        <ProposalList
          proposals={filteredProposals}
          loading={loading}
          error={error}
          onRetry={() => void fetchProposals()}
        />
      </section>
    </main>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}
