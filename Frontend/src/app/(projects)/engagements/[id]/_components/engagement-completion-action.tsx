"use client";

import { useState } from "react";

import { completeEngagement } from "@/lib/engagements-api";

interface EngagementCompletionActionProps {
  engagementId: string;
  disabled?: boolean;
  onCompleted: () => void;
}

export default function EngagementCompletionAction({
  engagementId,
  disabled = false,
  onCompleted,
}: EngagementCompletionActionProps) {
  const [isCompleting, setIsCompleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleComplete() {
    const confirmed = window.confirm(
      "Are you sure you want to mark this engagement as completed? This action may not be reversible.",
    );

    if (!confirmed) return;

    try {
      setIsCompleting(true);
      setError(null);

      await completeEngagement(engagementId);

      onCompleted();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to complete the engagement.",
      );
    } finally {
      setIsCompleting(false);
    }
  }

  if (disabled) return null;

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">
        Complete engagement
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Mark this engagement as completed when the agreed work
        has been finished. Confirm that outstanding deliverables
        have been addressed before proceeding.
      </p>

      {error && (
        <p
          className="mt-3 text-sm text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={() => void handleComplete()}
        disabled={isCompleting}
        className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isCompleting
          ? "Completing..."
          : "Mark as completed"}
      </button>
    </section>
  );
}