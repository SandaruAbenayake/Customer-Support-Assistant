import { randomUUID } from 'crypto';
import type { AIService } from './ai';
import type { ChatMessage, ChatRequest, ChatResponseData } from '../types/chat';
import { ConversationRepository } from './conversationRepository';

export class ChatService {
  constructor(
    private readonly aiService: AIService,
    private readonly conversations: ConversationRepository,
  ) {}

  async sendMessage(input: ChatRequest): Promise<ChatResponseData> {
    const conversationId = input.conversationId?.trim() || randomUUID();
    const messageId = input.messageId?.trim() || randomUUID();
    const userMessage: ChatMessage = {
      id: messageId,
      role: 'user',
      content: input.message,
      createdAt: new Date().toISOString(),
    };

    const title = input.message.replace(/\s+/g, ' ').trim().slice(0, 42);
    await this.conversations.addUserMessage(conversationId, title, userMessage);

    const existingReply = await this.conversations.findAssistantReply(
      conversationId,
      messageId,
    );
    if (existingReply) {
      return {
        conversationId,
        message: existingReply.content,
        role: 'assistant',
        createdAt: existingReply.createdAt,
      };
    }

    const result = await this.aiService.generateResponse({
      message: input.message,
      conversationId,
    });

    const assistantMessage: ChatMessage = {
      id: randomUUID(),
      role: 'assistant',
      content: result.content,
      createdAt: new Date().toISOString(),
      replyToMessageId: messageId,
    };
    await this.conversations.addAssistantMessage(conversationId, assistantMessage);
    const savedReply = await this.conversations.findAssistantReply(
      conversationId,
      messageId,
    );
    const finalReply = savedReply ?? assistantMessage;

    return {
      conversationId,
      message: finalReply.content,
      role: 'assistant',
      createdAt: finalReply.createdAt,
    };
  }

  listConversations() {
    return this.conversations.list();
  }
}
