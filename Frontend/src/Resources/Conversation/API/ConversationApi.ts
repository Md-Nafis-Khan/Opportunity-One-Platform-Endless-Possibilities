import { getAxios } from "@/config/axios-config";
import type { UserRole } from "@/lib/account";

export type ConversationContextType =
  | "APPLICATION"
  | "PROPOSAL"
  | "ENGAGEMENT";

export type ConversationSafeUser = {
  id: string;
  fullName: string;
  role: UserRole;
};

export type ConversationParticipant = {
  userId: string;
  joinedAt: string;
  lastReadAt: string | null;
  user: ConversationSafeUser;
};

export type ConversationItem = {
  id: string;
  contextType: ConversationContextType;
  contextId: string;
  applicationId: string | null;
  proposalId: string | null;
  engagementId: string | null;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
  participants: ConversationParticipant[];
};

export type MessageItem = {
  id: string;
  conversationId: string;
  senderUserId: string;
  content: string;
  createdAt: string;
  sender: ConversationSafeUser;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type PaginatedConversations = {
  data: ConversationItem[];
  meta: PaginationMeta;
};

export type PaginatedMessages = {
  data: MessageItem[];
  meta: PaginationMeta;
};

export type ConversationQuery = {
  page?: number;
  limit?: number;
  contextType?: ConversationContextType;
};

export type MessageQuery = {
  page?: number;
  limit?: number;
};

export type CreateConversationPayload = {
  contextType: ConversationContextType;
  contextId: string;
};

export type SendMessagePayload = {
  content: string;
};

class ConversationApi {
  async openConversation(
    payload: CreateConversationPayload,
  ): Promise<ConversationItem> {
    return getAxios<ConversationItem>({
      url: "/conversations",
      method: "POST",
      data: payload,
    });
  }

  async list(
    params: ConversationQuery = {},
  ): Promise<PaginatedConversations> {
    return getAxios<PaginatedConversations>({
      url: "/conversations",
      params,
      method: "GET",
    });
  }

  async getOne(id: string): Promise<ConversationItem> {
    return getAxios<ConversationItem>({
      url: `/conversations/${id}`,
      method: "GET",
    });
  }

  async listMessages(
    id: string,
    params: MessageQuery = {},
  ): Promise<PaginatedMessages> {
    return getAxios<PaginatedMessages>({
      url: `/conversations/${id}/messages`,
      params,
      method: "GET",
    });
  }

  async sendMessage(
    id: string,
    payload: SendMessagePayload,
  ): Promise<MessageItem> {
    return getAxios<MessageItem>({
      url: `/conversations/${id}/messages`,
      method: "POST",
      data: payload,
    });
  }
}

const ConversationApiInstance = new ConversationApi();

export { ConversationApi, ConversationApiInstance };
