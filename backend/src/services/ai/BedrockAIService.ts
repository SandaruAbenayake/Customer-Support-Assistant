import {
  BedrockRuntimeClient,
  ConverseCommand,
  type Message as BedrockMessage,
} from '@aws-sdk/client-bedrock-runtime';
import { env } from '../../config/env';
import type { ChatMessage } from '../../types/chat';
import type { AIGenerateParams, AIGenerateResult, AIService } from '../../types/ai';
import { ConversationRepository } from '../conversationRepository';
import { AppError } from '../../utils/errors';

const MAX_CONTEXT_MESSAGES = 24;

function normalizeHistory(messages: ChatMessage[], latestMessage: string): BedrockMessage[] {
  const normalized: BedrockMessage[] = [];

  for (const message of messages) {
    const text = message.content.trim();
    if (!text || (message.role !== 'user' && message.role !== 'assistant')) continue;

    const previous = normalized.at(-1);
    if (previous?.role === message.role) {
      const previousText = (previous.content ?? [])
        .map((block) => ('text' in block ? block.text ?? '' : ''))
        .join('');
      previous.content = [{ text: `${previousText}\n${text}` }];
    } else {
      normalized.push({ role: message.role, content: [{ text }] });
    }
  }

  const lastMessage = normalized.at(-1);
  const lastText = lastMessage?.content
    ?.map((block) => ('text' in block ? block.text ?? '' : ''))
    .join('');
  if (lastMessage?.role !== 'user' || lastText !== latestMessage.trim()) {
    normalized.push({ role: 'user', content: [{ text: latestMessage }] });
  }

  const recentMessages = normalized.slice(-MAX_CONTEXT_MESSAGES);
  while (recentMessages[0]?.role === 'assistant') recentMessages.shift();
  return recentMessages;
}

function publicBedrockError(error: unknown): string {
  const errorName = error instanceof Error ? error.name : '';

  if (
    ['AccessDeniedException', 'UnrecognizedClientException', 'ExpiredTokenException'].includes(
      errorName,
    )
  ) {
    return 'Bedrock authorization failed. Check the backend credentials and model permissions.';
  }

  if (['ResourceNotFoundException', 'ValidationException'].includes(errorName)) {
    return 'The configured Bedrock model is unavailable. Check the model ID and AWS Region.';
  }

  return 'Bedrock could not complete the request. Please try again.';
}

/** Amazon Bedrock Converse provider. Conversation history is loaded from MongoDB. */
export class BedrockAIService implements AIService {
  private readonly client = new BedrockRuntimeClient({
    region: env.AWS_REGION,
    token: async () => ({ token: env.AWS_BEARER_TOKEN_BEDROCK }),
  });

  constructor(private readonly conversations: ConversationRepository) {}

  async generateResponse(params: AIGenerateParams): Promise<AIGenerateResult> {
    try {
      const savedMessages = await this.conversations.getMessages(params.conversationId);
      const response = await this.client.send(
        new ConverseCommand({
          modelId: env.BEDROCK_MODEL_ID,
          system: [
            {
              text: 'You are a clear, helpful customer support assistant. Give accurate, concise answers. Ask for relevant details when needed, and never claim to have performed an account or order action.',
            },
          ],
          messages: normalizeHistory(savedMessages, params.message),
          inferenceConfig: {
            maxTokens: 600,
            temperature: 0.3,
          },
        }),
      );

      const content = response.output?.message?.content;
      const text = content
        ?.map((block) => ('text' in block ? block.text ?? '' : ''))
        .join('')
        .trim();

      if (!text) {
        console.error('Bedrock Converse returned no text content.');
        throw new AppError(502, 'Bedrock returned an empty response. Please try again.');
      }

      return { content: text };
    } catch (error) {
      if (error instanceof AppError) throw error;

      const errorName = error instanceof Error ? error.name : 'UnknownError';
      console.error(`Bedrock Converse request failed (${errorName}).`);
      throw new AppError(502, publicBedrockError(error));
    }
  }
}
