import {
  NotificationApiInstance,
  type MarkAllReadResponse,
  type NotificationItem,
  type NotificationQuery,
  type PaginatedNotifications,
  type UnreadCountResponse,
} from "../API/NotificationApi";

class NotificationService {
  async list(params: NotificationQuery = {}): Promise<PaginatedNotifications> {
    return NotificationApiInstance.list(params);
  }

  async getUnreadCount(): Promise<UnreadCountResponse> {
    return NotificationApiInstance.getUnreadCount();
  }

  async markRead(id: string): Promise<NotificationItem> {
    return NotificationApiInstance.markRead(id);
  }

  async markAllRead(): Promise<MarkAllReadResponse> {
    return NotificationApiInstance.markAllRead();
  }
}

const NotificationServiceInstance = new NotificationService();

export { NotificationService, NotificationServiceInstance };
