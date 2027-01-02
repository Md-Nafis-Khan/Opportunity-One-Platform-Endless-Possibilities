import type { ConversationContextType } from "@/Resources/Conversation/API/ConversationApi";
import type { NotificationItem } from "@/Resources/Notification/API/NotificationApi";

export type NotificationConversationContext = {
  contextType: ConversationContextType;
  contextId: string;
};

/** True when the notification points directly at a conversation thread. */
export function isConversationNotification(item: NotificationItem): boolean {
  return (
    (item.referenceType === "CONVERSATION" || item.type === "NEW_MESSAGE") &&
    Boolean(item.referenceId)
  );
}

/** Thread URL for conversation notifications, otherwise null. */
export function getConversationLink(item: NotificationItem): string | null {
  return isConversationNotification(item) && item.referenceId
    ? `/messages/${item.referenceId}`
    : null;
}

/**
 * Conversation context for APPLICATION / PROPOSAL / ENGAGEMENT notifications
 * (opened via OpenConversationButton), otherwise null. SYSTEM notifications
 * and notifications without a reference only get marked read.
 */
export function getConversationContext(
  item: NotificationItem,
): NotificationConversationContext | null {
  if (!item.referenceId) return null;
  if (
    item.referenceType === "APPLICATION" ||
    item.referenceType === "PROPOSAL" ||
    item.referenceType === "ENGAGEMENT"
  ) {
    return {
      contextType: item.referenceType,
      contextId: item.referenceId,
    };
  }
  return null;
}
