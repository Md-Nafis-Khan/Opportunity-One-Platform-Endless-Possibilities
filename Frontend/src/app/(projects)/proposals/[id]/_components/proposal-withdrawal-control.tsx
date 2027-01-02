"use client";

import { authClient } from "@/lib/auth-client";
import { WithdrawProposalButton } from "../../_components/withdraw-proposal-button";

interface ProposalWithdrawalControlProps {
  proposalId: string;
  applicantId: string | null;
  status: "SUBMITTED" | "ACCEPTED" | "DECLINED" | "WITHDRAWN";
}

export default function ProposalWithdrawalControl({
  proposalId,
  applicantId,
  status,
}: ProposalWithdrawalControlProps) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || status !== "SUBMITTED" || !applicantId) {
    return null;
  }

  const currentUserId = session?.user?.id;

  if (!currentUserId || currentUserId !== applicantId) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="font-semibold">Proposal actions</h2>

      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        You can withdraw this proposal while it is still awaiting a decision.
      </p>

      <div className="mt-5">
        <WithdrawProposalButton proposalId={proposalId} />
      </div>
    </div>
  );
}