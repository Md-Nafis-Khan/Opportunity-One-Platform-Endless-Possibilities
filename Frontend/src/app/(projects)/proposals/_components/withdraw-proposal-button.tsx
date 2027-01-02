
"use client";

import { useState } from "react";
import { withdrawProposal } from "@/lib/proposals-api";

interface WithdrawProposalButtonProps {
  proposalId: string;
  disabled?: boolean;
}

export function WithdrawProposalButton({
  proposalId,
  disabled = false,
}: WithdrawProposalButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleWithdraw() {
    if (
      !window.confirm(
        "Are you sure you want to withdraw this proposal? This action may not be reversible.",
      )
    ) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      await withdrawProposal(proposalId);
      window.location.reload();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to withdraw proposal.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => void handleWithdraw()}
        disabled={disabled || loading}
        className="rounded-lg border border-destructive/40 px-5 py-2.5 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Withdrawing..." : "Withdraw proposal"}
      </button>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
