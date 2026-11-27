export type MessageRole = 'user' | 'assistant';

export interface ChatRequest {
  message: string;
  conversationId?: string;
}

export interface ChatResponseData {
  conversationId: string;
  message: string;
  role: MessageRole;
  createdAt: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiMessageResponse {
  success: true;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    details?: unknown;
  };
}
