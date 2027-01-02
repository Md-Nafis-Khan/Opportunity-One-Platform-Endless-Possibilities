"use client";

import { useState } from "react";

import type {
  Engagement,
  EngagementMilestone,
  MilestoneStatus,
} from "@/lib/engagement.types";

import {
  createEngagementMilestone,
  deleteEngagementMilestone,
  updateEngagementMilestoneStatus,
} from "@/lib/engagements-api";

interface MilestoneManagementProps {
  engagement: Engagement;
  onUpdate: () => void;
}

interface MilestoneFormData {
  title: string;
  description: string;
  dueDate: string;
}

const emptyForm: MilestoneFormData = {
  title: "",
  description: "",
  dueDate: "",
};

const statusStyles: Record<MilestoneStatus, string> = {
  PENDING: "bg-gray-100 text-gray-700",
  SUBMITTED: "bg-amber-100 text-amber-700",
  DONE: "bg-green-100 text-green-700",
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

export default function MilestoneManagement({
  engagement,
  onUpdate,
}: MilestoneManagementProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<MilestoneFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const milestones = engagement.milestones ?? [];
  const canManage = engagement.status === "ACTIVE";

  function startCreate() {
    setForm(emptyForm);
    setError(null);
    setShowForm(true);
  }

  function cancelForm() {
    setShowForm(false);
    setForm(emptyForm);
    setError(null);
  }

  async function handleSave(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const title = form.title.trim();
    const description = form.description.trim();

    if (title.length < 1 || title.length > 200) {
      setError("Milestone title must contain 1–200 characters.");
      return;
    }

    if (description.length > 2000) {
      setError("Milestone description cannot exceed 2000 characters.");
      return;
    }

    if (!form.dueDate) {
      setError("A milestone due date is required.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await createEngagementMilestone(engagement.id, {
        title,
        description: description || undefined,
        dueDate: form.dueDate,
      });

      cancelForm();
      onUpdate();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create milestone.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(
    milestone: EngagementMilestone,
    status: MilestoneStatus,
  ) {
    const confirmationMessages: Record<MilestoneStatus, string> = {
      PENDING: "Return this milestone to pending?",
      SUBMITTED: "Submit this milestone for review?",
      DONE: "Mark this milestone as done?",
    };

    if (!window.confirm(confirmationMessages[status])) {
      return;
    }

    try {
      setActionId(milestone.id);
      setError(null);

      await updateEngagementMilestoneStatus(
        milestone.id,
        status,
      );

      onUpdate();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update milestone status.",
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(milestoneId: string) {
    if (
      !window.confirm(
        "Delete this pending milestone? This action cannot be undone.",
      )
    ) {
      return;
    }

    try {
      setActionId(milestoneId);
      setError(null);

      await deleteEngagementMilestone(milestoneId);

      onUpdate();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete milestone.",
      );
    } finally {
      setActionId(null);
    }
  }

  return (
    <section className="rounded-xl border bg-card p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            Milestone management
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Track deliverables and update milestone progress.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={startCreate}
            disabled={showForm || saving || actionId !== null}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            Add milestone
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="mb-6 space-y-4 rounded-lg border p-4"
        >
          <h3 className="font-semibold">
            New milestone
          </h3>

          <div>
            <label
              htmlFor="milestone-title"
              className="mb-1 block text-sm font-medium"
            >
              Title
            </label>

            <input
              id="milestone-title"
              type="text"
              required
              minLength={1}
              maxLength={200}
              value={form.title}
              onChange={(event) =>
                setForm({
                  ...form,
                  title: event.target.value,
                })
              }
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              placeholder="e.g. Initial UI implementation"
            />
          </div>

          <div>
            <label
              htmlFor="milestone-description"
              className="mb-1 block text-sm font-medium"
            >
              Description
            </label>

            <textarea
              id="milestone-description"
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(event) =>
                setForm({
                  ...form,
                  description: event.target.value,
                })
              }
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              placeholder="Describe the expected deliverables."
            />
          </div>

          <div>
            <label
              htmlFor="milestone-due-date"
              className="mb-1 block text-sm font-medium"
            >
              Due date
            </label>

            <input
              id="milestone-due-date"
              type="date"
              required
              value={form.dueDate}
              onChange={(event) =>
                setForm({
                  ...form,
                  dueDate: event.target.value,
                })
              }
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create milestone"}
            </button>

            <button
              type="button"
              onClick={cancelForm}
              disabled={saving}
              className="rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {milestones.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="font-medium">
            No milestones yet
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Add milestones to organize the project deliverables.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {milestones.map((milestone) => {
            const isBusy = actionId === milestone.id;

            return (
              <article
                key={milestone.id}
                className="rounded-lg border p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">
                      {milestone.title}
                    </h3>

                    {milestone.description && (
                      <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                        {milestone.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>
                        Due: {formatDate(milestone.dueDate)}
                      </span>

                      <span>
                        Created: {formatDate(milestone.createdAt)}
                      </span>
                    </div>

                    {milestone.submittedAt && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Submitted: {formatDate(milestone.submittedAt)}
                      </p>
                    )}

                    {milestone.completedAt && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Completed: {formatDate(milestone.completedAt)}
                      </p>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[milestone.status]}`}
                  >
                    {milestone.status.replaceAll("_", " ")}
                  </span>
                </div>

                {canManage && milestone.status !== "DONE" && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
                    {milestone.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleStatusChange(
                            milestone,
                            "SUBMITTED",
                          )
                        }
                        disabled={isBusy || actionId !== null}
                        className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
                      >
                        {isBusy
                          ? "Processing..."
                          : "Submit for review"}
                      </button>
                    )}

                    {milestone.status === "SUBMITTED" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleStatusChange(
                            milestone,
                            "DONE",
                          )
                        }
                        disabled={isBusy || actionId !== null}
                        className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                      >
                        {isBusy
                          ? "Processing..."
                          : "Mark as done"}
                      </button>
                    )}

                    {milestone.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleDelete(milestone.id)
                        }
                        disabled={isBusy || actionId !== null}
                        className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 disabled:opacity-50"
                      >
                        {isBusy ? "Processing..." : "Delete"}
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}