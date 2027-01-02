"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import type {
  Engagement,
  EngagementStatus,
} from "@/lib/engagement.types";
import { getMyEngagements } from "@/lib/engagements-api";
import { EngagementList } from "./_components/engagement-list";

type StatusFilter = "ALL" | EngagementStatus;

const filters: { label: string; value: StatusFilter }[] = [
  { label: "All engagements", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export default function EngagementsPage() {
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEngagements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getMyEngagements();
      setEngagements(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load engagements.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEngagements();
  }, [loadEngagements]);

  const filteredEngagements = useMemo(() => {
    if (activeFilter === "ALL") {
      return engagements;
    }

    return engagements.filter(
      (engagement) => engagement.status === activeFilter,
    );
  }, [engagements, activeFilter]);

  const counts = useMemo(
    () => ({
      total: engagements.length,
      active: engagements.filter(
        (item) => item.status === "ACTIVE",
      ).length,
      completed: engagements.filter(
        (item) => item.status === "COMPLETED",
      ).length,
    }),
    [engagements],
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-sm font-medium text-primary">
          Work management
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          My engagements
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Manage your accepted projects, track milestones, review
          engagement terms, and monitor completed work.
        </p>
      </header>

      <section className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Total engagements
          </p>
          <p className="mt-2 text-2xl font-bold">
            {counts.total}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Active engagements
          </p>
          <p className="mt-2 text-2xl font-bold">
            {counts.active}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">
            Completed engagements
          </p>
          <p className="mt-2 text-2xl font-bold">
            {counts.completed}
          </p>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              aria-pressed={activeFilter === filter.value}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeFilter === filter.value
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {filteredEngagements.length === 0 &&
          !loading &&
          !error &&
          activeFilter === "ALL" && (
            <div className="mb-4 rounded-xl border border-dashed border-border p-6 text-center">
              <p className="text-sm text-muted-foreground">
                You do not have any engagements yet.
              </p>
              <Link
                href="/projects"
                className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
              >
                Explore projects →
              </Link>
            </div>
          )}

        <EngagementList
          engagements={filteredEngagements}
          loading={loading}
          error={error}
          onRetry={() => void loadEngagements()}
        />
      </section>
    </main>
  );
}