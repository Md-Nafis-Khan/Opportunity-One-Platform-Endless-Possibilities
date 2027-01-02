"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Users,
} from "lucide-react";

import type {
  Engagement,
  EngagementStatus,
} from "@/lib/engagement.types";
import { getEngagementById } from "@/lib/engagements-api";
import MilestoneManagement from "./_components/milestone-management";
import { TermsEditor } from "./_components/terms-editor";
import EngagementCompletionAction from "./_components/engagement-completion-action";

const statusStyles: Record<EngagementStatus, string> = {
  ACTIVE: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

function formatDate(value?: string | null): string {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function EngagementDetailPage() {
  const params = useParams<{ id: string }>();
  const engagementId = params.id;

  const [engagement, setEngagement] = useState<Engagement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEngagement = useCallback(async () => {
    if (!engagementId) return;

    try {
      setLoading(true);
      setError(null);

      const result = await getEngagementById(engagementId);
      setEngagement(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load engagement details.",
      );
    } finally {
      setLoading(false);
    }
  }, [engagementId]);

  useEffect(() => {
    void loadEngagement();
  }, [loadEngagement]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <div className="animate-pulse space-y-6">
          <div className="h-5 w-32 rounded bg-muted" />
          <div className="h-10 w-2/3 rounded bg-muted" />
          <div className="h-48 rounded-xl bg-muted" />
          <div className="h-48 rounded-xl bg-muted" />
        </div>
      </main>
    );
  }

  if (error || !engagement) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <Link
          href="/engagements"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to engagements
        </Link>

        <div className="rounded-xl border p-8 text-center">
          <h1 className="text-xl font-semibold">
            Unable to load engagement
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {error ?? "The requested engagement could not be found."}
          </p>

          <button
            type="button"
            onClick={() => void loadEngagement()}
            className="mt-5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <Link
        href="/engagements"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to engagements
      </Link>

      <header className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[engagement.status]}`}
          >
            {engagement.status.replaceAll("_", " ")}
          </span>

          <span className="text-sm text-muted-foreground">
            Engagement #{engagement.id}
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          Engagement details
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Review the engagement agreement, participants, timeline,
          and project milestones.
        </p>
      </header>

      <section className="mb-6 rounded-xl border bg-card p-6">
        <h2 className="mb-5 text-lg font-semibold">
          Engagement overview
        </h2>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">
              Engagement ID
            </p>
            <p className="mt-1 break-all text-sm font-medium">
              {engagement.id}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Project ID
            </p>
            <p className="mt-1 break-all text-sm font-medium">
              {engagement.projectId}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Proposal ID
            </p>
            <p className="mt-1 break-all text-sm font-medium">
              {engagement.proposalId ?? "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Created
            </p>
            <p className="mt-1 font-medium">
              {formatDate(engagement.createdAt)}
            </p>
          </div>
        </div>
      </section>

      <section className="mb-6 rounded-xl border bg-card p-6">
        <div className="mb-5 flex items-center gap-2">
          <Users className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold">
            Participants
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">
              Client user ID
            </p>
            <p className="mt-1 break-all text-sm font-semibold">
              {engagement.clientUserId}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Freelancer user ID
            </p>
            <p className="mt-1 break-all text-sm font-semibold">
              {engagement.freelancerUserId}
            </p>
          </div>
        </div>
      </section>

      <section className="mb-6 rounded-xl border bg-card p-6">
        <div className="mb-5 flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold">
            Timeline
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">
              Start date
            </p>
            <p className="mt-1 font-medium">
              {formatDate(engagement.startedAt)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Completion date
            </p>
            <p className="mt-1 font-medium">
              {formatDate(engagement.completedAt)}
            </p>
          </div>
        </div>
      </section>

      <div className="mb-6">
        <TermsEditor
          engagementId={engagement.id}
          initialTerms={engagement.agreedTerms}
          disabled={engagement.status !== "ACTIVE"}
          onSaved={() => void loadEngagement()}
        />
      </div>

      <div className="mb-6">
        <EngagementCompletionAction
          engagementId={engagement.id}
          disabled={engagement.status !== "ACTIVE"}
          onCompleted={() => void loadEngagement()}
        />
      </div>

      <MilestoneManagement
        engagement={engagement}
        onUpdate={() => void loadEngagement()}
      />
    </main>
  );
}