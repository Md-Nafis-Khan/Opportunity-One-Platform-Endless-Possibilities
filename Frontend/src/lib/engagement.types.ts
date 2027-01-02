export type EngagementStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";

export type MilestoneStatus = "PENDING" | "SUBMITTED" | "DONE";

export interface EngagementProject {
  id: string;
  title: string;
  projectType: "FIXED_PRICE" | "HOURLY";
  currency: string;
}

export interface EngagementUser {
  id: string;
  fullName: string;
  image?: string | null;
}

export interface EngagementMilestone {
  id: string;
  engagementId: string;
  title: string;
  description: string | null;
  dueDate: string;
  status: MilestoneStatus;
  submittedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EngagementReview {
  id: string;
  engagementId: string;
  reviewerUserId: string;
  revieweeUserId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface Engagement {
  id: string;
  projectId: string;
  proposalId: string | null;
  clientUserId: string;
  freelancerUserId: string;
  status: EngagementStatus;
  agreedTerms: string | null;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;

  // These relations are not populated by the current backend service.
  project?: EngagementProject;
  clientUser?: EngagementUser;
  freelancerUser?: EngagementUser;

  // Added by GET /engagements/:id.
  milestones?: EngagementMilestone[];
  reviews?: EngagementReview[];
}

export interface PaginatedEngagements {
  data: Engagement[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateEngagementMilestoneData {
  title: string;
  description?: string;
  dueDate: string;
}

export interface CreateEngagementReviewData {
  rating: number;
  comment?: string;
}