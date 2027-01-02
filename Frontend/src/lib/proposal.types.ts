
export type ProposalStatus =
  | "SUBMITTED"
  | "ACCEPTED"
  | "DECLINED"
  | "WITHDRAWN";

export interface ProposalProject {
  id: string;
  title: string;
  projectType: "FIXED_PRICE" | "HOURLY";
  status: string;
  currency: string;
  budgetMin: number | null;
  budgetMax: number | null;
  deadline?: string | null;
}

export interface ProposalApplicant {
  id: string;
  fullName: string;
  image?: string | null;
}

export interface Proposal {
  id: string;
  coverLetter: string;
  proposedAmount: number;
  proposedRate: number | null;
  status: ProposalStatus;
  createdAt: string;
  updatedAt?: string;
  project: ProposalProject;
  freelancer?: ProposalApplicant;
  applicant?: ProposalApplicant;
}

export interface PaginatedProposals {
  data: Proposal[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
