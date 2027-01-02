"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

import { RequireAuth } from "@/components/auth/require-auth";
import { OpenConversationButton } from "@/components/conversations/open-conversation-button";
import { Container } from "@/components/layout/container";
import {
  ActionButton,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Field,
  inputCls,
  Spinner,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui/opportunity-ui";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-error";
import { formatDate, formatDateTime } from "@/lib/format";
import type { EmployerApplicationStatus } from "@/Resources/Application/API/ApplicationApi";
import { ApplicationServiceInstance } from "@/Resources/Application/Services/ApplicationServices";

const TERMINAL_STATUSES = new Set(["ACCEPTED", "REJECTED", "WITHDRAWN"]);

function ApplicationDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthSession();

  const appQuery = useQuery({
    queryKey: ["applications", "detail", id],
    queryFn: () => ApplicationServiceInstance.getById(id),
    enabled: Boolean(id),
  });

  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  if (appQuery.isLoading) {
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <Spinner label="Loading application…" />
        </Container>
      </main>
    );
  }

  if (appQuery.isError) {
    const status = getApiErrorStatus(appQuery.error);
    if (status === 404 || status === 403) {
      return (
        <main className="flex-1 bg-auth-paper py-16">
          <Container>
            <EmptyState title="Application not available">
              This application does not exist or you do not have access to it.
            </EmptyState>
          </Container>
        </main>
      );
    }
    return (
      <main className="flex-1 bg-auth-paper py-10">
        <Container>
          <ErrorBanner
            message={
              getApiErrorMessage(appQuery.error) ||
              "Unable to load application."
            }
            onRetry={() => void appQuery.refetch()}
          />
        </Container>
      </main>
    );
  }

  const app = appQuery.data;
  if (!app || !user) return null;

  const isApplicant = user.id === app.applicantId;
  const isTerminal = TERMINAL_STATUSES.has(app.status);
  const history = app.statusHistory ?? [];
  const backHref = isApplicant
    ? "/applications"
    : `/employer/jobs/${app.jobId}/applications`;

  const handleWithdraw = async () => {
    setBusy(true);
    try {
      await ApplicationServiceInstance.withdraw(app.id);
      toast.success("Application withdrawn.");
      await queryClient.invalidateQueries({ queryKey: ["applications"] });
      router.push("/applications");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err) || "Unable to withdraw application.",
      );
      setBusy(false);
      setConfirmWithdraw(false);
    }
  };

  const handleStatusUpdate = async (nextStatus: EmployerApplicationStatus) => {
    setBusy(true);
    try {
      await ApplicationServiceInstance.updateStatus(app.id, {
        status: nextStatus,
        note: note.trim() || undefined,
      });
      setNote("");
      toast.success(`Application marked as ${nextStatus.toLowerCase()}.`);
      await appQuery.refetch();
      await queryClient.invalidateQueries({ queryKey: ["applications"] });
    } catch (err) {
      toast.error(
        getApiErrorMessage(err) || "Unable to update application status.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex-1 bg-auth-paper py-10">
      <Container className="max-w-4xl">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm text-auth-muted hover:text-auth-green hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-auth-muted">Application</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-auth-green">
              {app.job?.title ?? "Job application"}
            </h1>
            <p className="mt-1 text-sm text-auth-muted">
              Applied {formatDate(app.createdAt)}
            </p>
          </div>
          <StatusBadge status={app.status} />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-[1fr_290px]">
          <div className="space-y-4">
            <SurfaceCard>
              <h2 className="mb-2 font-display text-sm font-semibold text-auth-green">
                Cover letter
              </h2>
              <p className="whitespace-pre-wrap text-sm leading-6 text-auth-muted">
                {app.coverLetter || "No cover letter provided."}
              </p>
              {app.resumeUrl && (
                <a
                  href={app.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-auth-green underline"
                >
                  Open resume
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              )}
            </SurfaceCard>

            <SurfaceCard>
              <h2 className="mb-3 font-display text-sm font-semibold text-auth-green">
                Status history
              </h2>
              {history.length === 0 ? (
                <p className="text-sm text-auth-muted">No status updates yet.</p>
              ) : (
                <ol className="space-y-3 border-l border-auth-green/20 pl-4">
                  {history.map((item) => (
                    <li key={item.id} className="relative">
                      <span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-auth-green" />
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.toStatus} />
                        <span className="text-xs text-auth-muted">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                      {item.note && (
                        <p className="mt-1 text-sm text-auth-muted">
                          {item.note}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </SurfaceCard>
          </div>

          <aside className="space-y-4">
            {!isApplicant && (
              <SurfaceCard>
                <h2 className="mb-2 font-display text-sm font-semibold text-auth-green">
                  Applicant
                </h2>
                <p className="break-all font-mono text-xs text-auth-muted">
                  {app.applicantId}
                </p>
                <Link
                  href={`/profiles/${app.applicantId}`}
                  className="mt-2 inline-block text-xs font-semibold text-auth-green underline"
                >
                  View public profile →
                </Link>
              </SurfaceCard>
            )}

            <SurfaceCard className="space-y-3">
              <OpenConversationButton
                contextType="APPLICATION"
                contextId={app.id}
                label="Message"
                className="w-full"
              />
              <Link
                href={`/jobs/${app.jobId}`}
                className="block text-center text-xs font-semibold text-auth-green underline"
              >
                View job posting
              </Link>
              {isApplicant && !isTerminal && (
                <ActionButton
                  variant="danger"
                  className="w-full"
                  onClick={() => setConfirmWithdraw(true)}
                >
                  Withdraw application
                </ActionButton>
              )}
            </SurfaceCard>

            {!isApplicant && user.role === "EMPLOYER" && (
              <SurfaceCard className="space-y-3">
                <h2 className="font-display text-sm font-semibold text-auth-green">
                  Update status
                </h2>
                {isTerminal ? (
                  <p className="text-xs text-auth-muted">
                    This application is {app.status.toLowerCase()} and can no
                    longer be modified.
                  </p>
                ) : (
                  <>
                    <Field label="Note (optional)">
                      <textarea
                        className={`${inputCls} min-h-20 resize-y`}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        maxLength={1000}
                        placeholder="Add an optional note for the status history…"
                      />
                    </Field>
                    <div className="flex flex-wrap gap-2">
                      {app.status !== "REVIEWING" && (
                        <ActionButton
                          variant="secondary"
                          disabled={busy}
                          onClick={() => handleStatusUpdate("REVIEWING")}
                        >
                          Reviewing
                        </ActionButton>
                      )}
                      <ActionButton
                        disabled={busy}
                        onClick={() => handleStatusUpdate("ACCEPTED")}
                      >
                        Accept
                      </ActionButton>
                      <ActionButton
                        variant="danger"
                        disabled={busy}
                        onClick={() => handleStatusUpdate("REJECTED")}
                      >
                        Reject
                      </ActionButton>
                    </div>
                  </>
                )}
              </SurfaceCard>
            )}
          </aside>
        </div>

        <ConfirmDialog
          open={confirmWithdraw}
          danger
          busy={busy}
          title="Withdraw application?"
          message="The employer will no longer be able to consider this application. Status history is preserved, and this cannot be undone."
          confirmLabel="Withdraw"
          onConfirm={handleWithdraw}
          onCancel={() => setConfirmWithdraw(false)}
        />
      </Container>
    </main>
  );
}

export default function ApplicationDetailPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<Spinner label="Loading application…" />}>
        <ApplicationDetailContent />
      </Suspense>
    </RequireAuth>
  );
}
