import { getAxios } from "@/config/axios-config";

export type NotificationType =
  | "NEW_MESSAGE"
  | "APPLICATION_SUBMITTED"
  | "APPLICATION_STATUS_CHANGED"
  | "PROPOSAL_SUBMITTED"
  | "PROPOSAL_STATUS_CHANGED"
  | "ENGAGEMENT_CREATED"
  | "MILESTONE_UPDATED"
  | "ENGAGEMENT_COMPLETED"
  | "REVIEW_RECEIVED"
  | "SYSTEM";

export type NotificationReferenceType =
  | "APPLICATION"
  | "PROPOSAL"
  | "ENGAGEMENT"
  | "CONVERSATION"
  | "SYSTEM";

export type NotificationItem = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  referenceType: NotificationReferenceType | string | null;
  referenceId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};

export type NotificationListMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  unreadCount: number;
};

export type PaginatedNotifications = {
  data: NotificationItem[];
  meta: NotificationListMeta;
};

export type NotificationQuery = {
  page?: number;
  limit?: number;
  isRead?: boolean;
  type?: NotificationType;
  referenceType?: NotificationReferenceType;
};

export type UnreadCountResponse = {
  unreadCount: number;
};

export type MarkAllReadResponse = {
  message: string;
  updatedCount: number;
};

class NotificationApi {
  async list(
    params: NotificationQuery = {},
  ): Promise<PaginatedNotifications> {
    return getAxios<PaginatedNotifications>({
      url: "/notifications",
      params,
      method: "GET",
    });
  }

  async getUnreadCount(): Promise<UnreadCountResponse> {
    return getAxios<UnreadCountResponse>({
      url: "/notifications/unread-count",
      method: "GET",
    });
  }

  async markRead(id: string): Promise<NotificationItem> {
    return getAxios<NotificationItem>({
      url: `/notifications/${id}/read`,
      method: "PATCH",
    });
  }

  async markAllRead(): Promise<MarkAllReadResponse> {
    return getAxios<MarkAllReadResponse>({
      url: "/notifications/read-all",
      method: "PATCH",
    });
  }
}

const NotificationApiInstance = new NotificationApi();

export { NotificationApi, NotificationApiInstance };
