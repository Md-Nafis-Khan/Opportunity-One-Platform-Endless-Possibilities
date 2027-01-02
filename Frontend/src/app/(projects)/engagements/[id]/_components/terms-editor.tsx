"use client";

import { useEffect, useState } from "react";

import { updateEngagementTerms } from "@/lib/engagements-api";

interface TermsEditorProps {
  engagementId: string;
  initialTerms?: string | null;
  disabled?: boolean;
  onSaved: () => void;
}

export function TermsEditor({
  engagementId,
  initialTerms,
  disabled = false,
  onSaved,
}: TermsEditorProps) {
  const [terms, setTerms] = useState(initialTerms ?? "");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTerms(initialTerms ?? "");
  }, [initialTerms]);

  async function handleSave() {
    setIsSaving(true);
    setError(null);

    try {
      await updateEngagementTerms(
        engagementId,
        terms.trim(),
      );

      setIsEditing(false);
      onSaved();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update engagement terms.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    setTerms(initialTerms ?? "");
    setError(null);
    setIsEditing(false);
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">
          Agreed terms
        </h2>

        {!disabled && !isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-md border border-border px-3 py-2 text-sm font-medium transition hover:bg-muted"
          >
            Edit terms
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="mt-4 space-y-3">
          <textarea
            value={terms}
            onChange={(event) => setTerms(event.target.value)}
            rows={6}
            maxLength={5000}
            placeholder="Enter the agreed engagement terms..."
            disabled={isSaving}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
          />

          <p className="text-right text-xs text-muted-foreground">
            {terms.length}/5000 characters
          </p>

          {error && (
            <p
              className="text-sm text-destructive"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={isSaving || terms.length > 5000}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save terms"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="rounded-md border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
          {initialTerms?.trim() ||
            "No engagement terms have been added yet."}
        </p>
      )}
    </section>
  );
}