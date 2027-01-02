
import type {
  PaginatedProposals,
  Proposal,
  ProposalApplicant,
  ProposalProject,
  ProposalStatus,
} from "@/lib/proposal.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

interface BackendProposalProject
  extends Omit<ProposalProject, "budgetMin" | "budgetMax"> {
  budgetMin: number | string | null;
  budgetMax: number | string | null;
}

interface BackendProposal
  extends Omit<
    Proposal,
    "proposedAmount" | "proposedRate" | "project"
  > {
  proposedAmount: number | string;
  proposedRate: number | string | null;
  project: BackendProposalProject;
}

interface BackendPaginatedResponse {
  data: BackendProposal[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

async function getErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const result = await response.json().catch(() => null);

  if (Array.isArray(result?.message)) {
    return result.message.join(", ");
  }

  return typeof result?.message === "string"
    ? result.message
    : fallback;
}

function normalizeDecimal(
  value: number | string | null | undefined,
): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

function normalizeApplicant(
  applicant: ProposalApplicant | undefined,
): ProposalApplicant | undefined {
  if (!applicant) return undefined;

  return {
    id: applicant.id,
    fullName: applicant.fullName,
    image: applicant.image ?? null,
  };
}

function normalizeProposal(
  proposal: BackendProposal,
): Proposal {
  const project: ProposalProject = {
    ...proposal.project,
    budgetMin: normalizeDecimal(proposal.project.budgetMin),
    budgetMax: normalizeDecimal(proposal.project.budgetMax),
  };

  const proposedAmount = normalizeDecimal(proposal.proposedAmount);

  if (proposedAmount === null) {
    throw new Error(`Proposal ${proposal.id} has an invalid proposed amount.`);
  }

  return {
    ...proposal,
    proposedAmount,
    proposedRate: normalizeDecimal(proposal.proposedRate),
    project,
    freelancer: normalizeApplicant(proposal.freelancer),
    applicant: normalizeApplicant(proposal.applicant),
  };
}

function normalizePaginatedProposals(
  result: unknown,
): PaginatedProposals {
  if (Array.isArray(result)) {
    const proposals = (result as BackendProposal[]).map(
      normalizeProposal,
    );

    return {
      data: proposals,
      total: proposals.length,
      page: 1,
      limit: proposals.length,
      totalPages: proposals.length > 0 ? 1 : 0,
    };
  }

  if (
    result === null ||
    typeof result !== "object" ||
    !("data" in result) ||
    !Array.isArray(result.data)
  ) {
    throw new Error("Unexpected proposal response format.");
  }

  const response = result as BackendPaginatedResponse;
  const proposals = response.data.map(normalizeProposal);

  const meta = response.meta;

  return {
    data: proposals,
    total: meta?.total ?? response.total ?? proposals.length,
    page: meta?.page ?? response.page ?? 1,
    limit: meta?.limit ?? response.limit ?? proposals.length,
    totalPages:
      meta?.totalPages ??
      response.totalPages ??
      (proposals.length > 0 ? 1 : 0),
  };
}

export async function getMyProposals(): Promise<PaginatedProposals> {
  const response = await fetch(`${API_BASE_URL}/proposals/me`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        `Unable to load your proposals (${response.status}).`,
      ),
    );
  }

  return normalizePaginatedProposals(await response.json());
}

export async function getProjectProposals(
  projectId: string,
): Promise<PaginatedProposals> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/proposals`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        `Unable to load project proposals (${response.status}).`,
      ),
    );
  }

  return normalizePaginatedProposals(await response.json());
}

export async function getProposalById(
  id: string,
  cookieHeader?: string,
): Promise<Proposal> {
  const headers = new Headers({
    Accept: "application/json",
  });

  if (cookieHeader) {
    headers.set("Cookie", cookieHeader);
  }

  const response = await fetch(
    `${API_BASE_URL}/proposals/${encodeURIComponent(id)}`,
    {
      method: "GET",
      credentials: "include",
      headers,
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        `Unable to load proposal (${response.status}).`,
      ),
    );
  }

  const result = (await response.json()) as BackendProposal;

  return normalizeProposal(result);
}

export async function withdrawProposal(
  id: string,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/proposals/${encodeURIComponent(id)}/withdraw`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        `Unable to withdraw proposal (${response.status}).`,
      ),
    );
  }
}

export async function acceptProposal(
  projectId: string,
  proposalId: string,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/proposals/${encodeURIComponent(proposalId)}/accept`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        `Unable to accept proposal (${response.status}).`,
      ),
    );
  }
}

export async function declineProposal(
  projectId: string,
  proposalId: string,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${encodeURIComponent(projectId)}/proposals/${encodeURIComponent(proposalId)}/reject`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(
        response,
        `Unable to decline proposal (${response.status}).`,
      ),
    );
  }
}
