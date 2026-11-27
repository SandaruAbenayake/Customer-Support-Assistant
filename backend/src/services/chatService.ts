import { randomUUID } from 'crypto';
import type { AIService } from './ai';
import type { ChatRequest, ChatResponseData } from '../types/chat';

export class ChatService {
  constructor(private readonly aiService: AIService) {}

  async sendMessage(input: ChatRequest): Promise<ChatResponseData> {
    const conversationId = input.conversationId?.trim() || randomUUID();

    const result = await this.aiService.generateResponse({
      message: input.message,
      conversationId,
    });

    return {
      conversationId,
      message: result.content,
      role: 'assistant',
      createdAt: new Date().toISOString(),
    };
  }
}
