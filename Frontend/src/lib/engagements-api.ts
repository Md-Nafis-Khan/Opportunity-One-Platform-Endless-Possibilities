import type {
  CreateEngagementMilestoneData,
  CreateEngagementReviewData,
  Engagement,
  EngagementMilestone,
  EngagementReview,
  MilestoneStatus,
  PaginatedEngagements,
} from "@/lib/engagement.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

async function getErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const result = await response.json().catch(() => null);

  if (
    result &&
    typeof result === "object" &&
    "message" in result
  ) {
    const message = result.message;

    if (typeof message === "string") {
      return message;
    }

    if (
      Array.isArray(message) &&
      message.every((item) => typeof item === "string")
    ) {
      return message.join(", ");
    }
  }

  return `${fallback} (${response.status}).`;
}

async function readResponse<T>(
  response: Response,
  fallback: string,
): Promise<T> {
  if (!response.ok) {
    throw new Error(await getErrorMessage(response, fallback));
  }

  return (await response.json()) as T;
}

const jsonHeaders = {
  Accept: "application/json",
  "Content-Type": "application/json",
};

/**
 * Retrieves engagements belonging to the authenticated user.
 *
 * Backend response: a raw Engagement[] array.
 */
export async function getMyEngagements(): Promise<PaginatedEngagements> {
  const response = await fetch(`${API_BASE_URL}/engagements`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const engagements = await readResponse<Engagement[]>(
    response,
    "Unable to load your engagements",
  );

  if (!Array.isArray(engagements)) {
    throw new Error("The server returned an invalid engagements response.");
  }

  return {
    data: engagements,
    total: engagements.length,
    page: 1,
    limit: engagements.length,
    totalPages: engagements.length > 0 ? 1 : 0,
  };
}

/**
 * Retrieves one engagement, including its milestones and reviews.
 */
export async function getEngagementById(
  id: string,
): Promise<Engagement> {
  const response = await fetch(
    `${API_BASE_URL}/engagements/${encodeURIComponent(id)}`,
    {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  return readResponse<Engagement>(
    response,
    "Unable to load engagement",
  );
}

/**
 * Retrieves milestones through the engagement detail endpoint.
 *
 * There is no separate GET /engagements/:id/milestones backend route.
 */
export async function getEngagementMilestones(
  engagementId: string,
): Promise<EngagementMilestone[]> {
  const engagement = await getEngagementById(engagementId);

  return engagement.milestones ?? [];
}

/**
 * Updates the agreed terms of an active engagement.
 */
export async function updateEngagementTerms(
  id: string,
  agreedTerms: string,
): Promise<Engagement> {
  const response = await fetch(
    `${API_BASE_URL}/engagements/${encodeURIComponent(id)}/terms`,
    {
      method: "PATCH",
      credentials: "include",
      headers: jsonHeaders,
      body: JSON.stringify({ agreedTerms }),
    },
  );

  return readResponse<Engagement>(
    response,
    "Unable to update engagement terms",
  );
}

/**
 * Creates a milestone for an active engagement.
 */
export async function createEngagementMilestone(
  engagementId: string,
  data: CreateEngagementMilestoneData,
): Promise<EngagementMilestone> {
  const response = await fetch(
    `${API_BASE_URL}/engagements/${encodeURIComponent(engagementId)}/milestones`,
    {
      method: "POST",
      credentials: "include",
      headers: jsonHeaders,
      body: JSON.stringify(data),
    },
  );

  return readResponse<EngagementMilestone>(
    response,
    "Unable to create milestone",
  );
}

/**
 * Updates only the status of a milestone.
 *
 * Supported statuses: PENDING, SUBMITTED, DONE.
 */
export async function updateEngagementMilestoneStatus(
  milestoneId: string,
  status: MilestoneStatus,
): Promise<EngagementMilestone> {
  const response = await fetch(
    `${API_BASE_URL}/milestones/${encodeURIComponent(milestoneId)}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: jsonHeaders,
      body: JSON.stringify({ status }),
    },
  );

  return readResponse<EngagementMilestone>(
    response,
    "Unable to update milestone status",
  );
}

/**
 * Deletes a pending milestone.
 */
export async function deleteEngagementMilestone(
  milestoneId: string,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/milestones/${encodeURIComponent(milestoneId)}`,
    {
      method: "DELETE",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "Unable to delete milestone"),
    );
  }
}

/**
 * Marks an active engagement as completed.
 */
export async function completeEngagement(
  id: string,
): Promise<Engagement> {
  const response = await fetch(
    `${API_BASE_URL}/engagements/${encodeURIComponent(id)}/complete`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
    },
  );

  return readResponse<Engagement>(
    response,
    "Unable to complete engagement",
  );
}

/**
 * Creates a review after an engagement has been completed.
 */
export async function createEngagementReview(
  engagementId: string,
  data: CreateEngagementReviewData,
): Promise<EngagementReview> {
  const response = await fetch(
    `${API_BASE_URL}/engagements/${encodeURIComponent(engagementId)}/reviews`,
    {
      method: "POST",
      credentials: "include",
      headers: jsonHeaders,
      body: JSON.stringify(data),
    },
  );

  return readResponse<EngagementReview>(
    response,
    "Unable to submit review",
  );
}