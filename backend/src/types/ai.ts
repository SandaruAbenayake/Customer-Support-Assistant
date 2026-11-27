export interface AIGenerateParams {
  message: string;
  conversationId: string;
}

export interface AIGenerateResult {
  content: string;
}

export interface AIService {
  generateResponse(params: AIGenerateParams): Promise<AIGenerateResult>;
}
