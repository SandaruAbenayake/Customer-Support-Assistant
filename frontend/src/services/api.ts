import axios from 'axios';
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  ChatRequest,
  ChatResponseData,
  Conversation,
} from '../types/chat';

const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

export async function sendChatMessage(
  payload: ChatRequest,
): Promise<ChatResponseData> {
  const response = await apiClient.post<ApiSuccessResponse<ChatResponseData>>(
    '/chat',
    payload,
  );
  return response.data.data;
}

export async function getConversations(): Promise<Conversation[]> {
  const response = await apiClient.get<ApiSuccessResponse<Conversation[]>>('/chat');
  return response.data.data;
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    if (data?.error?.message) {
      return data.error.message;
    }
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.';
    }
    if (!error.response) {
      return 'Unable to reach the support API. Is the backend running?';
    }
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}
