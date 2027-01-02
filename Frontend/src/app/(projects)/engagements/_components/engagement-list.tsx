import Link from "next/link";

import type { Engagement } from "@/lib/engagement.types";
import { EngagementCard } from "./engagement-card";

interface EngagementListProps {
  engagements: Engagement[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}

export function EngagementList({
  engagements,
  loading,
  error,
  onRetry,
}: EngagementListProps) {
  if (loading) {
    return (
      <div
        className="space-y-4"
        aria-label="Loading engagements"
      >
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-52 animate-pulse rounded-xl border border-border bg-muted/50"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6">
        <h2 className="font-semibold">
          Unable to load engagements
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {error}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
      </div>
    );
  }

  if (engagements.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center">
        <h2 className="text-lg font-semibold">
          No engagements found
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Your accepted projects will appear here.
        </p>

        <Link
          href="/projects"
          className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
        >
          Explore projects →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {engagements.map((engagement) => (
        <EngagementCard
          key={engagement.id}
          engagement={engagement}
        />
      ))}
    </div>
  );
}