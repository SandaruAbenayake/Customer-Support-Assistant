import type { AIService } from '../../types/ai';
import type { ConversationRepository } from '../conversationRepository';
import { BedrockAIService } from './BedrockAIService';

export function createAIService(conversations: ConversationRepository): AIService {
  return new BedrockAIService(conversations);
}

export type { AIService } from '../../types/ai';
export { BedrockAIService } from './BedrockAIService';
