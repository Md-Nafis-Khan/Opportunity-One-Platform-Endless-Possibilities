
"use client";

import { useState } from "react";
import type { ProjectStatus } from "@/lib/project.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

interface ProjectLifecycleActionsProps {
  projectId: string;
  status: ProjectStatus;
}

export function ProjectLifecycleActions({
  projectId,
  status,
}: ProjectLifecycleActionsProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function performAction(action: "close" | "delete") {
    const confirmationMessage =
      action === "close"
        ? "Are you sure you want to close this project?"
        : "Permanently delete this draft project?";

    if (!window.confirm(confirmationMessage)) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        action === "close"
          ? `${API_BASE_URL}/projects/${projectId}/close`
          : `${API_BASE_URL}/projects/${projectId}`,
        {
          method: action === "close" ? "PATCH" : "DELETE",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message;

        throw new Error(
          message ??
            `Unable to ${action} project (${response.status}).`,
        );
      }

      window.location.reload();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete the requested action.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (status !== "OPEN" && status !== "DRAFT") {
    return null;
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {status === "OPEN" && (
          <button
            type="button"
            disabled={loading}
            onClick={() => void performAction("close")}
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
          >
            {loading ? "Processing..." : "Close project"}
          </button>
        )}

        {status === "DRAFT" && (
          <button
            type="button"
            disabled={loading}
            onClick={() => void performAction("delete")}
            className="rounded-lg border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
          >
            {loading ? "Deleting..." : "Delete draft"}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
