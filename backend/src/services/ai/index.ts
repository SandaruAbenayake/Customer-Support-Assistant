import type { AIService } from '../../types/ai';
import { MockAIService } from './MockAIService';

/**
 * Factory for the active AI provider.
 * Swap MockAIService for BedrockAIService when Bedrock is integrated.
 */
export function createAIService(): AIService {
  return new MockAIService();
}

export type { AIService } from '../../types/ai';
export { MockAIService } from './MockAIService';
