import {
  ConversationApiInstance,
  type ConversationItem,
  type ConversationQuery,
  type CreateConversationPayload,
  type MessageItem,
  type MessageQuery,
  type PaginatedConversations,
  type PaginatedMessages,
  type SendMessagePayload,
} from "../API/ConversationApi";

class ConversationService {
  async openConversation(
    payload: CreateConversationPayload,
  ): Promise<ConversationItem> {
    return ConversationApiInstance.openConversation(payload);
  }

  async list(
    params: ConversationQuery = {},
  ): Promise<PaginatedConversations> {
    return ConversationApiInstance.list(params);
  }

  async getOne(id: string): Promise<ConversationItem> {
    return ConversationApiInstance.getOne(id);
  }

  async listMessages(
    id: string,
    params: MessageQuery = {},
  ): Promise<PaginatedMessages> {
    return ConversationApiInstance.listMessages(id, params);
  }

  async sendMessage(
    id: string,
    payload: SendMessagePayload,
  ): Promise<MessageItem> {
    return ConversationApiInstance.sendMessage(id, payload);
  }
}

const ConversationServiceInstance = new ConversationService();

export { ConversationService, ConversationServiceInstance };
